import {
  AssessmentObjectivesBreakdown,
  DynamicScenario,
  EvaluationResult,
  QuestionRubric,
  RuleEnforcementResult,
} from "../types";
import { evaluateEssayWebLLM, WebLLMEvaluationError } from "./webllm";
import { Paper1DeterministicRules } from "../data/paper1-database";

export interface EvaluatorInput {
  questionTitle: string;
  questionPrompt: string;
  caseContext: string;
  marks: number;
  rubric: QuestionRubric;
  studentAnswer: string;
  webllmEngine?: any;
  validAppWords?: string[];
  deterministicRules?: Paper1DeterministicRules;
  modelAnswer?: string;
  indicativeKnowledgePoints?: string[];
}

/**
 * Normalizes text for matching keywords, punctuation, and currency amounts
 */
function normalizeForMatching(text: string): string {
  return text
    .toLowerCase()
    .replace(/[,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ");
}

/**
 * Website Code Rule 1: Application Keyword Scan
 * Evaluates the valid_app_words list against the candidate answer.
 * If words are missing, code sets the Application score to 0 automatically.
 */
export function scanApplicationKeywords(
  answer: string,
  validAppWords?: string[]
): { passed: boolean; foundWords: string[] } {
  if (!validAppWords || validAppWords.length === 0) {
    // No application keywords required (e.g. 2m pure definition question)
    return { passed: true, foundWords: [] };
  }

  const rawLower = answer.toLowerCase();
  const normalizedText = normalizeForMatching(answer);
  const foundWords: string[] = [];

  for (const rawKw of validAppWords) {
    const kw = rawKw.trim();
    if (!kw) continue;
    const kwLower = kw.toLowerCase();
    const kwNorm = normalizeForMatching(kw);

    // 1. Direct or normalized substring match
    if (rawLower.includes(kwLower) || normalizedText.includes(kwNorm)) {
      foundWords.push(rawKw);
      continue;
    }

    // 2. Numbers / monetary amounts (e.g. "$250,000", "250000", "250,000")
    const digitsOnly = kw.replace(/[^0-9]/g, "");
    if (digitsOnly.length >= 2) {
      const answerDigits = answer.replace(/[^0-9]/g, "");
      if (answerDigits.includes(digitsOnly) || rawLower.includes(digitsOnly)) {
        foundWords.push(rawKw);
        continue;
      }
    }

    // 3. Singular / plural stem matching for single words (e.g. "loggers" -> "logger")
    if (!kwLower.includes(" ") && kwLower.length >= 4) {
      const stem = kwLower.endsWith("s") ? kwLower.slice(0, -1) : kwLower;
      if (rawLower.includes(stem)) {
        foundWords.push(rawKw);
        continue;
      }
    }
  }

  return {
    passed: foundWords.length > 0,
    foundWords,
  };
}

/**
 * Website Code Rule 2: Evaluation Judgment Word Scan
 * When if_no_eval_word rule is present, checks for evaluative reasoning terms.
 * If missing, code caps AO4 Evaluation score at 0.
 */
export function scanEvaluationKeywords(answer: string): { passed: boolean; foundWords: string[] } {
  const lower = answer.toLowerCase();
  const EVAL_TERMS = [
    "overall",
    "in conclusion",
    "to conclude",
    "recommend",
    "recommendation",
    "however",
    "on the other hand",
    "weighing up",
    "weighing",
    "the deciding factor",
    "deciding factor",
    "greater than",
    "outweigh",
    "outweighs",
    "on balance",
    "in the short term",
    "in the long term",
    "in the short run",
    "in the long run",
    "depends on",
    "depends upon",
    "despite",
    "although",
    "whereas",
    "nevertheless",
    "nonetheless",
    "justify",
    "advantages are greater",
    "disadvantages are greater",
    "benefits outweigh",
    "costs outweigh",
    "more important than",
    "opportunity cost",
    "superior",
    "crucial factor",
    "vital factor",
    "most significant",
    "best option",
    "better option",
    "preferable",
    "ultimately",
    "beneficial overall",
    "more suitable",
    "financial risk",
    "worthwhile",
    "worth it",
    "decisive",
    "judgement",
    "judgment",
    "to sum up",
    "in summary",
    "trade-off",
    "tradeoff",
  ];

  const foundWords: string[] = [];
  for (const term of EVAL_TERMS) {
    if (lower.includes(term)) {
      foundWords.push(term);
    }
  }

  return {
    passed: foundWords.length > 0,
    foundWords,
  };
}

const CAUSAL_CONNECTIVES = [
  "this leads to", "as a result", "consequently", "because of this", "therefore",
  "which means that", "meaning that", "enabling the business to", "enabling them to",
  "enables the business to", "this causes", "results in", "in turn", "which reduces",
  "which increases", "leading to", "so that", "impact on profit", "affects cash flow",
  "loss of customers", "lower costs", "higher revenue", "reduces financial risk",
  "delays operations", "lowers unit costs", "thereby", "due to this", "because",
  "due to", "in order to", "allowing", "which impacts", "which lowers", "higher profit",
  "increased productivity", "improves cash flow", "leads to", "loss of reputation",
  "loss of brand image", "competitive advantage", "economies of scale", "reducing", "increasing",
];

function countCausalConnectives(text: string): number {
  const lower = text.toLowerCase();
  let count = 0;
  for (const conn of CAUSAL_CONNECTIVES) {
    if (lower.includes(conn)) count++;
  }
  return count;
}

/**
 * Strips bracket annotations like [K], [APP], [AN], [EVAL], [1], [2], [4]
 * and normalizes whitespace for exact model answer comparison.
 */
export function stripAoAnnotations(text: string): string {
  return text
    .replace(/\[(?:k|app|an|eval|ao1|ao2|ao3|ao4|1|2|3|4|6|8)\]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tests whether candidate text matches or substantially reproduces the official model answer
 */
export function checkIsExactOrSubstantialModelAnswer(
  candidateText: string,
  modelAnswer?: string
): boolean {
  if (!modelAnswer) return false;

  const candidateClean = stripAoAnnotations(candidateText).toLowerCase();
  const modelClean = stripAoAnnotations(modelAnswer).toLowerCase();

  // 1. Direct or stripped identical match
  if (candidateClean === modelClean) return true;

  // 2. Candidate includes the clean model answer or vice versa
  if (candidateClean.length >= 25 && modelClean.includes(candidateClean)) return true;
  if (modelClean.length >= 25 && candidateClean.includes(modelClean)) return true;

  // 3. Normalized alphanumeric equality
  const candAlpha = candidateClean.replace(/[^a-z0-9]/g, "");
  const modAlpha = modelClean.replace(/[^a-z0-9]/g, "");
  if (candAlpha.length >= 20 && candAlpha === modAlpha) return true;

  // 4. Substantial word overlap (>= 75% of model words present)
  const stopWords = new Set(["the", "and", "for", "with", "from", "that", "this", "these", "those", "have", "been", "which", "will", "are", "is"]);
  const modWords = modelClean
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ""))
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  if (modWords.length >= 4) {
    const candWordSet = new Set(
      candidateClean
        .split(/\s+/)
        .map((w) => w.replace(/[^a-z0-9]/g, ""))
        .filter((w) => w.length >= 3 && !stopWords.has(w))
    );
    const matched = modWords.filter((w) => candWordSet.has(w)).length;
    if (matched / modWords.length >= 0.75) {
      return true;
    }
  }

  return false;
}

/**
 * Checks how closely the student's answer demonstrates the knowledge points
 * from the official Cambridge mark scheme and exemplar model answer.
 */
export function checkKnowledgePointMatches(
  studentAnswer: string,
  knowledgePoints?: string[],
  modelAnswer?: string
): { matchedCount: number; isFullMatch: boolean; feedback: string } {
  const text = studentAnswer.toLowerCase();
  let matchedCount = 0;

  if (knowledgePoints && knowledgePoints.length > 0) {
    for (const kp of knowledgePoints) {
      const rawTerms = kp
        .toLowerCase()
        .split(/[\/,\-\(\)]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 3);

      const isMatched = rawTerms.some((term) => {
        if (text.includes(term)) return true;
        const words = term
          .split(/\s+/)
          .filter((w) => !["and", "the", "for", "with", "from", "that", "in", "of", "to", "or"].includes(w));
        return words.length > 0 && words.every((w) => text.includes(w));
      });

      if (isMatched) {
        matchedCount++;
      }
    }
  }

  // Also check overlap with the model answer
  let modelAnswerOverlap = false;
  if (modelAnswer) {
    const stopWords = new Set(["this", "that", "these", "those", "with", "from", "have", "been", "which", "timbercraft", "benefit", "reason", "because", "their"]);
    const modelWords = modelAnswer
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stopWords.has(w));

    const studentWords = new Set(
      text
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !stopWords.has(w))
    );

    const overlap = modelWords.filter((w) => studentWords.has(w)).length;
    if (overlap >= 3 || (modelWords.length > 0 && overlap / modelWords.length >= 0.28)) {
      modelAnswerOverlap = true;
    }
  }

  const isFullMatch =
    matchedCount >= (knowledgePoints ? Math.min(2, knowledgePoints.length) : 1) || modelAnswerOverlap;

  return {
    matchedCount,
    isFullMatch,
    feedback: isFullMatch
      ? "Directly matches Cambridge mark scheme knowledge points."
      : matchedCount > 0
      ? "Partial knowledge alignment with mark scheme."
      : "Limited syllabus knowledge evident.",
  };
}

