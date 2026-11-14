import assert from "node:assert/strict";
import {
  evaluatePaper2Answer,
  evaluateStudentEssay,
  scanPaper2CausalChains,
  evaluateDeterministicAo4,
  detectCaseContext,
  isPureVagueFillerAnswer,
  deduplicateRepeatedSentences,
} from "../src/lib/engine/evaluator";
import {
  extractJsonObjectString,
  parseChecklistResponse,
  buildChecklistUserPrompt,
} from "../src/lib/engine/webllm";

const BCT_CASE_STEM =
  "BioCell Tech (BCT) is a private limited company that manufactures benchtop laboratory bioreactors for biopharmaceutical research institutes. BCT operates one high-precision assembly plant employing 30 bio-engineers and software technicians. Management plans to expand into industrial-scale single-use cell culture bioreactors, requiring an investment of $1,700,000 in stainless steel vessel machining centers and automated sensor calibration chambers. Managing Director Brian is evaluating whether to finance this expansion via venture capital investment or securing a 5-year bank loan. Under batch production, BCT's monthly operations generate fixed overheads of $40,000 and total variable costs of $120,000 while producing 200 bioreactor units. BCT faces quality challenges, as 4% of bioreactors fail thermal temperature-sensor calibration testing, requiring manual sensor re-alignment and recalibration.";

const BCT_1B_QUESTION =
  "Consider three market research methods BCT could use before launching industrial bioreactors: Direct technical interviews with pharmaceutical bioprocess directors, Analyzing rival laboratory equipment websites, or Exhibiting at international biotechnology trade fairs. Which method should BCT choose? Justify your recommendation.";

const BCT_1B_MODEL_ANSWER =
  "Direct technical interviews with bioprocess directors gather exact cell yield and sterilization specifications, though executive response times are long. Analyzing rival websites provides zero-cost data on competitor features, though it lacks direct client order feedback. Exhibiting at biotech trade fairs showcases bioreactor prototypes to global pharma directors, securing sales leads, though exhibition costs are high. Recommendation: Direct technical interviews with bioprocess directors are best because securing exact technical requirements directly from pharmaceutical clients is essential before investing $1,700,000 in single-use vessel machinery.";

const BCT_1B_VALID_APP_WORDS = [
  "industrial bioreactors",
  "$1,700,000 vessel machinery",
  "$1,000 price",
  "bioprocess directors",
  "200 units",
];

const BCT_1B_MARK_SCHEME = {
  level_1_1_to_4: "Outlines market research methods simply.",
  level_2_5_to_8: "Analyzes pros and cons of two or three research methods in context.",
  level_3_9_to_12:
    "Comprehensive evaluation of all three methods leading to a well-supported recommendation.",
};

// Complete 4-paragraph Paper 2 12-mark essay with cross-sentence causal reasoning and comparative Recommendation
const BCT_4_PARA_ESSAY_CROSS_SENTENCE = `Direct technical interviews with pharmaceutical bioprocess directors allow BCT to gather accurate qualitative primary research on sterilization and cell yield specifications before committing $1,700,000 to single-use bioreactor machinery, ensuring the new industrial bioreactors match client standards. However, this method is very time-consuming because arranging interviews with senior directors takes months. Since BCT only employs 30 bio-engineers, diverting engineers away could reduce output below 200 units/month and delay existing orders.

Analyzing rival laboratory equipment websites provides quick secondary market research at zero cash outlay, helping BCT benchmark competitor pricing against its $1,000 contract price without increasing $40,000 fixed overheads. Consequently, this preserves cash flow when BCT only holds $0.1m in cash. However, competitor websites cannot reveal bespoke technical requirements or likely bulk order demand, increasing failure risk if demand falls short.

Exhibiting at international biotechnology trade fairs lets BCT demonstrate bioreactor prototypes directly to global pharma buyers, generating qualified sales leads and boosting future revenue. However, international booth fees and travel expenses create high initial costs, which worsens BCT's tight working capital given its $0.5m bank overdraft and $0.7m trade payables.

Recommendation
BCT should choose Direct technical interviews with pharmaceutical bioprocess directors before committing $1,700,000 in machinery. Although executive interviews take time and pull some of the 30 bio-engineers away from 200 units/month production, securing exact client specifications prevents costly redesigns and protects long-term profit. Meanwhile, exhibiting at international trade fairs is too expensive given BCT only has $0.1m in cash alongside a $0.5m overdraft, whereas analyzing rival websites lacks direct feedback from bioprocess directors on industrial orders.`;