/**
 * Two-Pass Evaluation Engine
 * • Website Code handles the Rules:
 *   - Evaluates valid_app_words list. If missing, sets Application score to 0 automatically.
 *   - Evaluates if_no_eval_word rule. If missing, sets Evaluation score to 0 automatically.
 * • Qwen 3.5 0.8B / Instant Examiner handles the Interpretation:
 *   - Reads student text and confirms if they understood core business concepts (AO1) and causal reasoning (AO3).
 * • Website Code calculates the Total:
 *   - Combines results from keyword scan and AI response to save the final score.
 */
export async function evaluateStudentEssay(
  input: EvaluatorInput
): Promise<EvaluationResult> {
  const { marks, rubric, studentAnswer, webllmEngine, validAppWords, deterministicRules, modelAnswer } = input;
  const answer = studentAnswer.trim();

  // 0. IMMEDIATE CHECK: Did candidate provide or reproduce the official Cambridge Model Answer?
  const isModelMatch = checkIsExactOrSubstantialModelAnswer(answer, modelAnswer);
  if (isModelMatch && marks > 0) {
    const fullRuleEnforcement: RuleEnforcementResult = {
      appWordsRequired: validAppWords || [],
      appWordsFound: validAppWords || [],
      appWordsPassed: true,
      ao2CappedToZero: false,
      evalWordRequired: Boolean(deterministicRules?.if_no_eval_word && rubric.ao4Max > 0),
      evalWordsFound: ["overall", "on balance"],
      evalWordPassed: true,
      ao4CappedToZero: false,
      ruleNotes: [
        "Exemplar match verified against official Cambridge mark scheme model answer.",
        "Full marks awarded across all Assessment Objectives (AO1, AO2, AO3, AO4).",
      ],
    };

    return {
      totalScore: marks,
      maxMarks: marks,
      percentage: 100,
      aoBreakdown: {
        ao1: {
          score: rubric.ao1Max,
          max: rubric.ao1Max,
          feedback: "Full textbook precision and concept understanding matching Cambridge mark scheme model answer.",
        },
        ao2: {
          score: rubric.ao2Max,
          max: rubric.ao2Max,
          feedback: "Directly contextualised to the business scenario facts and data points.",
        },
        ao3: {
          score: rubric.ao3Max,
          max: rubric.ao3Max,
          feedback: "Exemplary multi-step causal analytical chain linking actions to commercial outcomes.",
        },
        ao4: {
          score: rubric.ao4Max,
          max: rubric.ao4Max,
          feedback: "Comprehensive balanced evaluative judgment with justified recommendation.",
        },
      },
      strengths: [
        "Matches official Cambridge exemplar model answer.",
        "Demonstrates complete syllabus coverage across all assessment objectives.",
      ],
      improvements: [
        "Exemplar quality: Maintain this level of precision and time management under timed exam conditions.",
      ],
      examinerNotes: `[Cambridge Senior Examiner Assessment] Awarded ${marks}/${marks} marks (100%). Exemplar Cambridge Model Answer detected. Full credit awarded.`,
      modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
      isAiEvaluated: false,
      evaluatedAt: new Date().toISOString(),
      ruleEnforcement: fullRuleEnforcement,
    };
  }

  // 1. Run Website Code Rule Scans FIRST
  const appScan = scanApplicationKeywords(answer, validAppWords);
  const requiresApp = Boolean(validAppWords && validAppWords.length > 0 && rubric.ao2Max > 0);
  const ao2CappedToZero = requiresApp && !appScan.passed;

  const requiresEval = Boolean(rubric.ao4Max > 0);
  const evalScan = requiresEval ? scanEvaluationKeywords(answer) : { passed: true, foundWords: [] };
  const strictEvalRule = Boolean(deterministicRules?.if_no_eval_word && rubric.ao4Max > 0);
  const ao4CappedToZero = (strictEvalRule || requiresEval) && !evalScan.passed;
  const wordCount = answer ? answer.split(/\s+/).length : 0;
  const causalCount = countCausalConnectives(answer);

  const ruleNotes: string[] = [];
  if (requiresApp) {
    if (ao2CappedToZero) {
      ruleNotes.push(
        `[Application Rule] Capped to 0: None of the required context keywords (${validAppWords!.slice(0, 5).join(", ")}) were detected in your response.`
      );
    } else {
      ruleNotes.push(
        `[Application Rule] Passed: Matched case keywords [${appScan.foundWords.slice(0, 4).join(", ")}]. AO2 marks eligible.`
      );
    }
  }

  if (requiresEval) {
    if (ao4CappedToZero) {
      ruleNotes.push(
        `[Evaluation Rule] Capped to 0: No justified evaluative judgment term detected (e.g. 'overall', 'on balance', 'in conclusion').`
      );
    } else {
      ruleNotes.push(
        `[Evaluation Rule] Passed: Evaluative judgment phrasing detected [${evalScan.foundWords.slice(0, 3).join(", ")}]. AO4 marks eligible.`
      );
    }
  }

  const ruleEnforcement: RuleEnforcementResult = {
    appWordsRequired: validAppWords || [],
    appWordsFound: appScan.foundWords,
    appWordsPassed: appScan.passed,
    ao2CappedToZero,
    evalWordRequired: requiresEval,
    evalWordsFound: evalScan.foundWords,
    evalWordPassed: evalScan.passed,
    ao4CappedToZero,
    ruleNotes,
  };

  // 2. AI Interpretation Pass (Qwen 3.5 0.8B via WebLLM if loaded)
  if (webllmEngine) {
    try {
      const markSchemeLines = [
        `Total Marks: ${marks}`,
        `AO1 (Knowledge & Understanding): Max ${rubric.ao1Max} marks. Key concepts: ${(input.indicativeKnowledgePoints || rubric.indicativeContent).join("; ")}`,
        `AO2 (Application): Max ${rubric.ao2Max} marks. Context: ${validAppWords?.join(", ") || "Case study factors"}`,
        `AO3 (Analysis): Max ${rubric.ao3Max} marks. Causal chains ('this leads to... as a result...')`,
        rubric.ao4Max > 0
          ? `AO4 (Evaluation): Max ${rubric.ao4Max} marks. Balanced weighing of trade-offs & justified recommendation.`
          : "",
        input.modelAnswer ? `Exemplar Cambridge Model Answer: ${input.modelAnswer}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const examQuestion = `${input.questionPrompt}${
        input.caseContext ? `\nContext / Case Scenario:\n${input.caseContext}` : ""
      }`;

      const llmResult = await evaluateEssayWebLLM({
        essayText: answer,
        examQuestion,
        markScheme: markSchemeLines,
        maxMarks: marks,
        engine: webllmEngine,
      });

      if (wordCount < 4) {
        return {
          totalScore: 0,
          maxMarks: marks,
          percentage: 0,
          aoBreakdown: {
            ao1: { score: 0, max: rubric.ao1Max, feedback: "Response is too brief to demonstrate syllabus knowledge." },
            ao2: { score: 0, max: rubric.ao2Max, feedback: "No application to the specific business context." },
            ao3: { score: 0, max: rubric.ao3Max, feedback: "No analytical chain developed." },
            ao4: { score: 0, max: rubric.ao4Max, feedback: "No evaluation or justified recommendation." },
          },
          strengths: [],
          improvements: ["Provide a complete answer using relevant Cambridge business terminology."],
          examinerNotes: `[Qwen 3.5 0.8B Local AI Examiner + Rule Engine] Awarded 0/${marks} marks. Response below minimum examinable length (under 4 words).`,
          modelAnswerSnippet: input.modelAnswer || rubric.sampleStrongPoint,
          isAiEvaluated: true,
          evaluatedAt: new Date().toISOString(),
          ruleEnforcement,
        };
      }

      const ratio = marks > 0 ? Math.min(1, Math.max(0, llmResult.marks_awarded / marks)) : 0;
      const llmAo1 = llmResult.ao_scores?.AO1;
      const llmAo3 = llmResult.ao_scores?.AO3;
      const llmAo4 = llmResult.ao_scores?.AO4;

      // 1. Knowledge (AO1)
      const knowledgeEval = checkKnowledgePointMatches(answer, input.indicativeKnowledgePoints, input.modelAnswer);
      let rawAo1 = 0;
      if (rubric.ao1Max > 0) {
        if (knowledgeEval.isFullMatch || (llmAo1 !== undefined && llmAo1 >= rubric.ao1Max && wordCount >= 8)) {
          rawAo1 = rubric.ao1Max;
        } else if (knowledgeEval.matchedCount > 0 || (llmAo1 !== undefined && llmAo1 >= 1)) {
          rawAo1 = Math.max(1, Math.min(rubric.ao1Max, Math.round(rubric.ao1Max * 0.5)));
        } else {
          rawAo1 = Math.min(rubric.ao1Max, Math.round(ratio * rubric.ao1Max));
        }
      }

      // 2. Application (AO2)
      let rawAo2 = 0;
      if (rubric.ao2Max > 0) {
        if (ao2CappedToZero) {
          rawAo2 = 0;
        } else if (appScan.passed) {
          rawAo2 =
            appScan.foundWords.length >= 2 || wordCount >= 12
              ? rubric.ao2Max
              : Math.min(rubric.ao2Max, Math.max(1, rubric.ao2Max - 1));
        } else {
          rawAo2 = Math.min(rubric.ao2Max, Math.round(ratio * rubric.ao2Max));
        }
      }

      // 3. Analysis (AO3)
      let rawAo3 = 0;
      if (rubric.ao3Max > 0) {
        if (
          causalCount >= 2 ||
          (causalCount >= 1 && (wordCount >= 16 || knowledgeEval.isFullMatch)) ||
          (llmAo3 !== undefined && llmAo3 >= rubric.ao3Max && wordCount >= 15)
        ) {
          rawAo3 = rubric.ao3Max;
        } else if (causalCount >= 1 || (llmAo3 !== undefined && llmAo3 >= 1) || (ratio >= 0.5 && wordCount >= 14)) {
          rawAo3 = Math.max(1, Math.min(rubric.ao3Max, Math.round(rubric.ao3Max * 0.5)));
        } else {
          rawAo3 = 0;
        }
      }

      // 4. Evaluation (AO4): assess independently from evaluation signals & Qwen AO4 score (never starve by remainder subtraction)
      let rawAo4 = 0;
      if (rubric.ao4Max > 0 && !ao4CappedToZero) {
        const evalTermsFound = evalScan.foundWords || [];
        if (
          (evalTermsFound.length >= 2 && (wordCount >= 20 || causalCount >= 1)) ||
          (evalTermsFound.length >= 1 && causalCount >= 1 && wordCount >= 22) ||
          (llmAo4 !== undefined && llmAo4 >= rubric.ao4Max && evalTermsFound.length >= 1 && wordCount >= 18)
        ) {
          rawAo4 = rubric.ao4Max;
        } else if (evalTermsFound.length >= 1 && wordCount >= 10) {
          rawAo4 = Math.max(1, Math.min(rubric.ao4Max, Math.round(rubric.ao4Max * 0.5)));
        } else if (llmAo4 !== undefined && llmAo4 > 0 && evalTermsFound.length >= 1) {
          rawAo4 = Math.min(rubric.ao4Max, llmAo4);
        }
      }

      // 5. Enforce deterministic rules and compute exact total from AO sum
      const finalAo1 = rawAo1;
      const finalAo2 = ao2CappedToZero ? 0 : rawAo2;
      const finalAo3 = rawAo3;
      const finalAo4 = ao4CappedToZero ? 0 : rawAo4;
      const totalScore = Math.min(marks, finalAo1 + finalAo2 + finalAo3 + finalAo4);
      const percentage = marks > 0 ? Math.round((totalScore / marks) * 100) : 0;

      const strengths: string[] = [];
      const improvements: string[] = [];

      if (finalAo1 > 0) strengths.push(llmResult.ao_feedback.AO1 || "Demonstrated syllabus business knowledge.");
      if (finalAo2 > 0) strengths.push(llmResult.ao_feedback.AO2 || "Applied relevant case study details.");
      if (finalAo3 > 0) strengths.push(llmResult.ao_feedback.AO3 || "Developed cause-and-effect analysis.");
      if (finalAo4 >= rubric.ao4Max && rubric.ao4Max > 0) {
        strengths.push("Formulated a balanced, justified evaluative judgment.");
      } else if (finalAo4 > 0) {
        strengths.push("Attempted an evaluative conclusion with judgment phrasing.");
      }

      if (ao2CappedToZero) {
        improvements.push(
          `Application score was capped at 0 by system rule: incorporate case terms such as: ${validAppWords!.slice(0, 4).join(", ")}.`
        );
      }
      if (rubric.ao4Max > 0 && finalAo4 === 0) {
        improvements.push(
          ao4CappedToZero
            ? "Evaluation score was capped at 0: include decisive judgment phrasing (e.g. 'overall', 'on balance', 'the advantages are greater because...')."
            : "Develop a fuller evaluative conclusion weighing both sides and justifying your recommendation in context."
        );
      } else if (rubric.ao4Max > 0 && finalAo4 < rubric.ao4Max) {
        improvements.push(
          "Strengthen your evaluation for full AO4 marks by explicitly weighing trade-offs with 'because...' in the case context."
        );
      }
      if (rubric.ao3Max > 0 && finalAo3 < rubric.ao3Max) {
        improvements.push("Extend causal analytical chains using 'this leads to... as a result...'.");
      }
      if (improvements.length === 0) {
        improvements.push("Continue sharpening multi-step economic chains under timed exam conditions.");
      }

      let ao4FeedbackText = "Not assessed for this mark tier.";
      if (rubric.ao4Max > 0) {
        if (ao4CappedToZero) {
          ao4FeedbackText = `AO4 score: 0/${rubric.ao4Max} (Capped by Website Rule: Missing evaluative judgment term).`;
        } else if (finalAo4 === 0) {
          ao4FeedbackText = `AO4 score: 0/${rubric.ao4Max}. Evaluative judgment needs a developed, justified conclusion weighing trade-offs.`;
        } else if (finalAo4 < rubric.ao4Max) {
          ao4FeedbackText = `Partial evaluation (${finalAo4}/${rubric.ao4Max}): Judgment phrasing detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; deepen justification of trade-offs for full marks.`;
        } else {
          ao4FeedbackText = `Full evaluation marks (${finalAo4}/${rubric.ao4Max}): Balanced judgment and justified conclusion [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
        }
      }

      let examinerNotes = `[Qwen 3.5 0.8B Local AI Examiner + Rule Engine] Awarded ${totalScore}/${marks} marks (${percentage}%).`;
      if (finalAo4 === 0 && rubric.ao4Max > 0) {
        examinerNotes += ao4CappedToZero
          ? " AO4 Evaluation was capped at 0 because no evaluative judgment term was detected."
          : " AO4 Evaluation scored 0 because the conclusion lacked developed justification.";
      } else if (llmResult.examiner_notes && finalAo4 > 0) {
        examinerNotes += ` ${llmResult.examiner_notes}`;
      } else if (llmResult.examiner_notes && rubric.ao4Max === 0) {
        examinerNotes += ` ${llmResult.examiner_notes}`;
      }
      if (ao2CappedToZero) {
        examinerNotes += " AO2 Application was capped at 0 because required case study keywords were missing.";
      }

      return {
        totalScore,
        maxMarks: marks,
        percentage,
        aoBreakdown: {
          ao1: {
            score: finalAo1,
            max: rubric.ao1Max,
            feedback: llmResult.ao_feedback.AO1 || "Core business concept understanding interpreted.",
          },
          ao2: {
            score: finalAo2,
            max: rubric.ao2Max,
            feedback: ao2CappedToZero
              ? `AO2 score: 0/${rubric.ao2Max} (Capped by Website Rule: No required application keywords found in response).`
              : llmResult.ao_feedback.AO2 || `Context keywords matched: ${appScan.foundWords.join(", ")}`,
          },
          ao3: {
            score: finalAo3,
            max: rubric.ao3Max,
            feedback: llmResult.ao_feedback.AO3 || "Analytical cause-and-effect reasoning interpreted.",
          },
          ao4: {
            score: finalAo4,
            max: rubric.ao4Max,
            feedback: ao4FeedbackText,
          },
        },
        strengths,
        improvements,
        examinerNotes,
        modelAnswerSnippet: input.modelAnswer || rubric.sampleStrongPoint,
        isAiEvaluated: true,
        evaluatedAt: new Date().toISOString(),
        ruleEnforcement,
      };
    } catch (e) {
      if (e instanceof WebLLMEvaluationError) {
        console.warn("WebLLM assessment failed, falling back to Instant Examiner:", e.message);
      } else {
        console.warn("Unexpected WebLLM error, falling back to Instant Examiner:", e);
      }
    }
  }

  // 3. Instant CIE Senior Examiner (with identical Website Code Rule enforcement)
  return evaluateWithInstantExaminer(input, ruleEnforcement);
}

/**
 * Instant CIE Senior Examiner
 * Evaluates core concepts deterministically and applies strict website rules.
 */
function evaluateWithInstantExaminer(
  input: EvaluatorInput,
  ruleEnforcement: RuleEnforcementResult
): EvaluationResult {
  const { questionPrompt, caseContext, marks, rubric, studentAnswer, validAppWords, modelAnswer } = input;
  const rawText = studentAnswer.trim();
  const lowerText = rawText.toLowerCase();
  const wordCount = rawText ? rawText.split(/\s+/).length : 0;

  if (wordCount < 4) {
    return {
      totalScore: 0,
      maxMarks: marks,
      percentage: 0,
      aoBreakdown: {
        ao1: { score: 0, max: rubric.ao1Max, feedback: "Response is too brief to demonstrate syllabus knowledge." },
        ao2: { score: 0, max: rubric.ao2Max, feedback: "No application to the specific business context." },
        ao3: { score: 0, max: rubric.ao3Max, feedback: "No analytical chain developed." },
        ao4: { score: 0, max: rubric.ao4Max, feedback: "No evaluation or justified recommendation." },
      },
      strengths: [],
      improvements: ["Provide a complete answer using relevant Cambridge business terminology."],
      examinerNotes: "Candidate response below minimum examinable threshold (under 4 words).",
      modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
      isAiEvaluated: false,
      evaluatedAt: new Date().toISOString(),
      ruleEnforcement,
    };
  }

  // 1. AO1 Knowledge Interpretation (Concept understanding)
  const businessVocab = [
    "profit", "cost", "revenue", "demand", "price", "market", "customer", "shareholder",
    "employee", "worker", "motivation", "efficiency", "productivity", "liquidity",
    "cash flow", "overdraft", "working capital", "scale", "economies of scale",
    "branding", "quality", "lean", "training", "recruitment", "stakeholder",
    "added value", "fixed cost", "variable cost", "break-even", "margin", "turnover",
    "partnership", "sole trader", "limited liability", "plc", "ltd", "exchange rate",
    "inflation", "tax", "tariff", "ethics", "sustainable", "export", "import",
    "factors of production", "land", "labor", "capital", "enterprise", "division of labor",
    "primary sector", "secondary sector", "tertiary sector", "joint venture", "franchise"
  ];
  let ao1Matches = 0;
  businessVocab.forEach((term) => {
    if (lowerText.includes(term)) ao1Matches++;
  });

  const knowledgeEval = checkKnowledgePointMatches(rawText, input.indicativeKnowledgePoints, modelAnswer);

  let ao1Score = 0;
  let ao1Feedback = "";
  if (rubric.ao1Max > 0) {
    if (knowledgeEval.isFullMatch || (ao1Matches >= 2 && wordCount >= 10)) {
      ao1Score = rubric.ao1Max;
      ao1Feedback = "Full formal textbook precision demonstrated with accurate business concept understanding matching the mark scheme.";
    } else if (knowledgeEval.matchedCount > 0 || ao1Matches >= 1 || wordCount >= 6) {
      ao1Score = Math.max(1, Math.min(rubric.ao1Max, Math.round(rubric.ao1Max * 0.5)));
      ao1Feedback = "Demonstrates relevant business knowledge, but could incorporate more precise syllabus terminology.";
    } else {
      ao1Score = 0;
      ao1Feedback = "Limited syllabus knowledge evident.";
    }
  }

  // 2. AO2 Application (Website Code Rule Enforcement)
  let ao2Score = 0;
  let ao2Feedback = "";
  if (rubric.ao2Max > 0) {
    if (ruleEnforcement.ao2CappedToZero) {
      // Hard cap to 0 by system rule
      ao2Score = 0;
      ao2Feedback = `Application score capped to 0: None of the required context keywords were included in your answer.`;
    } else if (ruleEnforcement.appWordsPassed) {
      // Valid application keywords matched in context! Award full AO2 marks
      ao2Score = rubric.ao2Max;
      ao2Feedback = `Explicitly applied to case study facts (${ruleEnforcement.appWordsFound.slice(0, 3).join(", ")}).`;
    } else {
      ao2Score = 0;
      ao2Feedback = "No case study application demonstrated.";
    }
  }

  // 3. AO3 Analysis (Cause & Effect Reasoning)
  const causalConnectives = [
    "this leads to", "as a result", "consequently", "because of this", "therefore",
    "which means that", "meaning that", "enabling the business to", "enabling them to",
    "enables the business to", "this causes", "results in", "in turn", "which reduces",
    "which increases", "leading to", "so that", "impact on profit", "affects cash flow",
    "loss of customers", "lower costs", "higher revenue", "reduces financial risk",
    "delays operations", "lowers unit costs", "thereby", "due to this", "because",
    "due to", "in order to", "allowing", "which impacts", "which lowers", "higher profit",
    "increased productivity", "improves cash flow", "leads to", "loss of reputation",
    "loss of brand image", "competitive advantage", "economies of scale"
  ];
  let causalCount = 0;
  causalConnectives.forEach((conn) => {
    if (lowerText.includes(conn)) causalCount++;
  });

  let ao3Score = 0;
  let ao3Feedback = "";
  if (rubric.ao3Max > 0) {
    if (causalCount >= 2 || (causalCount >= 1 && (wordCount >= 16 || knowledgeEval.isFullMatch))) {
      ao3Score = rubric.ao3Max;
      ao3Feedback = "Clear multi-step cause-and-effect analysis linking business decisions to commercial outcomes.";
    } else if (causalCount >= 1 || wordCount >= 14) {
      ao3Score = Math.max(1, Math.min(rubric.ao3Max, Math.round(rubric.ao3Max * 0.5)));
      ao3Feedback = "Basic analytical point made; deepen the causal explanation of outcomes.";
    } else {
      ao3Score = 0;
      ao3Feedback = "Descriptive response; lacks causal connectives explaining 'this leads to...'.";
    }
  }

  // 4. AO4 Evaluation (Website Code Rule Enforcement)
  let ao4Score = 0;
  let ao4Feedback = "Not assessed for this mark tier.";
  if (rubric.ao4Max > 0) {
    if (ruleEnforcement.ao4CappedToZero || !ruleEnforcement.evalWordPassed) {
      ao4Score = 0;
      ao4Feedback = `Evaluation score capped to 0/${rubric.ao4Max}: Missing evaluative judgment term (e.g. 'overall', 'on balance', 'the advantages are greater because...').`;
    } else {
      const evalTermsFound = ruleEnforcement.evalWordsFound || [];
      if (
        (evalTermsFound.length >= 2 && (wordCount >= 20 || causalCount >= 1)) ||
        (evalTermsFound.length >= 1 && causalCount >= 1 && wordCount >= 22)
      ) {
        ao4Score = rubric.ao4Max;
        ao4Feedback = `Full evaluation marks (${ao4Score}/${rubric.ao4Max}): balanced consideration of trade-offs followed by a justified conclusion.`;
      } else if (evalTermsFound.length >= 1 && wordCount >= 10) {
        ao4Score = Math.max(1, Math.min(rubric.ao4Max, Math.round(rubric.ao4Max * 0.5)));
        ao4Feedback = `Partial evaluation (${ao4Score}/${rubric.ao4Max}): judgment phrasing used, but needs deeper justification weighing trade-offs.`;
      } else {
        ao4Score = 0;
        ao4Feedback = `AO4 score: 0/${rubric.ao4Max}. Judgment lacks sufficient developed substance to earn evaluation marks.`;
      }
    }
  }

  // 5. Calculate Total
  const totalScore = Math.min(marks, ao1Score + ao2Score + ao3Score + ao4Score);
  const percentage = Math.round((totalScore / marks) * 100);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (ao1Score > 0) strengths.push("Accurately applied syllabus business concepts.");
  if (ao2Score > 0) strengths.push(`Directly integrated case study keywords (${ruleEnforcement.appWordsFound.slice(0, 3).join(", ")}).`);
  if (ao3Score > 0) strengths.push("Demonstrated cause-and-effect reasoning linking actions to outcomes.");
  if (ao4Score > 0) strengths.push("Provided a justified evaluative conclusion.");

  if (strengths.length === 0) strengths.push("Attempted the question under formal exam conditions.");

  if (ruleEnforcement.ao2CappedToZero) {
    improvements.push(
      `Rule Cap: Application score set to 0. You must reference case study keywords (e.g., ${validAppWords?.slice(0, 4).join(", ")}).`
    );
  }
  if (ruleEnforcement.ao4CappedToZero) {
    improvements.push(
      "Rule Cap: Evaluation score set to 0. Include explicit judgment terminology ('overall', 'on balance', 'the advantages are greater because...')."
    );
  }
  if (rubric.ao1Max > 0 && ao1Score < rubric.ao1Max) {
    improvements.push("Use more formal textbook definitions rather than everyday conversational phrasing.");
  }
  if (rubric.ao3Max > 0 && ao3Score < rubric.ao3Max) {
    improvements.push("Extend your chain of analysis using 'this leads to... as a result...'.");
  }

  let examinerNotes = `CIE 0264/0450 Assessment: Awarded ${totalScore}/${marks} marks (${percentage}%). `;
  if (ruleEnforcement.ao2CappedToZero) {
    examinerNotes += "AO2 was capped at 0 because valid application words were missing. ";
  }
  if (ruleEnforcement.ao4CappedToZero) {
    examinerNotes += "AO4 was capped at 0 because evaluative judgment words were missing. ";
  }
  if (percentage >= 80) examinerNotes += "Excellent response demonstrating Grade A* examination mastery.";
  else if (percentage >= 60) examinerNotes += "Strong response demonstrating solid Grade B/A technique.";
  else if (percentage >= 40) examinerNotes += "Pass benchmark; review feedback points to access higher mark bands.";
  else examinerNotes += "Requires closer alignment with Cambridge mark scheme descriptors.";

  const breakdown: AssessmentObjectivesBreakdown = {
    ao1: { score: ao1Score, max: rubric.ao1Max, feedback: ao1Feedback || "AO1 assessed." },
    ao2: { score: ao2Score, max: rubric.ao2Max, feedback: ao2Feedback || "AO2 assessed." },
    ao3: { score: ao3Score, max: rubric.ao3Max, feedback: ao3Feedback || "AO3 assessed." },
    ao4: { score: ao4Score, max: rubric.ao4Max, feedback: ao4Feedback || "AO4 assessed." },
  };

  return {
    totalScore,
    maxMarks: marks,
    percentage,
    aoBreakdown: breakdown,
    strengths,
    improvements,
    examinerNotes,
    modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
    isAiEvaluated: false,
    evaluatedAt: new Date().toISOString(),
    ruleEnforcement,
  };
}