// 4-paragraph essay structured with 6 single-step reasons across 3 options (no multi-sentence chain needed) + Recommendation
const BCT_4_PARA_ESSAY_SIX_SINGLE_STEPS = `Direct technical interviews with bioprocess directors ensure accurate specifications for industrial bioreactors because clients state exact requirements. However, diverting 30 bio-engineers to interviews delays output below 200 units/month.

Analyzing rival websites saves cash because secondary research incurs minimal overheads compared to a $1,700,000 machinery commitment. However, rival websites fail to show bespoke client demand, which could lower future sales.

Exhibiting at trade fairs showcases bioreactor prototypes to pharma buyers, increasing potential sales leads. However, high exhibition costs worsen BCT's liquidity because cash is only $0.1m alongside a $0.5m overdraft.

Recommendation
BCT should choose Direct technical interviews with bioprocess directors. While interviews take longer, confirming specifications prevents failure before spending $1,700,000, whereas trade fairs are too expensive given $0.1m cash and $0.5m overdraft and rival websites lack client order feedback.`;

function createMockWebLLMEngine(tier: "0.8b" | "2b", jsonPayload: Record<string, unknown>) {
  return {
    tier,
    modelId: tier === "2b" ? "onnx-community/Qwen3.5-2B-ONNX" : "onnx-community/Qwen3.5-0.8B-ONNX",
    chat: {
      completions: {
        create: async () => ({
          choices: [
            {
              message: {
                content: `<think>Internal reasoning should be stripped.</think>\n${JSON.stringify(
                  jsonPayload
                )}`,
              },
            },
          ],
        }),
      },
    },
  };
}