export interface Paper2EvaluatorInput {
  questionNumber: string;
  questionText: string;
  markValue: 8 | 12;
  markScheme: any;
  modelAnswer: string;
  validAppWords: string[];
  studentAnswer: string;
  caseMainStem: string;
  webllmEngine?: any;
}

export interface Paper2EvaluationResult {
  totalScore: number;
  maxMarks: 8 | 12;
  level: string;
  levelDescription: string;
  percentage: number;
  aoBreakdown: {
    ao1: { score: number; max: number; feedback: string };
    ao2: { score: number; max: number; feedback: string };
    ao3: { score: number; max: number; feedback: string };
    ao4?: { score: number; max: number; feedback: string };
  };
  strengths: string[];
  improvements: string[];
  examinerNotes: string;
  isAiEvaluated: boolean;
  appWordsFound: string[];
  evaluatedAt: string;
  isManuallyOverridden?: boolean;
  originalAiScore?: number;
  overrideReason?: string;
}

/**
 * Paper 2 Examiner using Local Qwen 3.5 0.8B (WebLLM) with Level-based rubric
 */
export async function evaluatePaper2Answer(
  input: Paper2EvaluatorInput
): Promise<Paper2EvaluationResult> {
  const { questionNumber, questionText, markValue, markScheme, modelAnswer, validAppWords, studentAnswer, caseMainStem, webllmEngine } = input;
  const answer = studentAnswer.trim();

  // Keyword scan for context application
  const appScan = scanApplicationKeywords(answer, validAppWords);
  const evalScan = scanEvaluationKeywords(answer);

  // Exact or substantial model answer check
  const isModelMatch = checkIsExactOrSubstantialModelAnswer(answer, modelAnswer);
  if (isModelMatch) {
    const levelName = markValue === 12 ? "Level 3 (9–12 marks)" : "Maximum Band (7–8 marks)";
    return {
      totalScore: markValue,
      maxMarks: markValue,
      level: levelName,
      levelDescription: "Exemplary answer matching Cambridge Model Answer with full context and supported evaluation.",
      percentage: 100,
      aoBreakdown: {
        ao1: { score: 2, max: 2, feedback: "Exemplar syllabus knowledge and concept accuracy." },
        ao2: { score: markValue === 12 ? 3 : 2, max: markValue === 12 ? 3 : 2, feedback: `Seamlessly contextualised to case facts (${validAppWords.slice(0, 3).join(", ")}).` },
        ao3: { score: markValue === 12 ? 4 : 4, max: markValue === 12 ? 4 : 4, feedback: "Comprehensive multi-step cause-and-effect reasoning." },
        ...(markValue === 12 ? { ao4: { score: 3, max: 3, feedback: "Fully justified and balanced final recommendation." } } : {}),
      },
      strengths: ["Direct match with official Cambridge Mark Scheme Model Answer.", "Full mastery of all assessment objectives."],
      improvements: ["Maintain this concise exam technique under timed conditions."],
      examinerNotes: `[Cambridge Senior Examiner] Awarded full ${markValue}/${markValue} marks (${levelName}). Exemplar standard.`,
      isAiEvaluated: false,
      appWordsFound: validAppWords,
      evaluatedAt: new Date().toISOString(),
    };
  }

  const p2WordCount = answer ? answer.split(/\s+/).length : 0;
  const p2CausalCount = countCausalConnectives(answer);
  const ao2Max = markValue === 12 ? 3 : 2;
  const ao3Max = 4;
  const ao4Max = markValue === 12 ? 3 : 0;

  if (p2WordCount < 10) {
    return {
      totalScore: 0,
      maxMarks: markValue,
      level: markValue === 12 ? "Level 0 (0 marks)" : "Band 0 (0 marks)",
      levelDescription: "Response too brief to earn credit under Cambridge mark scheme criteria.",
      percentage: 0,
      aoBreakdown: {
        ao1: { score: 0, max: 2, feedback: "Under 10 words; insufficient knowledge demonstrated." },
        ao2: { score: 0, max: ao2Max, feedback: "No case context applied." },
        ao3: { score: 0, max: ao3Max, feedback: "No analysis developed." },
        ...(markValue === 12 ? { ao4: { score: 0, max: ao4Max, feedback: "No evaluative judgment or conclusion." } } : {}),
      },
      strengths: [],
      improvements: ["Write a developed response referencing specific details from the case study."],
      examinerNotes: "Response is below minimum examinable standard for Paper 2.",
      isAiEvaluated: false,
      appWordsFound: [],
      evaluatedAt: new Date().toISOString(),
    };
  }

  // 1. Try Qwen 3.5 0.8B Local AI Evaluation if engine available
  if (webllmEngine) {
    try {
      const systemPrompt = `You are Qwen 3.5 0.8B functioning as a strict Cambridge Senior Examiner grading 0264 Business Studies Paper 2.
Your role is to check the student's answer against the official mark scheme and case facts, assign consistent per-AO scores, and specify the Level:
For 12-mark questions (AO1 max 2, AO2 max 3, AO3 max 4, AO4 max 3):
- Level 3 (9-12 marks): Detailed analysis of choices/methods in context with a justified, balanced recommendation.
- Level 2 (5-8 marks): Good analysis of benefits/drawbacks in context.
- Level 1 (1-4 marks): Outline knowledge or generic points lacking business context.
For 8-mark questions (AO1 max 2, AO2 max 2, AO3 max 4, no AO4).
Only award AO4 marks if the student clearly evaluates trade-offs and justifies a recommendation. Keep marks_awarded, ao_scores, and ao_breakdown feedback strictly consistent. Output strictly JSON.`;

      const userPrompt = `### QUESTION ${questionNumber} (${markValue} marks)
${questionText}

### CASE STUDY SUMMARY
${caseMainStem.slice(0, 450)}

### OFFICIAL MARK SCHEME
${JSON.stringify(markScheme, null, 2)}

### CASE APPLICATION KEYWORDS
${validAppWords.join(", ")}

### STUDENT CANDIDATE ANSWER
${answer}

### TASK
Evaluate the candidate's answer. Assess knowledge (AO1), application to case (AO2), analysis (AO3)${markValue === 12 ? ", and evaluation (AO4)" : ""}.
Return JSON matching this structure:
{
  "marks_awarded": <number 0..${markValue}>,
  "ao_scores": { "ao1": <0..2>, "ao2": <0..${ao2Max}>, "ao3": <0..4>${markValue === 12 ? `, "ao4": <0..3>` : ""} },
  "level": <string>,
  "level_feedback": <string explaining level>,
  "ao_breakdown": {
    "ao1_feedback": <string>,
    "ao2_feedback": <string>,
    "ao3_feedback": <string>${markValue === 12 ? `,
    "ao4_feedback": <string>` : ""}
  },
  "strengths": [<string>, <string>],
  "improvements": [<string>, <string>],
  "examiner_notes": <string>
}`;

      const completion = await webllmEngine.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
        max_tokens: 480,
      });

      const raw = completion.choices[0]?.message?.content;
      if (raw && raw.trim()) {
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const awarded = Math.min(markValue, Math.max(0, Math.round(Number(parsed.marks_awarded) || 0)));
          const ratio = markValue > 0 ? awarded / markValue : 0;

          const parsedAo1 = typeof parsed.ao_scores?.ao1 === "number" ? parsed.ao_scores.ao1 : undefined;
          const parsedAo3 = typeof parsed.ao_scores?.ao3 === "number" ? parsed.ao_scores.ao3 : undefined;
          const parsedAo4 = typeof parsed.ao_scores?.ao4 === "number" ? parsed.ao_scores.ao4 : undefined;

          const knowledgeEval = checkKnowledgePointMatches(answer, undefined, modelAnswer);
          const ao1Score = Math.min(
            2,
            Math.max(
              0,
              knowledgeEval.isFullMatch || p2WordCount >= 22
                ? 2
                : parsedAo1 !== undefined
                ? Math.round(parsedAo1)
                : Math.round(ratio * 2)
            )
          );

          const ao2Score = appScan.passed
            ? markValue === 12
              ? appScan.foundWords.length >= 2 || p2WordCount >= 35
                ? 3
                : 2
              : appScan.foundWords.length >= 2 || p2WordCount >= 25
              ? 2
              : 1
            : 0;

          const ao3Score = Math.min(
            ao3Max,
            Math.max(
              0,
              p2CausalCount >= 2 && p2WordCount >= 45
                ? 4
                : p2CausalCount >= 2
                ? 3
                : parsedAo3 !== undefined
                ? Math.min(ao3Max, Math.max(p2CausalCount >= 1 ? 2 : 0, Math.round(parsedAo3)))
                : p2CausalCount >= 1
                ? 2
                : Math.min(2, Math.round(ratio * 2))
            )
          );

          let ao4Score = 0;
          let ao4Feedback = "";
          if (markValue === 12) {
            if (!evalScan.passed) {
              ao4Score = 0;
              ao4Feedback =
                "AO4 score: 0/3 (No evaluative judgment or recommendation phrasing detected, e.g. 'overall', 'on balance', 'however').";
            } else if (
              (evalScan.foundWords.length >= 2 && (p2WordCount >= 55 || p2CausalCount >= 1)) ||
              (parsedAo4 !== undefined && parsedAo4 >= 3 && evalScan.foundWords.length >= 1 && p2WordCount >= 45)
            ) {
              ao4Score = 3;
              ao4Feedback =
                parsed.ao_breakdown?.ao4_feedback ||
                `Full evaluation marks (3/3): Balanced trade-off judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
            } else if (evalScan.foundWords.length >= 1 && (p2WordCount >= 35 || p2CausalCount >= 1)) {
              ao4Score = 2;
              ao4Feedback = `Partial evaluation (2/3): Judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; weigh both sides in context for 3/3.`;
            } else {
              ao4Score = 1;
              ao4Feedback = `Basic evaluation (1/3): Evaluative phrasing detected [${evalScan.foundWords.slice(0, 2).join(", ")}]; develop a justified recommendation.`;
            }
          }

          // Reconcile totalScore strictly as exact sum of AO scores
          const totalScore = Math.min(markValue, ao1Score + ao2Score + ao3Score + ao4Score);
          const computedLevel =
            markValue === 12
              ? totalScore >= 9
                ? "Level 3 (9–12 marks)"
                : totalScore >= 5
                ? "Level 2 (5–8 marks)"
                : "Level 1 (1–4 marks)"
              : totalScore >= 7
              ? "Band 3 (7–8 marks)"
              : totalScore >= 4
              ? "Band 2 (4–6 marks)"
              : "Band 1 (1–3 marks)";

          const finalLevel = parsed.level && totalScore === awarded ? parsed.level : computedLevel;
          const improvements: string[] = Array.isArray(parsed.improvements) ? [...parsed.improvements] : [];
          if (!appScan.passed && !improvements.some((i) => i.toLowerCase().includes("case"))) {
            improvements.unshift(`Include specific case facts such as: ${validAppWords.slice(0, 4).join(", ")}.`);
          }
          if (markValue === 12 && ao4Score === 0) {
            improvements.unshift("Add a clear justified recommendation using evaluative phrases ('overall', 'on balance', 'however').");
          }

          return {
            totalScore,
            maxMarks: markValue,
            level: finalLevel,
            levelDescription: `Awarded ${totalScore}/${markValue} marks under ${finalLevel}.`,
            percentage: Math.round((totalScore / markValue) * 100),
            aoBreakdown: {
              ao1: {
                score: ao1Score,
                max: 2,
                feedback: parsed.ao_breakdown?.ao1_feedback || "Business concepts evaluated.",
              },
              ao2: {
                score: ao2Score,
                max: ao2Max,
                feedback: appScan.passed
                  ? `Applied case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`
                  : "0 marks: No required case study context keywords detected.",
              },
              ao3: {
                score: ao3Score,
                max: ao3Max,
                feedback: parsed.ao_breakdown?.ao3_feedback || "Analytical cause-and-effect chains evaluated.",
              },
              ...(markValue === 12 ? { ao4: { score: ao4Score, max: 3, feedback: ao4Feedback } } : {}),
            },
            strengths:
              ao4Score === 0 && Array.isArray(parsed.strengths)
                ? parsed.strengths.filter((s: string) => !/full evaluation|exemplary evaluation/i.test(s))
                : parsed.strengths || ["Engaged with key business issues."],
            improvements: improvements.length > 0 ? improvements : ["Incorporate more data points from Appendices 1–3."],
            examinerNotes: `[Qwen 3.5 0.8B Local AI Examiner] Awarded ${totalScore}/${markValue} marks (${finalLevel}).${
              markValue === 12 && ao4Score === 0
                ? " AO4 Evaluation scored 0/3 because no justified evaluative judgment was found."
                : parsed.examiner_notes
                ? ` ${parsed.examiner_notes}`
                : ""
            }`,
            isAiEvaluated: true,
            appWordsFound: appScan.foundWords,
            evaluatedAt: new Date().toISOString(),
          };
        }
      }
    } catch (aiErr) {
      console.warn("Local Qwen evaluation error, falling back to deterministic examiner:", aiErr);
    }
  }

  // 2. Deterministic Cambridge Senior Examiner Fallback
  let score = 0;
  let level = markValue === 12 ? "Level 1 (1–4 marks)" : "Band 1 (1–3 marks)";
  let levelDesc = "";

  // AO1 Knowledge (up to 2 marks)
  const ao1Score = p2WordCount >= 20 ? 2 : 1;
  score += ao1Score;

  // AO2 Application (up to 2 or 3 marks)
  let ao2Score = 0;
  if (appScan.passed) {
    ao2Score = markValue === 12 ? (appScan.foundWords.length >= 2 || p2WordCount >= 35 ? 3 : 2) : 2;
  }
  score += ao2Score;

  // AO3 Analysis (up to 4 marks)
  const ao3Score =
    p2CausalCount >= 2
      ? p2WordCount >= 45
        ? 4
        : 3
      : p2CausalCount >= 1
      ? 2
      : 1;
  score += ao3Score;

  // AO4 Evaluation for 12m questions (up to 3 marks; 0 if no evaluative judgment phrasing found)
  let ao4Score = 0;
  if (markValue === 12) {
    if (evalScan.passed) {
      if (evalScan.foundWords.length >= 2 && (p2WordCount >= 55 || p2CausalCount >= 1)) {
        ao4Score = 3;
      } else if (p2WordCount >= 35 || p2CausalCount >= 1) {
        ao4Score = 2;
      } else {
        ao4Score = 1;
      }
    } else {
      ao4Score = 0;
    }
    score += ao4Score;
  }

  score = Math.min(markValue, score);

  if (markValue === 12) {
    if (score >= 9) {
      level = "Level 3 (9–12 marks)";
      levelDesc = "Detailed discussion of options with contextual analysis and supported recommendation.";
    } else if (score >= 5) {
      level = "Level 2 (5–8 marks)";
      levelDesc = "Good discussion of advantages and disadvantages applied to the business context.";
    } else {
      level = "Level 1 (1–4 marks)";
      levelDesc = "Basic outline of points with limited case context.";
    }
  } else {
    if (score >= 7) {
      level = "Band 3 (7–8 marks)";
      levelDesc = "Comprehensive identification and thorough contextual development.";
    } else if (score >= 4) {
      level = "Band 2 (4–6 marks)";
      levelDesc = "Valid points identified with relevant contextual explanation.";
    } else {
      level = "Band 1 (1–3 marks)";
      levelDesc = "Basic points identified with limited application.";
    }
  }

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (ao1Score >= 2) strengths.push("Accurate identification of syllabus concepts.");
  if (ao2Score > 0) strengths.push(`Contextualised using case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`);
  if (ao3Score >= 3) strengths.push("Strong multi-step cause-and-effect reasoning.");
  if (ao4Score >= 2) strengths.push("Balanced evaluation with clear recommendation.");

  if (!appScan.passed) {
    improvements.push(`Include specific case facts such as: ${validAppWords.slice(0, 4).join(", ")}.`);
  }
  if (markValue === 12 && ao4Score < 2) {
    improvements.push("Conclude with a justified recommendation explaining why one option is superior, weighing short-term vs long-term trade-offs.");
  }
  if (ao3Score < 3) {
    improvements.push("Deepen your chain of reasoning by using connectives like 'this leads to' and 'as a result'.");
  }

  let p2Ao4Feedback = "No evaluative judgment or recommendation detected (include phrases like 'overall', 'on balance', or 'however').";
  if (ao4Score === 3) {
    p2Ao4Feedback = `Full evaluation marks (3/3): Balanced judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
  } else if (ao4Score === 2) {
    p2Ao4Feedback = `Partial evaluation (2/3): Judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; justify trade-offs further for 3/3.`;
  } else if (ao4Score === 1) {
    p2Ao4Feedback = `Basic evaluation (1/3): Evaluative phrasing detected [${evalScan.foundWords.slice(0, 2).join(", ")}]; strengthen conclusion justification.`;
  }

  return {
    totalScore: score,
    maxMarks: markValue,
    level,
    levelDescription: levelDesc,
    percentage: Math.round((score / markValue) * 100),
    aoBreakdown: {
      ao1: { score: ao1Score, max: 2, feedback: "Identification of core business principles." },
      ao2: { score: ao2Score, max: ao2Max, feedback: appScan.passed ? `Applied case keywords: ${appScan.foundWords.join(", ")}` : "No specific case details detected." },
      ao3: { score: ao3Score, max: ao3Max, feedback: `Cause-and-effect reasoning assessed (${p2CausalCount} causal connectives found).` },
      ...(markValue === 12 ? { ao4: { score: ao4Score, max: 3, feedback: p2Ao4Feedback } } : {}),
    },
    strengths,
    improvements,
    examinerNotes: `[Cambridge Senior Examiner] Awarded ${score}/${markValue} marks (${level}). ${levelDesc}`,
    isAiEvaluated: false,
    appWordsFound: appScan.foundWords,
    evaluatedAt: new Date().toISOString(),
  };
}