async function runTests() {
  console.log("Running Cambridge 0264 / 0450 Grading Regression Suite...");

  // 1. Verify cross-sentence two-step causal chain detection
  const crossScan = scanPaper2CausalChains(BCT_4_PARA_ESSAY_CROSS_SENTENCE);
  console.log("Cross-sentence scan:", crossScan);
  assert.ok(
    crossScan.validatedChains >= 2,
    `Expected >= 2 developed cross-sentence chains, got ${crossScan.validatedChains}`
  );
  assert.ok(
    crossScan.paragraphsWithValidatedChains >= 2,
    `Expected >= 2 option paragraphs with validated chains, got ${crossScan.paragraphsWithValidatedChains}`
  );

  // 2. Verify AO mark allocation preserved: AO1:2, AO2:3, AO3:4, AO4:3 = 12
  const detResult = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_4_PARA_ESSAY_CROSS_SENTENCE,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("Deterministic 4-para BCT result:", {
    total: detResult.totalScore,
    level: detResult.level,
    ao: {
      ao1: `${detResult.aoBreakdown.ao1.score}/${detResult.aoBreakdown.ao1.max}`,
      ao2: `${detResult.aoBreakdown.ao2.score}/${detResult.aoBreakdown.ao2.max}`,
      ao3: `${detResult.aoBreakdown.ao3.score}/${detResult.aoBreakdown.ao3.max}`,
      ao4: `${detResult.aoBreakdown.ao4?.score}/${detResult.aoBreakdown.ao4?.max}`,
    },
  });
  assert.equal(detResult.aoBreakdown.ao1.max, 2, "AO1 max must be 2");
  assert.equal(detResult.aoBreakdown.ao2.max, 3, "AO2 max must be 3");
  assert.equal(detResult.aoBreakdown.ao3.max, 4, "AO3 max must be 4");
  assert.equal(detResult.aoBreakdown.ao4?.max, 3, "AO4 max must be 3");
  assert.ok(detResult.level.includes("Level 3"), `Expected Level 3, got ${detResult.level}`);
  assert.equal(detResult.aoBreakdown.ao3.score, 3, `Expected strong Level 3 AO3 = 3/4, got ${detResult.aoBreakdown.ao3.score}`);
  assert.equal(detResult.aoBreakdown.ao4?.score, 2, `Expected strong Level 3 AO4 = 2/3 without mitigation, got ${detResult.aoBreakdown.ao4?.score}`);
  assert.equal(detResult.totalScore, 10, `Expected strong 4-para BCT essay to land at 10/12, got ${detResult.totalScore}`);

  // 3. Conservative Qwen 3.5 0.8B checklist path (should NOT pull 4-para essay down to Level 2)
  const mock08B = createMockWebLLMEngine("0.8b", {
    ao1_point1: true,
    ao1_point2: false,
    ao1_point3: false,
    ao3_chain1: true,
    ao3_chain2: false,
    ao3_chain3: false,
    strength: "Applied primary and secondary research concepts to BCT.",
    improvement: "Add more liquidity figures.",
  });
  const res08B = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_4_PARA_ESSAY_CROSS_SENTENCE,
    caseMainStem: BCT_CASE_STEM,
    webllmEngine: mock08B,
  });
  console.log("0.8B path BCT result:", {
    total: res08B.totalScore,
    level: res08B.level,
    ao3: res08B.aoBreakdown.ao3.score,
    ao4: res08B.aoBreakdown.ao4?.score,
  });
  assert.ok(res08B.level.includes("Level 3"), `0.8B path expected Level 3, got ${res08B.level}`);
  assert.equal(res08B.totalScore, 10, `0.8B path expected 10/12, got ${res08B.totalScore}`);

  // 4. Qwen 3.5 2B checklist path
  const mock2B = createMockWebLLMEngine("2b", {
    ao1_point1: true,
    ao1_point2: true,
    ao1_point3: true,
    ao3_chain1: true,
    ao3_chain2: true,
    ao3_chain3: true,
    strength: "Analyzed all three market research methods in BCT context.",
    improvement: "Strong Level 3 response.",
  });
  const res2B = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_4_PARA_ESSAY_CROSS_SENTENCE,
    caseMainStem: BCT_CASE_STEM,
    webllmEngine: mock2B,
  });
  console.log("2B path BCT result:", {
    total: res2B.totalScore,
    level: res2B.level,
    ao3: res2B.aoBreakdown.ao3.score,
    ao4: res2B.aoBreakdown.ao4?.score,
  });
  assert.ok(res2B.level.includes("Level 3"), `2B path expected Level 3, got ${res2B.level}`);
  assert.equal(res2B.totalScore, 10, `2B path expected 10/12 without mitigation, got ${res2B.totalScore}`);

  // 4b. Top-Band Paper 2 12-mark calibration:
  // Adding contextual mitigation in Recommendation unlocks AO4 = 3/3 -> 11/12 when option chains are single-step
  const BCT_11_OF_12_WITH_MITIGATION =
    BCT_4_PARA_ESSAY_SIX_SINGLE_STEPS +
    " To mitigate the delay to the 200 units/month assembly schedule, BCT can schedule interviews outside core assembly hours using two lead engineers, provided that calibration testing stays on schedule.";
  const res11 = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_11_OF_12_WITH_MITIGATION,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("12m Part (b) with mitigation (11/12) result:", {
    total: res11.totalScore,
    ao3: res11.aoBreakdown.ao3.score,
    ao4: res11.aoBreakdown.ao4?.score,
  });
  assert.equal(res11.aoBreakdown.ao3.score, 3, `Single-step option chains must stay at AO3 = 3/4, got ${res11.aoBreakdown.ao3.score}`);
  assert.equal(res11.aoBreakdown.ao4?.score, 3, `Mitigation in Recommendation must unlock AO4 = 3/3, got ${res11.aoBreakdown.ao4?.score}`);
  assert.equal(res11.totalScore, 11, `Expected 11/12 with mitigation + single-step option chains, got ${res11.totalScore}`);

  // 4c. Full 12/12 requires ALL option paragraphs having developed two-sided causal chains + mitigation
  const BCT_12_OF_12_ESSAY =
    BCT_4_PARA_ESSAY_CROSS_SENTENCE +
    " To mitigate the delay to the 200 units/month assembly schedule, BCT can schedule interviews outside core assembly hours using two lead engineers, provided that calibration testing stays on schedule.";
  const res12 = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_12_OF_12_ESSAY,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("12m Part (b) full two-sided + mitigation (12/12) result:", {
    total: res12.totalScore,
    ao3: res12.aoBreakdown.ao3.score,
    ao4: res12.aoBreakdown.ao4?.score,
  });
  assert.equal(res12.aoBreakdown.ao3.score, 4, `Full two-sided chains + mitigation must unlock AO3 = 4/4, got ${res12.aoBreakdown.ao3.score}`);
  assert.equal(res12.aoBreakdown.ao4?.score, 3, `Expected AO4 = 3/3, got ${res12.aoBreakdown.ao4?.score}`);
  assert.equal(res12.totalScore, 12, `Expected 12/12, got ${res12.totalScore}`);

  // 5. Six single-step reasons across 3 options + comparative Recommendation -> AO3 = 3/4, Level 3 (10/12)
  const sixReasonsRes = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: BCT_4_PARA_ESSAY_SIX_SINGLE_STEPS,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("6 single-step reasons BCT result:", {
    total: sixReasonsRes.totalScore,
    level: sixReasonsRes.level,
    ao3: sixReasonsRes.aoBreakdown.ao3.score,
    ao4: sixReasonsRes.aoBreakdown.ao4?.score,
  });
  assert.ok(sixReasonsRes.aoBreakdown.ao3.score >= 3, `Expected AO3 >= 3, got ${sixReasonsRes.aoBreakdown.ao3.score}`);
  assert.ok((sixReasonsRes.aoBreakdown.ao4?.score ?? 0) >= 2, `Expected AO4 >= 2, got ${sixReasonsRes.aoBreakdown.ao4?.score}`);
  assert.ok(sixReasonsRes.level.includes("Level 3"), `Expected Level 3 for 6-reasons essay, got ${sixReasonsRes.level}`);
  assert.equal(sixReasonsRes.totalScore, 10, `Expected 10/12 for 6-reasons essay, got ${sixReasonsRes.totalScore}`);

  // 5b. Explicit 0 two-step chains + 6 separated single-step reasons across 3 options -> AO3 >= 3/4, Level 3
  const separatedSingleStepEssay = `Direct technical interviews involve speaking directly with pharmaceutical bioprocess directors. This ensures accurate sterilization specifications for industrial bioreactors. Also, the company employs 30 bio-engineers. Using engineers for interviews reduces output below 200 units/month.

Analyzing rival laboratory equipment websites is a secondary market research method. Studying competitor sites saves cash because secondary research avoids extra overheads. On the other hand, online pages are public summaries. Public summaries fail to show custom demand, lowering future sales.

Exhibiting at international biotechnology trade fairs lets BCT present prototypes globally. Demonstrating prototypes attracts buyers and boosts leads. Still, international travel has high fees. High booth fees strain liquidity given only $0.1m cash and a $0.5m overdraft.

Recommendation
BCT should choose Direct technical interviews with bioprocess directors before spending $1,700,000. Although interviews divert bio-engineers from 200 units/month output, securing accurate specifications prevents costly failure, whereas trade fairs are too expensive given $0.1m cash and $0.5m overdraft and rival websites lack client order feedback.`;

  const sepScan = scanPaper2CausalChains(separatedSingleStepEssay);
  console.log("Separated single-step scan:", sepScan);
  assert.ok(sepScan.singleStepReasons >= 4, `Expected >= 4 single-step reasons, got ${sepScan.singleStepReasons}`);
  const sepRes = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: separatedSingleStepEssay,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("Separated 6 single-step BCT result:", {
    total: sepRes.totalScore,
    level: sepRes.level,
    ao3: sepRes.aoBreakdown.ao3.score,
    ao4: sepRes.aoBreakdown.ao4?.score,
  });
  assert.ok(sepRes.aoBreakdown.ao3.score >= 3, `Expected AO3 >= 3 on 4+ single-step essay, got ${sepRes.aoBreakdown.ao3.score}`);
  assert.ok(sepRes.level.includes("Level 3"), `Expected Level 3, got ${sepRes.level}`);
  assert.equal(sepRes.totalScore, 10, `Expected 10/12, got ${sepRes.totalScore}`);

  // 6. AO4 with AO3 === 2 is NOT capped at 1/3
  const ao4WithAo3Two = evaluateDeterministicAo4({
    answer: BCT_4_PARA_ESSAY_CROSS_SENTENCE,
    marks: 12,
    ao2Score: 3,
    ao3Score: 2,
    effectiveAppWords: BCT_1B_VALID_APP_WORDS,
    caseContext: BCT_CASE_STEM,
  });
  assert.ok(
    ao4WithAo3Two.score >= 2,
    `AO4 with AO3=2 should be 2 or 3 (not capped at 1), got ${ao4WithAo3Two.score}`
  );

  // 7. Weak generic essay ("however" in para 1 + generic conclusion "it is the best way") MUST NOT reach Level 3
  const weakGenericEssay = `Direct technical interviews gather information from customers. However, interviews take time.

Rival websites can be viewed online easily.

Trade fairs cost money for booths.

Overall, direct technical interviews are the best way for BCT.`;
  const weakRes = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: weakGenericEssay,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("Weak generic essay result:", { total: weakRes.totalScore, level: weakRes.level });
  assert.ok(weakRes.totalScore <= 7, `Weak generic essay must stay <= 7/12, got ${weakRes.totalScore}`);
  assert.ok(!weakRes.level.includes("Level 3"), `Weak generic essay must not reach Level 3`);

  // 8. Pure company name-dropping ("BCT" / "BioCell Tech") earns 0 AO2
  const nameDropDetection = detectCaseContext("BCT and BioCell Tech should grow profits rapidly.", {
    validAppWords: BCT_1B_VALID_APP_WORDS,
    caseContext: BCT_CASE_STEM,
    ao2Max: 3,
  });
  assert.equal(nameDropDetection.foundWords.length, 0, "Company name-dropping alone must match 0 AO2 facts");

  // 9. Essay with good analysis but NO conclusion (AO4 = 0) capped at Level 2 (<= 8/12)
  const noConclusionEssay = BCT_4_PARA_ESSAY_CROSS_SENTENCE.split(/\n\s*\nRecommendation/i)[0];
  const noConcRes = await evaluatePaper2Answer({
    questionNumber: "1(b)",
    questionText: BCT_1B_QUESTION,
    markValue: 12,
    markScheme: BCT_1B_MARK_SCHEME,
    modelAnswer: BCT_1B_MODEL_ANSWER,
    validAppWords: BCT_1B_VALID_APP_WORDS,
    studentAnswer: noConclusionEssay,
    caseMainStem: BCT_CASE_STEM,
  });
  assert.ok(noConcRes.totalScore <= 8, `No-conclusion essay must cap at <= 8/12, got ${noConcRes.totalScore}`);

  // 10. 8-mark Paper 2 Part (a) calibration:
  // - Strong Level 3 (7/8): two factors with causal chains, without bottom-line impact in both paragraphs
  // - Top-Band Level 3 (8/8): BOTH factors trace operational mechanism -> explicit bottom-line impact grounded in case figures
  const p2EightMarkEssay = `Venture capital provides equity funding without mandatory monthly interest charges. Since BCT already faces $40,000 monthly fixed overheads, avoiding debt repayments preserves working capital and protects profit margins on its 200 bioreactor units.

Furthermore, venture capitalists bring commercial connections with global biopharmaceutical manufacturers. Because BCT plans a $1,700,000 expansion into industrial bioreactors, these contacts help secure high-value supply contracts and increase future sales revenue.`;
  const p2EightRes = await evaluatePaper2Answer({
    questionNumber: "1(a)",
    questionText:
      "Explain two advantages to BCT of securing venture capital to finance its $1,700,000 industrial bioreactor expansion.",
    markValue: 8,
    markScheme: {
      knowledge_max_2: ["1 mark per valid advantage (max 2).", "Equity funding / no interest", "Business expertise / contacts"],
    },
    modelAnswer:
      "Advantage 1: Venture capital involves equity funding without mandatory monthly interest repayments. Application: Avoids inflating BCT's monthly fixed overheads above $40,000. Advantage 2: Venture capitalists bring commercial connections with global pharma manufacturers. Application: Assists BCT in securing high-value equipment supply contracts for industrial single-use bioreactors.",
    validAppWords: ["$1,700,000 expansion", "industrial bioreactors", "venture capital", "$40,000 fixed costs", "200 bioreactor units"],
    studentAnswer: p2EightMarkEssay,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("8m Paper 2 Part (a) strong result (7/8):", {
    total: p2EightRes.totalScore,
    level: p2EightRes.level,
    ao3: `${p2EightRes.aoBreakdown.ao3.score}/${p2EightRes.aoBreakdown.ao3.max}`,
  });
  assert.equal(p2EightRes.aoBreakdown.ao3.score, 3, `8m Paper 2 without bottom-line on both factors expected AO3 = 3/4, got ${p2EightRes.aoBreakdown.ao3.score}`);
  assert.equal(p2EightRes.totalScore, 7, `8m Paper 2 expected 7/8, got ${p2EightRes.totalScore}`);

  const p2EightMarkFullEssay = `Venture capital provides equity funding without mandatory monthly interest charges. Since BCT already faces $40,000 monthly fixed overheads, avoiding debt repayments preserves working capital and protects profit margins on its 200 bioreactor units.

Furthermore, venture capitalists bring commercial connections with global biopharmaceutical manufacturers. Because BCT plans a $1,700,000 expansion into industrial bioreactors, these contacts help secure high-value supply contracts, strengthening BCT's competitiveness, expanding market share, and boosting long-term profit above its $40,000 monthly overheads.`;
  const p2EightFullRes = await evaluatePaper2Answer({
    questionNumber: "1(a)",
    questionText:
      "Explain two advantages to BCT of securing venture capital to finance its $1,700,000 industrial bioreactor expansion.",
    markValue: 8,
    markScheme: {
      knowledge_max_2: ["1 mark per valid advantage (max 2).", "Equity funding / no interest", "Business expertise / contacts"],
    },
    modelAnswer:
      "Advantage 1: Venture capital involves equity funding without mandatory monthly interest repayments. Application: Avoids inflating BCT's monthly fixed overheads above $40,000. Advantage 2: Venture capitalists bring commercial connections with global pharma manufacturers. Application: Assists BCT in securing high-value equipment supply contracts for industrial single-use bioreactors.",
    validAppWords: ["$1,700,000 expansion", "industrial bioreactors", "venture capital", "$40,000 fixed costs", "200 bioreactor units"],
    studentAnswer: p2EightMarkFullEssay,
    caseMainStem: BCT_CASE_STEM,
  });
  console.log("8m Paper 2 Part (a) top-band result (8/8):", {
    total: p2EightFullRes.totalScore,
    level: p2EightFullRes.level,
    ao3: `${p2EightFullRes.aoBreakdown.ao3.score}/${p2EightFullRes.aoBreakdown.ao3.max}`,
  });
  assert.equal(p2EightFullRes.aoBreakdown.ao3.score, 4, `8m Paper 2 with bottom-line impact in both factors expected AO3 = 4/4, got ${p2EightFullRes.aoBreakdown.ao3.score}`);
  assert.equal(p2EightFullRes.totalScore, 8, `8m Paper 2 top-band expected 8/8, got ${p2EightFullRes.totalScore}`);

  // 11. 8-mark Paper 1 Part (d) calibration:
  // - Strong Complete Answer (7/8): two sides + justified 'because' decision in context, without mitigation/contingency -> AO4 = 1/2
  // - Top-Band Full Marks (8/8): ALSO mitigates/manages chosen option's main drawback or states contextual contingency -> AO4 = 2/2
  const p1EightRubric = {
    totalMarks: 8,
    ao1Max: 2,
    ao2Max: 2,
    ao3Max: 2,
    ao4Max: 2,
    descriptors: {
      ao1: ["Knowledge of sources of finance"],
      ao2: ["Application to BCT"],
      ao3: ["Analysis"],
      ao4: ["Evaluation"],
    },
    indicativeContent: ["venture capital no interest", "equity dilution of control", "bank loan interest increases fixed costs"],
    sampleStrongPoint: "Venture capital avoids interest repayments.",
  };
  const p1EightRes = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer:
      p2EightMarkEssay +
      "\n\nOverall, I recommend venture capital because avoiding interest on a $1,700,000 loan protects cash flow even though control is diluted.",
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  console.log("8m Paper 1 strong result (7/8):", {
    total: p1EightRes.totalScore,
    ao3: `${p1EightRes.aoBreakdown.ao3.score}/${p1EightRes.aoBreakdown.ao3.max}`,
    ao4: `${p1EightRes.aoBreakdown.ao4.score}/${p1EightRes.aoBreakdown.ao4.max}`,
    notes: p1EightRes.examinerNotes,
  });
  assert.equal(p1EightRes.aoBreakdown.ao1.score, 2, "8m Paper 1 expected full 2/2 AO1");
  assert.equal(p1EightRes.aoBreakdown.ao2.score, 2, "8m Paper 1 expected full 2/2 AO2");
  assert.equal(p1EightRes.aoBreakdown.ao3.score, 2, "8m Paper 1 expected full 2/2 AO3");
  assert.equal(p1EightRes.aoBreakdown.ao4.score, 1, "8m Paper 1 without mitigation/contingency expected 1/2 AO4");
  assert.equal(p1EightRes.totalScore, 7, `8m Paper 1 without mitigation expected 7/8, got ${p1EightRes.totalScore}`);
  assert.ok(
    p1EightRes.examinerNotes.includes(
      "Paragraph 1: 3/3 [K + App + An] · Paragraph 2: 3/3 [K + App + An] · Conclusion: 1/2 [Eval] → Total: 7/8"
    ),
    `Expected exact per-paragraph breakdown in examinerNotes, got: ${p1EightRes.examinerNotes}`
  );

  const p1EightFullRes = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer:
      p2EightMarkEssay +
      "\n\nOverall, I recommend venture capital because avoiding interest on a $1,700,000 loan protects cash flow even though control is diluted. To overcome ownership dilution, Brian can retain a majority equity stake above 51%, provided that the venture capitalist accepts milestone-based governance.",
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  console.log("8m Paper 1 top-band result (8/8):", {
    total: p1EightFullRes.totalScore,
    ao3: `${p1EightFullRes.aoBreakdown.ao3.score}/${p1EightFullRes.aoBreakdown.ao3.max}`,
    ao4: `${p1EightFullRes.aoBreakdown.ao4.score}/${p1EightFullRes.aoBreakdown.ao4.max}`,
    notes: p1EightFullRes.examinerNotes,
  });
  assert.equal(p1EightFullRes.aoBreakdown.ao4.score, 2, "8m Paper 1 with mitigation/contingency expected 2/2 AO4");
  assert.equal(p1EightFullRes.totalScore, 8, `8m Paper 1 with mitigation expected 8/8, got ${p1EightFullRes.totalScore}`);
  assert.ok(
    p1EightFullRes.examinerNotes.includes(
      "Paragraph 1: 3/3 [K + App + An] · Paragraph 2: 3/3 [K + App + An] · Conclusion: 2/2 [Eval] → Total: 8/8"
    ),
    `Expected 8/8 per-paragraph breakdown in examinerNotes, got: ${p1EightFullRes.examinerNotes}`
  );

  // 11b. Strict Single-Paragraph Cap on Paper 1 8-mark:
  // Even with two full points AND a conclusion packed into 1 single paragraph, max score is strictly 3/8 (1 K + 1 App + 1 An, 0 Eval).
  const p1SingleParagraphPacked =
    p2EightMarkEssay.replace(/\n\s*\n+/g, " ") +
    " Overall, I recommend venture capital because avoiding interest on a $1,700,000 loan protects cash flow even though control is diluted. To overcome ownership dilution, Brian can retain a majority equity stake above 51%.";
  const p1SingleParaRes = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer: p1SingleParagraphPacked,
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  console.log("8m Paper 1 single-paragraph packed result (3/8 cap):", {
    total: p1SingleParaRes.totalScore,
    ao: {
      ao1: p1SingleParaRes.aoBreakdown.ao1.score,
      ao2: p1SingleParaRes.aoBreakdown.ao2.score,
      ao3: p1SingleParaRes.aoBreakdown.ao3.score,
      ao4: p1SingleParaRes.aoBreakdown.ao4.score,
    },
    notes: p1SingleParaRes.examinerNotes,
  });
  assert.equal(p1SingleParaRes.aoBreakdown.ao1.score, 1, "Single-paragraph 8m answer capped at AO1 = 1");
  assert.equal(p1SingleParaRes.aoBreakdown.ao2.score, 1, "Single-paragraph 8m answer capped at AO2 = 1");
  assert.equal(p1SingleParaRes.aoBreakdown.ao3.score, 1, "Single-paragraph 8m answer capped at AO3 = 1");
  assert.equal(p1SingleParaRes.aoBreakdown.ao4.score, 0, "Single-paragraph 8m answer capped at AO4 = 0");
  assert.equal(p1SingleParaRes.totalScore, 3, `Single-paragraph 8m answer must be strictly capped at 3/8, got ${p1SingleParaRes.totalScore}`);
  assert.ok(
    p1SingleParaRes.examinerNotes.includes(
      "Paragraph 1: 3/3 [K + App + An] · Paragraph 2: 0/3 (missing second paragraph/point) · Conclusion: 0/2 (missing evaluation) → Total: 3/8"
    ),
    `Expected exact single-paragraph breakdown in examinerNotes, got: ${p1SingleParaRes.examinerNotes}`
  );

  // 11c. 2 body paragraphs without conclusion -> strictly 6/8 (3/3 + 3/3 + 0/2)
  const p1TwoParasNoConcRes = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer: p2EightMarkEssay,
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  assert.equal(p1TwoParasNoConcRes.totalScore, 6, `2 body paragraphs without conclusion must score 6/8, got ${p1TwoParasNoConcRes.totalScore}`);
  assert.equal(p1TwoParasNoConcRes.aoBreakdown.ao4.score, 0, "Missing conclusion must score 0/2 AO4");

  // 11d. No cross-paragraph spillover: Paragraph 1 has 2 facts ($40,000 + 200 bioreactor units) + "however", Paragraph 2 has NO case facts, Conclusion is bare without context/weighing
  const p1NoSpilloverEssay = `Venture capital provides equity funding without mandatory monthly interest charges, however control is diluted. Since BCT already faces $40,000 monthly fixed overheads, avoiding debt repayments preserves working capital on its 200 bioreactor units.

Furthermore, venture capitalists bring commercial connections with global manufacturers, which increases future sales revenue.

Overall, I recommend venture capital.`;
  const p1NoSpillRes = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer: p1NoSpilloverEssay,
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  assert.equal(p1NoSpillRes.aoBreakdown.ao2.score, 1, `Para 1 facts must NOT spill into Para 2 AO2; expected AO2 = 1/2, got ${p1NoSpillRes.aoBreakdown.ao2.score}`);
  assert.equal(p1NoSpillRes.aoBreakdown.ao4.score, 0, `Para 1 'however' must NOT spill into bare conclusion AO4; expected AO4 = 0/2, got ${p1NoSpillRes.aoBreakdown.ao4.score}`);
  assert.equal(p1NoSpillRes.totalScore, 5, `Expected 3/3 (P1) + 2/3 (P2 no App) + 0/2 (bare Conc) = 5/8, got ${p1NoSpillRes.totalScore}`);

  // 11e. Duplicate Paragraph 2 (Jaccard > 0.70 vs Paragraph 1) gets 0/3 for Paragraph 2
  const p1DuplicateP2Essay = `Venture capital provides equity funding without mandatory monthly interest charges. Since BCT already faces $40,000 monthly fixed overheads, avoiding debt repayments preserves working capital and protects profit margins on its 200 bioreactor units.

Venture capital provides equity funding without mandatory monthly interest charges. Since BCT already faces $40,000 monthly fixed overheads, avoiding debt repayments protects profit margins on its 200 bioreactor units.

Overall, I recommend venture capital because avoiding interest on a $1,700,000 loan protects cash flow.`;
  const p1DupP2Res = await evaluateStudentEssay({
    questionTitle: "Paper 1 Q4(d) (8 marks)",
    questionPrompt: "Do you think BCT should use venture capital rather than a bank loan? Justify your answer.",
    caseContext: BCT_CASE_STEM,
    marks: 8,
    rubric: p1EightRubric,
    studentAnswer: p1DuplicateP2Essay,
    validAppWords: ["$1,700,000", "$40,000", "200 bioreactor units"],
    modelAnswer: "Venture capital avoids monthly interest above $40,000 fixed overheads, although ownership control is shared.",
  });
  assert.equal(p1DupP2Res.aoBreakdown.ao1.score, 1, "Duplicate Paragraph 2 must NOT earn a 2nd AO1 mark");
  assert.equal(p1DupP2Res.totalScore, 4, `Expected 3/3 (P1) + 0/3 (duplicate P2) + 1/2 (Conc) = 4/8, got ${p1DupP2Res.totalScore}`);

  // 12. Vague filler, deduplication, and WebLLM <think> stripping
  assert.equal(isPureVagueFillerAnswer("It saves money and customers will be happy."), true);
  const dedup = deduplicateRepeatedSentences(
    "Buying in bulk lowers unit cost for the firm. Buying in bulk lowers unit cost."
  );
  assert.equal(dedup.duplicateCount, 1, "Duplicate near-identical sentence should be flagged");

  const stripped = extractJsonObjectString(
    '<think>reasoning here</think> Here is JSON: {"ao1_point1":true,"ao1_point2":true,"ao1_point3":false,"ao3_chain1":true,"ao3_chain2":false,"ao3_chain3":false,"strength":"ok","improvement":"none"} hope this helps'
  );
  assert.ok(stripped !== null);
  const parsed = parseChecklistResponse(stripped!);
  assert.equal(parsed.ao1_point2, true);

  const shortPrompt = buildChecklistUserPrompt({
    questionText: "Test question",
    markValue: 12,
    markSchemeText: "- AO1: Test",
    studentAnswer: "Test answer",
  });
  assert.ok(!shortPrompt.includes("BioCell Tech"), "Prompt should NOT include long case stem");

  console.log("ALL GRADING REGRESSION TESTS PASSED!");
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
