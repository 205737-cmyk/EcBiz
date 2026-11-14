import {
  AssessmentObjectivesBreakdown,
  DynamicScenario,
  EvaluationResult,
  QuestionRubric,
  RuleEnforcementResult,
} from "../types";
import {
  evaluateEssayWebLLM,
  formatRulePreScanForPrompt,
  getActiveQwenConfig,
  runQwenChatCompletion,
  RulePreScanContext,
  WebLLMEvaluationError,
} from "./webllm";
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

// Generic words that should NOT count on their own as mark-scheme syllabus knowledge mastery
const GENERIC_FILLER_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "these", "those", "have", "been",
  "which", "will", "would", "could", "should", "they", "their", "them", "there", "here",
  "into", "over", "under", "more", "less", "most", "some", "many", "such", "also", "very",
  "business", "businesses", "company", "companies", "firm", "firms", "organization",
  "profit", "profits", "cost", "costs", "price", "prices", "money", "sales", "revenue",
  "customer", "customers", "worker", "workers", "staff", "employee", "employees", "people",
  "market", "markets", "product", "products", "service", "services", "good", "goods",
  "increase", "increases", "increased", "increasing", "decrease", "decreases", "decreased",
  "higher", "lower", "better", "worse", "greater", "smaller", "large", "small", "high", "low",
  "benefit", "benefits", "advantage", "advantages", "disadvantage", "disadvantages",
  "reason", "reasons", "factor", "factors", "impact", "effect", "result", "cause",
  "because", "therefore", "however", "overall", "although", "whereas", "while", "when",
  "using", "used", "make", "making", "made", "need", "needs", "help", "helps", "able",
  "allow", "allows", "allowing", "lead", "leads", "leading", "mean", "means", "meaning",
  "may", "might", "can", "could", "one", "two", "three", "four", "first", "second",
]);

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
 * Extracts fallback proper nouns & numeric facts from caseContext when explicit valid_app_words aren't passed.
 */
function extractFallbackAppWords(caseContext: string): string[] {
  if (!caseContext || !caseContext.trim()) return [];
  const stopCaps = new Set([
    "The", "This", "That", "These", "Those", "In", "On", "At", "To", "For", "From", "With",
    "By", "As", "An", "And", "But", "Or", "If", "It", "Its", "Each", "Every", "Many",
    "Most", "Some", "All", "One", "Two", "Three", "Four", "Five", "Six", "Country",
    "Company", "Business", "Context", "Overview", "Current", "Human", "Exit", "New",
    "Today", "However", "Although", "Despite", "Overall", "Therefore", "Because",
    "Initiative", "Appendix", "Table", "Figure", "Year", "Years", "Month", "Months",
    "Weekly", "Annual", "Average", "Total",
  ]);
  const tokens = new Set<string>();
  const numMatches =
    caseContext.match(/\$?\d[\d,.]*(?:\s*(?:million|billion|m|k|%|workers|employees|staff|shops|cafes|units|stores|branches|mines|hours|years))?/gi) || [];
  for (const n of numMatches) {
    const clean = n.trim();
    if (clean.length >= 2) tokens.add(clean);
  }
  const capMatches = caseContext.match(/\b[A-Z][A-Za-z0-9&-]{2,}\b/g) || [];
  for (const w of capMatches) {
    if (!stopCaps.has(w)) tokens.add(w);
  }
  return Array.from(tokens).slice(0, 12);
}

export interface ActiveCaseContextSet {
  validAppWords?: string[];
  caseContext?: string;
  ao2Max?: number;
}

export interface CaseContextMatch {
  keyword: string;
  matchedText: string;
  start: number;
  end: number;
  isFallbackMatch?: boolean;
}

export interface CaseContextDetectionResult {
  passed: boolean;
  foundWords: string[];
  spans: CaseContextMatch[];
  activeKeywords: string[];
}

const LEFT_BOUND = "(?<![A-Za-z0-9_]|\\d,|\\d\\.)";
const RIGHT_BOUND = "(?![A-Za-z0-9_]|,\\d|\\.\\d)";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const EXCLUDED_CONTEXT_ACRONYMS = new Set([
  "PLC", "LTD", "LLP", "INC", "GDP", "ROI", "ROCE", "ARR", "NPV", "USP",
  "TQM", "JIT", "HRM", "B2B", "B2C", "CEO", "CFO", "COO", "CSR", "SWOT",
  "PEST", "USD", "EUR", "GBP", "IGCSE", "CIE", "USA", "UK", "EU", "UN",
  "IT", "AI", "HR", "PR", "RD", "AO1", "AO2", "AO3", "AO4", "N/A",
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
]);

const GENERIC_ENTITY_STOPWORDS = new Set([
  "Private Limited",
  "Public Limited",
  "Managing Director",
  "Statement of Financial Position",
  "Long-Term Bank",
  "Short-Term Bank",
  "Cash Flow",
  "Market Research",
  "Quality Control",
  "Quality Assurance",
]);

/**
 * Extracts concrete business-specific facts (currencies, percentages, ratios,
 * quantified metrics, acronyms, and named businesses) from the case study stem & appendices.
 */
export function extractCaseContextFacts(caseContext?: string): string[] {
  if (!caseContext || !caseContext.trim()) return [];
  const facts: string[] = [];
  const seenLower = new Set<string>();

  const addFact = (raw: string) => {
    const clean = raw.replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 2) return;
    const key = clean.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      facts.push(clean);
    }
  };

  // 1. Currency & scaled numbers ($500,000, $1.1 million, $0.5m, $600.00)
  const currencyMatches =
    caseContext.match(/[$£€]\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:million|billion|bn|m|k))?(?![A-Za-z0-9_])/gi) || [];
  for (const m of currencyMatches) addFact(m);

  // 2. Non-prefixed scaled numbers (e.g. "1.1 million")
  const scaledMatches =
    caseContext.match(/(?<![A-Za-z0-9_.$£€])\d[\d,]*(?:\.\d+)?\s*(?:million|billion)(?![A-Za-z0-9_])/gi) || [];
  for (const m of scaledMatches) addFact(m);

  // 3. Percentages & financial ratios (e.g. "4%", "3.5%", "3.17:1")
  const pctMatches = caseContext.match(/(?<![A-Za-z0-9_.])\d+(?:\.\d+)?%/g) || [];
  for (const m of pctMatches) addFact(m);

  const ratioMatches = caseContext.match(/\b\d+(?:\.\d+)?:\d+(?:\.\d+)?\b/g) || [];
  for (const m of ratioMatches) addFact(m);

  // 4. Quantified staff / output / facility metrics (e.g. "30 bio-engineers", "50 assembly line technicians", "200 bioreactor units")
  const quantifiedMatches =
    caseContext.match(
      /(?<![A-Za-z0-9_.])\d[\d,]*(?:\.\d+)?\s+(?:[a-z]+(?:-[a-z]+)?\s+){0,2}(?:bio-engineers|engineers|technicians|developers|workers|employees|staff|managers|directors|bioreactors|bioreactor\s+units|robots|units|vans|vehicles|cars|trucks|buses|cafes|coffee\s+shops|shops|stores|branches|restaurants|hotels|factories|plants|warehouses|machines|mines|ships|planes|customers|clients|orders|lines)\b/gi
    ) || [];
  for (const m of quantifiedMatches) addFact(m);

  // 5. Business name paired with acronym: e.g. "BioCell Tech (BCT)"
  const parenEntityRegex = /\b([A-Z][A-Za-z0-9&'-]*(?:\s+[A-Z][A-Za-z0-9&'-]*){0,3})\s*\(([A-Z]{2,6})\)/g;
  let parenMatch: RegExpExecArray | null;
  while ((parenMatch = parenEntityRegex.exec(caseContext)) !== null) {
    const name = parenMatch[1].trim();
    const acronym = parenMatch[2].trim();
    if (!GENERIC_ENTITY_STOPWORDS.has(name) && name.length >= 3) {
      addFact(name);
    }
    if (!EXCLUDED_CONTEXT_ACRONYMS.has(acronym)) {
      addFact(acronym);
    }
  }

  // 6. Standalone business acronyms (e.g. "BCT", "VR")
  const acronymMatches = caseContext.match(/\b[A-Z]{2,6}\b/g) || [];
  for (const a of acronymMatches) {
    if (!EXCLUDED_CONTEXT_ACRONYMS.has(a)) {
      addFact(a);
    }
  }

  // 7. CamelCase brand names & multi-word company names (e.g. "SolarFleet", "SolarFleet Mobility", "EcoDrive Motors")
  const companyPhraseMatches =
    caseContext.match(
      /\b[A-Z][A-Za-z0-9&'-]+(?:\s+[A-Z][A-Za-z0-9&'-]+){0,2}\s+(?:Motors|Mobility|Tech|Robotics|Group|Systems|Foods|Airlines|Logistics|Retail|Holdings|Solutions|Industries|Enterprises|Treats|Brew|Cafe|Coffee)\b/g
    ) || [];
  for (const p of companyPhraseMatches) {
    if (!GENERIC_ENTITY_STOPWORDS.has(p.trim())) {
      addFact(p);
    }
  }

  const camelMatches = caseContext.match(/\b[A-Z][a-z]+[A-Z][A-Za-z0-9]*\b/g) || [];
  for (const c of camelMatches) {
    addFact(c);
  }

  return facts;
}

/**
 * Computes a numeric signature for deduplicating stem facts against curated compound valid_app_words
 * (e.g. "$1,700,000" vs "$1,700,000 expansion", "$1.1 million" vs "1.1 million", "4%" vs "4% defect rate").
 */
function getMetricDedupeSignature(phrase: string): string | null {
  const lower = phrase.toLowerCase().trim();
  const scaledMatch = lower.match(/(?:[$£€]\s*)?(\d[\d,]*(?:\.\d+)?)\s*(million|billion|bn|m|k)\b/);
  if (scaledMatch) {
    const num = scaledMatch[1].replace(/,/g, "");
    const unit = scaledMatch[2].startsWith("m") ? "m" : scaledMatch[2].startsWith("b") ? "b" : scaledMatch[2];
    const hasCurr = /[$£€]/.test(lower);
    // Treat "$1.1 million" and "1.1 million" as the same signature, while keeping "$1,700,000" separate from "$1.7m"
    return `${hasCurr && unit !== "m" ? "curr:" : "scaled:"}${num}${unit}`;
  }
  const currMatch = lower.match(/[$£€]\s*(\d[\d,]*(?:\.\d+)?)/);
  if (currMatch) {
    return `curr:${currMatch[1].replace(/,/g, "")}`;
  }
  const pctMatch = lower.match(/(\d+(?:\.\d+)?)%/);
  if (pctMatch) {
    return `pct:${pctMatch[1]}%`;
  }
  const unitNumMatch = lower.match(/\b(\d[\d,]*(?:\.\d+)?)\s+(?:[a-z-]+\s+){0,2}(?:units|bioreactors|technicians|engineers|bio-engineers|vans|cafes|shops|workers|employees|staff)\b/);
  if (unitNumMatch) {
    return `unitnum:${unitNumMatch[1].replace(/,/g, "")}`;
  }
  return null;
}

/**
 * Resolves the single authoritative caseKeywords / contextPhrases list shared between
 * the AO2 grading scanner and the live AOHighlightViewer.
 */
export function getActiveCaseContextKeywords(
  activeSet?: ActiveCaseContextSet | string[]
): string[] {
  const normalized: ActiveCaseContextSet = Array.isArray(activeSet)
    ? { validAppWords: activeSet }
    : activeSet || {};

  if (normalized.ao2Max === 0) {
    return [];
  }

  const curated = (normalized.validAppWords || []).map((w) => w.trim()).filter(Boolean);
  const extracted = extractCaseContextFacts(normalized.caseContext);

  const result: string[] = [];
  const seenLower = new Set<string>();
  const seenSignatures = new Set<string>();

  for (const kw of curated) {
    const key = kw.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      result.push(kw);
      const sig = getMetricDedupeSignature(kw);
      if (sig) seenSignatures.add(sig);
    }
  }

  for (const fact of extracted) {
    const key = fact.toLowerCase();
    if (seenLower.has(key)) continue;
    const sig = getMetricDedupeSignature(fact);
    if (sig && seenSignatures.has(sig)) continue;
    seenLower.add(key);
    if (sig) seenSignatures.add(sig);
    result.push(fact);
  }

  return result;
}

/**
 * Builds a regex pattern for matching a case keyword/number cleanly inside student text,
 * handling currency signs, commas, percentages, ratios, scaled units ("million"/"m"), and singular/plural stems.
 */
function buildCaseTokenPattern(token: string, allowOptionalLeadingCurrency = false): string {
  const trimmed = token.trim();
  const currPrefix = allowOptionalLeadingCurrency ? "(?:[$£€]\\s*)?" : "";

  // Scaled currency/number (e.g. "$1.1 million", "1.1 million", "$0.5m", "$1.7m")
  const scaledMatch = trimmed.match(/^([$£€])?\s*(\d[\d,]*(?:\.\d+)?)\s*(million|billion|bn|m|k)$/i);
  if (scaledMatch) {
    const hasCurr = Boolean(scaledMatch[1]) || allowOptionalLeadingCurrency;
    const numPat = escapeRegExp(scaledMatch[2]).replace(/,/g, ",?");
    const unitRaw = scaledMatch[3].toLowerCase();
    const unitPat =
      unitRaw === "million" || unitRaw === "m"
        ? "(?:million|m)"
        : unitRaw === "billion" || unitRaw === "bn"
        ? "(?:billion|bn)"
        : escapeRegExp(unitRaw);
    return `${hasCurr ? "(?:[$£€]\\s*)?" : ""}${numPat}\\s*${unitPat}`;
  }

  // Currency number (e.g. "$500,000", "$1,700,000", "$600.00")
  const currMatch = trimmed.match(/^[$£€]\s*(\d[\d,]*(?:\.\d+)?)$/);
  if (currMatch) {
    const rawDigits = currMatch[1];
    const noTrailingZeros = rawDigits.replace(/\.00$/, "");
    const numPat =
      noTrailingZeros !== rawDigits
        ? `${escapeRegExp(noTrailingZeros).replace(/,/g, ",?")}(?:\\.00)?`
        : escapeRegExp(rawDigits).replace(/,/g, ",?");
    return `(?:[$£€]\\s*)?${numPat}`;
  }

  // Percentage (e.g. "4%", "3.5%")
  const pctMatch = trimmed.match(/^(\d+(?:\.\d+)?)%$/);
  if (pctMatch) {
    return `${escapeRegExp(pctMatch[1])}\\s*%`;
  }

  // Ratio (e.g. "3.17:1")
  const ratioMatch = trimmed.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  if (ratioMatch) {
    return `${escapeRegExp(ratioMatch[1])}\\s*:\\s*${escapeRegExp(ratioMatch[2])}`;
  }

  // Plain comma-formatted number (e.g. "500,000")
  if (/^\d[\d,]*(?:\.\d+)?$/.test(trimmed)) {
    return `${currPrefix}${escapeRegExp(trimmed).replace(/,/g, ",?")}`;
  }

  // Single alphabetic word >= 4 chars: allow singular/plural inflections safely
  if (/^[A-Za-z-]+$/.test(trimmed) && trimmed.length >= 4) {
    const lower = trimmed.toLowerCase();
    if (lower.endsWith("ies") && trimmed.length >= 5) {
      const base = escapeRegExp(trimmed.slice(0, -3));
      return `${base}(?:y|ies)`;
    }
    if (lower.endsWith("y") && !/[aeiou]y$/i.test(lower) && trimmed.length >= 5) {
      const base = escapeRegExp(trimmed.slice(0, -1));
      return `${base}(?:y|ies)`;
    }
    if (lower.endsWith("s") && !lower.endsWith("ss") && trimmed.length >= 4) {
      return `${escapeRegExp(trimmed.slice(0, -1))}s?`;
    }
    return `${escapeRegExp(trimmed)}(?:s|es)?`;
  }

  return escapeRegExp(trimmed);
}

function buildCasePhraseRegex(phrase: string): RegExp | null {
  const parts = phrase.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return null;

  // Preserve leading currency optionality for phrases like "1.1 million"
  if (parts.length === 2 && /^\d[\d,.]*$/.test(parts[0]) && /^(?:million|billion)$/i.test(parts[1])) {
    const pat = buildCaseTokenPattern(phrase, true);
    return new RegExp(`${LEFT_BOUND}${pat}${RIGHT_BOUND}`, "gi");
  }

  const tokenPatterns = parts.map((part, idx) => {
    // Allow optional currency before leading numbers in compound phrases if first token is numeric
    const allowCurr = idx === 0 && /^\d/.test(part);
    return buildCaseTokenPattern(part, allowCurr);
  });

  return new RegExp(`${LEFT_BOUND}${tokenPatterns.join("\\s+")}${RIGHT_BOUND}`, "gi");
}

function extractNumericCoresFromPhrase(phrase: string): string[] {
  const cores: string[] = [];
  const matches =
    phrase.match(
      /[$£€]\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:million|billion|bn|m|k))?|\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?:\d+(?:\.\d+)?\b|\b\d[\d,]*(?:\.\d+)?\s*(?:million|billion)\b/gi
    ) || [];
  for (const m of matches) {
    const clean = m.trim();
    if (clean) cores.push(clean);
  }
  return cores;
}

/**
 * Shared AO2 Case Context Detector used identically by both the grading scanner
 * and the live AOHighlightViewer across Paper 1 and Paper 2.
 */
export function detectCaseContext(
  text: string,
  activeSet?: ActiveCaseContextSet | string[]
): CaseContextDetectionResult {
  const activeKeywords = getActiveCaseContextKeywords(activeSet);
  if (activeKeywords.length === 0) {
    return { passed: true, foundWords: [], spans: [], activeKeywords: [] };
  }
  if (!text || !text.trim()) {
    return { passed: false, foundWords: [], spans: [], activeKeywords };
  }

  const candidateSpans: CaseContextMatch[] = [];

  for (const kw of activeKeywords) {
    const fullRegex = buildCasePhraseRegex(kw);
    let matchedFull = false;

    if (fullRegex) {
      let m: RegExpExecArray | null;
      fullRegex.lastIndex = 0;
      while ((m = fullRegex.exec(text)) !== null) {
        if (m[0].length === 0) {
          fullRegex.lastIndex++;
          continue;
        }
        matchedFull = true;
        candidateSpans.push({
          keyword: kw,
          matchedText: m[0],
          start: m.index,
          end: m.index + m[0].length,
          isFallbackMatch: false,
        });
      }
    }

    if (matchedFull) continue;

    // Fallback 1: Numeric / metric cores inside compound valid_app_words (e.g. "$1,700,000" from "$1,700,000 expansion", "4%" from "4% defect rate")
    const cores = extractNumericCoresFromPhrase(kw);
    let matchedCore = false;
    for (const core of cores) {
      const coreRegex = buildCasePhraseRegex(core);
      if (!coreRegex) continue;
      let m: RegExpExecArray | null;
      coreRegex.lastIndex = 0;
      while ((m = coreRegex.exec(text)) !== null) {
        if (m[0].length === 0) {
          coreRegex.lastIndex++;
          continue;
        }
        matchedCore = true;
        candidateSpans.push({
          keyword: kw,
          matchedText: m[0],
          start: m.index,
          end: m.index + m[0].length,
          isFallbackMatch: true,
        });
      }
    }

    if (matchedCore) continue;

    // Fallback 2: Multi-word phrase where all significant tokens (>= 4 chars, non-generic) appear in text
    const rawTokens = kw.trim().split(/\s+/);
    if (rawTokens.length >= 2) {
      const sigTokens = rawTokens
        .map((t) => t.replace(/^[^A-Za-z0-9$£€]+|[^A-Za-z0-9%]+$/g, ""))
        .filter((t) => {
          if (!t) return false;
          if (/\d/.test(t)) return true;
          return t.length >= 4 && !GENERIC_FILLER_WORDS.has(t.toLowerCase());
        });

      if (sigTokens.length >= 2) {
        const tokenSpans: CaseContextMatch[] = [];
        let allPresent = true;
        for (const tok of sigTokens) {
          const tokRegex = buildCasePhraseRegex(tok);
          if (!tokRegex) {
            allPresent = false;
            break;
          }
          let m: RegExpExecArray | null;
          let tokFound = false;
          tokRegex.lastIndex = 0;
          while ((m = tokRegex.exec(text)) !== null) {
            if (m[0].length === 0) {
              tokRegex.lastIndex++;
              continue;
            }
            tokFound = true;
            tokenSpans.push({
              keyword: kw,
              matchedText: m[0],
              start: m.index,
              end: m.index + m[0].length,
              isFallbackMatch: true,
            });
          }
          if (!tokFound) {
            allPresent = false;
            break;
          }
        }
        if (allPresent) {
          candidateSpans.push(...tokenSpans);
        }
      }
    }
  }

  // Resolve overlapping spans: prefer exact (non-fallback) longer matches first, then earliest position
  candidateSpans.sort((a, b) => {
    const aFallback = a.isFallbackMatch ? 1 : 0;
    const bFallback = b.isFallbackMatch ? 1 : 0;
    if (aFallback !== bFallback) return aFallback - bFallback;
    const lenDiff = (b.end - b.start) - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const acceptedSpans: CaseContextMatch[] = [];
  for (const s of candidateSpans) {
    const overlaps = acceptedSpans.some((a) => s.start < a.end && s.end > a.start);
    if (!overlaps) {
      acceptedSpans.push(s);
    }
  }

  // Sort final spans left-to-right for inline rendering
  acceptedSpans.sort((a, b) => a.start - b.start);

  // Build unique foundWords list synchronized 1:1 with winning spans
  const foundWords: string[] = [];
  const seenFoundKeys = new Set<string>();
  const seenSpanTexts = new Set<string>();

  for (const s of acceptedSpans) {
    const kwKey = s.keyword.toLowerCase();
    const textKey = s.matchedText.trim().toLowerCase();
    if (seenFoundKeys.has(kwKey) || seenSpanTexts.has(textKey)) continue;
    seenFoundKeys.add(kwKey);
    seenSpanTexts.add(textKey);
    foundWords.push(s.isFallbackMatch && s.matchedText.trim().length >= 2 ? s.matchedText.trim() : s.keyword);
  }

  return {
    passed: foundWords.length > 0,
    foundWords,
    spans: acceptedSpans,
    activeKeywords,
  };
}

/**
 * Website Code Rule 1: Application Keyword Scan
 * Evaluates active case keywords + context facts against the candidate answer via detectCaseContext.
 */
export function scanApplicationKeywords(
  answer: string,
  validAppWords?: string[],
  caseContext?: string,
  ao2Max?: number
): { passed: boolean; foundWords: string[] } {
  const detection = detectCaseContext(answer, { validAppWords, caseContext, ao2Max });
  return {
    passed: detection.passed,
    foundWords: detection.foundWords,
  };
}

// Decisive conclusion / judgment / recommendation phrasing (AO4 core)
const EVAL_JUDGMENT_TERMS = [
  "overall",
  "in conclusion",
  "to conclude",
  "to sum up",
  "in summary",
  "on balance",
  "recommend",
  "recommendation",
  "the deciding factor",
  "deciding factor",
  "outweigh",
  "outweighs",
  "greater than",
  "advantages are greater",
  "disadvantages are greater",
  "benefits outweigh",
  "costs outweigh",
  "better option",
  "best option",
  "more suitable",
  "preferable",
  "ultimately",
  "beneficial overall",
  "worthwhile",
  "worth it",
  "i conclude",
  "i believe",
  "i think",
  "should choose",
  "should use",
  "is superior",
  "crucial factor",
  "vital factor",
  "most significant",
  "more important than",
  "justified",
  "judgement",
  "judgment",
];

// Counter-argument / qualification / contingency terms (AO4 balance)
const EVAL_QUALIFIER_TERMS = [
  "however",
  "on the other hand",
  "depends on",
  "depends upon",
  "in the short term",
  "in the long term",
  "in the short run",
  "in the long run",
  "although",
  "whereas",
  "despite",
  "nevertheless",
  "nonetheless",
  "trade-off",
  "tradeoff",
  "opportunity cost",
  "conversely",
  "alternatively",
  "even though",
];

/**
 * Website Code Rule 2: Evaluation Judgment Word Scan
 * Distinguishes decisive judgment/recommendation phrases from counter-balance qualifiers.
 */
export function scanEvaluationKeywords(answer: string): {
  passed: boolean;
  foundWords: string[];
  judgmentCount: number;
  qualifierCount: number;
} {
  const lower = answer.toLowerCase();
  const foundWords: string[] = [];
  let judgmentCount = 0;
  let qualifierCount = 0;

  for (const term of EVAL_JUDGMENT_TERMS) {
    if (lower.includes(term)) {
      foundWords.push(term);
      judgmentCount++;
    }
  }
  for (const term of EVAL_QUALIFIER_TERMS) {
    if (lower.includes(term)) {
      foundWords.push(term);
      qualifierCount++;
    }
  }

  return {
    passed: judgmentCount > 0 || qualifierCount > 0,
    foundWords,
    judgmentCount,
    qualifierCount,
  };
}

// Explicit multi-step analytical chain markers (Cambridge AO3)
const STRONG_CAUSAL_CHAINS = [
  "this leads to",
  "which leads to",
  "as a result",
  "consequently",
  "because of this",
  "therefore",
  "which means that",
  "which means",
  "meaning that",
  "enabling the business to",
  "enabling them to",
  "enables the business to",
  "this causes",
  "which causes",
  "results in",
  "resulting in",
  "in turn",
  "which reduces",
  "which increases",
  "which lowers",
  "which raises",
  "which improves",
  "which attracts",
  "which avoids",
  "which prevents",
  "which protects",
  "which maintains",
  "which preserves",
  "which ensures",
  "which allows",
  "which enables",
  "leading to",
  "so that",
  "thereby",
  "due to this",
  "allowing the business",
  "allows the business",
  "which impacts",
  "impact on profit",
  "affects cash flow",
  "improves cash flow",
  "reduces financial risk",
  "lowers unit costs",
  "higher profit margin",
  "competitive advantage",
  "loss of customers",
  "loss of reputation",
  "loss of brand image",
  "delays operations",
];

// Basic single-step reason markers (not full AO3 chain on their own)
const BASIC_REASON_MARKERS = [
  "because",
  "due to",
  "since",
  "in order to",
  "so it can",
  "so they can",
];

function scanCausalAnalysis(text: string): {
  strongChains: number;
  basicReasons: number;
  matchedChains: string[];
} {
  const lower = text.toLowerCase();
  const matchedChains: string[] = [];
  let strongChains = 0;
  let basicReasons = 0;

  for (const conn of STRONG_CAUSAL_CHAINS) {
    if (lower.includes(conn)) {
      strongChains++;
      matchedChains.push(conn);
    }
  }
  for (const marker of BASIC_REASON_MARKERS) {
    const regex = new RegExp(`\\b${marker.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (regex.test(lower)) {
      basicReasons++;
    }
  }

  return { strongChains, basicReasons, matchedChains };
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
 * Tests whether candidate text substantially reproduces the full official model answer.
 * Strictly requires >= 85% coverage of the FULL model answer (never triggers on short substrings).
 */
export function checkIsExactOrSubstantialModelAnswer(
  candidateText: string,
  modelAnswer?: string
): boolean {
  if (!modelAnswer) return false;

  const candidateClean = stripAoAnnotations(candidateText).toLowerCase();
  const modelClean = stripAoAnnotations(modelAnswer).toLowerCase();

  if (candidateClean.length < 15) return false;

  // 1. Exact full match
  if (candidateClean === modelClean) return true;

  // 2. Candidate contains the entire model answer
  if (modelClean.length >= 25 && candidateClean.includes(modelClean)) return true;

  // 3. Model contains candidate ONLY if candidate covers >= 85% of the full model answer
  if (
    candidateClean.length >= Math.max(40, Math.floor(modelClean.length * 0.85)) &&
    modelClean.includes(candidateClean)
  ) {
    return true;
  }

  // 4. Normalized alphanumeric equality
  const candAlpha = candidateClean.replace(/[^a-z0-9]/g, "");
  const modAlpha = modelClean.replace(/[^a-z0-9]/g, "");
  if (candAlpha.length >= 25 && candAlpha === modAlpha) return true;

  // 5. Substantial full-answer overlap (>= 85% of model words AND comparable length)
  const modWords = modelClean
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ""))
    .filter((w) => w.length >= 3 && !GENERIC_FILLER_WORDS.has(w));

  const candWordsList = candidateClean
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ""))
    .filter((w) => w.length >= 3 && !GENERIC_FILLER_WORDS.has(w));

  if (modWords.length >= 5 && candWordsList.length >= Math.floor(modWords.length * 0.7)) {
    const candWordSet = new Set(candWordsList);
    const matched = modWords.filter((w) => candWordSet.has(w)).length;
    if (matched / modWords.length >= 0.85) {
      return true;
    }
  }

  return false;
}

/**
 * Checks how closely the student's answer matches specific syllabus knowledge points
 * from the Cambridge 0264 mark scheme and domain concepts in the model answer.
 */
export function checkKnowledgePointMatches(
  studentAnswer: string,
  knowledgePoints?: string[],
  modelAnswer?: string
): {
  matchedCount: number;
  totalPoints: number;
  domainOverlapCount: number;
  domainOverlapRatio: number;
  isFullMatch: boolean;
  feedback: string;
} {
  const normText = normalizeForMatching(studentAnswer);
  const studentWordSet = new Set(
    normText
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9]/g, ""))
      .filter((w) => w.length >= 3)
  );
  let matchedCount = 0;

  // Helper to check if a word or its singular/plural root is in student's answer
  const hasConceptWord = (w: string): boolean => {
    const clean = w.replace(/[^a-z0-9]/g, "");
    if (!clean || clean.length < 3) return false;
    if (studentWordSet.has(clean)) return true;
    if (clean.length >= 5) {
      const stem = clean.endsWith("s") ? clean.slice(0, -1) : clean;
      if (normText.includes(stem)) return true;
    }
    return false;
  };

  const validKps = (knowledgePoints || []).filter((kp) => kp && kp.trim().length > 0);
  if (validKps.length > 0) {
    for (const kp of validKps) {
      // Mark scheme points often look like "industrialization/technology growth" or "land, labor, capital, enterprise"
      const branches = kp
        .toLowerCase()
        .split(/[\/;]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 3);

      const isMatched = branches.some((branch) => {
        const words = branch
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .map((w) => w.trim())
          .filter((w) => w.length >= 3 && !GENERIC_FILLER_WORDS.has(w));

        if (words.length === 0) {
          // Fallback to literal words if all were common
          const rawWords = branch.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3);
          return rawWords.length > 0 && rawWords.every(hasConceptWord);
        }

        const hits = words.filter(hasConceptWord).length;
        // Require majority (>= 60%) of domain concept words in the branch (or all if <= 2 words)
        const required = words.length <= 2 ? words.length : Math.ceil(words.length * 0.6);
        return hits >= required;
      });

      if (isMatched) {
        matchedCount++;
      }
    }
  }

  // Domain-specific vocabulary overlap against model answer (excluding generic words)
  let domainOverlapCount = 0;
  let domainOverlapRatio = 0;
  if (modelAnswer) {
    const modelClean = stripAoAnnotations(modelAnswer).toLowerCase();
    const modelDomainWords = Array.from(
      new Set(
        modelClean
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 4 && !GENERIC_FILLER_WORDS.has(w))
      )
    );

    if (modelDomainWords.length > 0) {
      domainOverlapCount = modelDomainWords.filter(hasConceptWord).length;
      domainOverlapRatio = domainOverlapCount / modelDomainWords.length;
    }
  }

  let isFullMatch = false;
  if (validKps.length >= 2) {
    isFullMatch = matchedCount >= 2;
  } else if (validKps.length === 1) {
    isFullMatch = matchedCount >= 1 && (domainOverlapCount >= 3 || domainOverlapRatio >= 0.35);
  } else {
    isFullMatch = domainOverlapCount >= 5 && domainOverlapRatio >= 0.4;
  }

  return {
    matchedCount,
    totalPoints: validKps.length,
    domainOverlapCount,
    domainOverlapRatio,
    isFullMatch,
    feedback: isFullMatch
      ? "Directly matches Cambridge 0264 mark scheme knowledge points."
      : matchedCount > 0 || domainOverlapCount >= 2
      ? "Partial knowledge alignment with mark scheme."
      : "Limited syllabus knowledge aligned to this question's mark scheme.",
  };
}

/**
 * Checks calculation questions by extracting target calculated values from modelAnswer
 * (excluding numbers that were already given verbatim in the question/case stem).
 */
function checkCalculationAccuracy(
  studentAnswer: string,
  questionPrompt: string,
  caseContext: string,
  modelAnswer?: string,
  markSchemeText?: string
): { isCalculation: boolean; matchedOutputs: number; expectedOutputs: number; hasWorking: boolean } {
  const isCalc = /\bcalculate\b/i.test(questionPrompt) || Boolean(markSchemeText && /working_marks/i.test(markSchemeText));
  if (!isCalc) {
    return { isCalculation: false, matchedOutputs: 0, expectedOutputs: 0, hasWorking: false };
  }

  const givenNumbers = new Set(
    ((questionPrompt + " " + caseContext).match(/-?\d[\d,]*(?:\.\d+)?/g) || []).map((n) =>
      n.replace(/,/g, "")
    )
  );
  const sourceText = `${modelAnswer || ""} ${markSchemeText || ""}`;
  const modelNumbers = Array.from(
    new Set(
      (sourceText.match(/-?\d[\d,]*(?:\.\d+)?/g) || [])
        .map((n) => n.replace(/,/g, ""))
        .filter((n) => !givenNumbers.has(n) && n !== "1" && n !== "2" && n !== "4" && n !== "8")
    )
  );

  const studentNumbers = new Set(
    (studentAnswer.match(/-?\d[\d,]*(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, ""))
  );

  let matchedOutputs = 0;
  for (const target of modelNumbers) {
    if (studentNumbers.has(target) || studentAnswer.replace(/,/g, "").includes(target)) {
      matchedOutputs++;
    }
  }

  const hasWorking = /[=\/×÷*]|\bdivide\b|\bdivided\b|\bminus\b|\bplus\b|\bformula\b/i.test(studentAnswer);
  return {
    isCalculation: true,
    matchedOutputs,
    expectedOutputs: modelNumbers.length,
    hasWorking,
  };
}

const BUSINESS_SYLLABUS_TERMS = [
  "profit", "revenue", "turnover", "liquidity", "cash flow", "overdraft", "working capital",
  "economies of scale", "diseconomies of scale", "branding", "brand", "quality", "lean",
  "productivity", "efficiency", "division of labor", "division of labour", "specialization",
  "motivation", "training", "recruitment", "turnover", "stakeholder", "added value",
  "fixed cost", "variable cost", "break-even", "breakeven", "margin", "contribution",
  "partnership", "sole trader", "limited liability", "private limited", "public limited",
  "plc", "ltd", "shareholder", "dividend", "equity", "retained profit",
  "exchange rate", "inflation", "interest rate", "tax", "tariff", "quota", "recession",
  "ethics", "ethical", "sustainable", "sustainability", "environment", "export", "import",
  "factors of production", "land", "labor", "labour", "capital", "enterprise",
  "primary sector", "secondary sector", "tertiary sector", "industrialization",
  "joint venture", "franchise", "franchisor", "franchisee", "market research",
  "focus group", "segmentation", "elasticity", "penetration pricing", "skimming",
  "dynamic pricing", "competitive pricing", "promotion", "distribution", "e-commerce",
  "job enrichment", "job rotation", "delegation", "autocratic", "democratic", "laissez-faire",
  "batch production", "flow production", "job production", "automation", "kaizen",
  "current ratio", "acid test", "gross profit", "net profit", "inventory", "receivables",
];

function countSyllabusTerms(lowerText: string): number {
  let count = 0;
  for (const term of BUSINESS_SYLLABUS_TERMS) {
    if (lowerText.includes(term)) count++;
  }
  return count;
}

/**
 * Strict Cambridge 0264/0450 Paper 1 & Short-Response Evaluation Engine
 * Combines Qwen 3.5 0.8B interpretation with strict 0264 mark-scheme evidence verification
 * so brief, one-sided, generic, off-topic, or unapplied answers never receive inflated full marks.
 */
export async function evaluateStudentEssay(
  input: EvaluatorInput
): Promise<EvaluationResult> {
  const { marks, rubric, studentAnswer, webllmEngine, deterministicRules, modelAnswer } = input;
  const answer = studentAnswer.trim();
  const lowerAnswer = answer.toLowerCase();
  const wordCount = answer ? answer.split(/\s+/).length : 0;

  // Reject blank or placeholder text immediately
  if (wordCount < 5 || lowerAnswer === "no candidate answer provided.") {
    const emptyRule: RuleEnforcementResult = {
      appWordsRequired: input.validAppWords || [],
      appWordsFound: [],
      appWordsPassed: false,
      ao2CappedToZero: rubric.ao2Max > 0,
      evalWordRequired: rubric.ao4Max > 0,
      evalWordsFound: [],
      evalWordPassed: false,
      ao4CappedToZero: rubric.ao4Max > 0,
      ruleNotes: ["Response below minimum examinable length (under 5 words)."],
    };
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
      improvements: ["Provide a complete answer using relevant Cambridge 0264 business terminology and case facts."],
      examinerNotes: `[Cambridge 0264 Strict Examiner] Awarded 0/${marks} marks. Response below minimum examinable length.`,
      modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
      isAiEvaluated: false,
      evaluatedAt: new Date().toISOString(),
      ruleEnforcement: emptyRule,
    };
  }

  // Resolve effective application keywords via shared detectCaseContext helper (curated validAppWords + caseContext facts)
  const ao2ContextSet: ActiveCaseContextSet = {
    validAppWords: input.validAppWords,
    caseContext: input.caseContext,
    ao2Max: rubric.ao2Max,
  };
  const appDetection = detectCaseContext(answer, ao2ContextSet);
  const effectiveAppWords = appDetection.activeKeywords;

  // 0. Check for genuine >=85% full reproduction of the official Cambridge model answer
  const isModelMatch = checkIsExactOrSubstantialModelAnswer(answer, modelAnswer);
  if (isModelMatch && marks > 0) {
    const fullRuleEnforcement: RuleEnforcementResult = {
      appWordsRequired: effectiveAppWords || [],
      appWordsFound: effectiveAppWords || [],
      appWordsPassed: true,
      ao2CappedToZero: false,
      evalWordRequired: Boolean(deterministicRules?.if_no_eval_word && rubric.ao4Max > 0),
      evalWordsFound: ["overall", "on balance"],
      evalWordPassed: true,
      ao4CappedToZero: false,
      ruleNotes: [
        "Full exemplar alignment verified against official Cambridge mark scheme model answer.",
        "Full marks awarded across all Assessment Objectives.",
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
      examinerNotes: `[Cambridge 0264 Examiner] Awarded ${marks}/${marks} marks (100%). Exemplar Cambridge Model Answer standard.`,
      modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
      isAiEvaluated: false,
      evaluatedAt: new Date().toISOString(),
      ruleEnforcement: fullRuleEnforcement,
    };
  }

  // 1. Strict Deterministic Cambridge Scans
  const knowledgePoints =
    input.indicativeKnowledgePoints && input.indicativeKnowledgePoints.length > 0
      ? input.indicativeKnowledgePoints
      : rubric.indicativeContent;
  const knowledgeEval = checkKnowledgePointMatches(answer, knowledgePoints, modelAnswer);
  const syllabusTermCount = countSyllabusTerms(lowerAnswer);
  const calcCheck = checkCalculationAccuracy(answer, input.questionPrompt, input.caseContext, modelAnswer);

  const appScan = { passed: appDetection.passed, foundWords: appDetection.foundWords };
  const requiresApp = effectiveAppWords.length > 0 && rubric.ao2Max > 0;
  const ao2CappedToZero = requiresApp && !appScan.passed;

  const requiresEval = Boolean(rubric.ao4Max > 0);
  const evalScan = requiresEval
    ? scanEvaluationKeywords(answer)
    : { passed: true, foundWords: [], judgmentCount: 0, qualifierCount: 0 };
  const strictEvalRule = Boolean(deterministicRules?.if_no_eval_word && rubric.ao4Max > 0);
  const ao4CappedToZero = (strictEvalRule || requiresEval) && !evalScan.passed;

  const causalScan = scanCausalAnalysis(answer);

  const ruleNotes: string[] = [];
  if (requiresApp) {
    if (ao2CappedToZero) {
      ruleNotes.push(
        `[Application Rule] Capped to 0: None of the required context keywords (${effectiveAppWords.slice(0, 5).join(", ")}) were detected in your response.`
      );
    } else {
      ruleNotes.push(
        `[Application Rule] Matched ${appScan.foundWords.length} case keyword(s) [${appScan.foundWords.slice(0, 4).join(", ")}]${
          appScan.foundWords.length < 2 && rubric.ao2Max >= 2 ? " (need 2+ distinct case references for full AO2)" : ""
        }.`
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
        `[Evaluation Rule] Evaluative phrasing detected [${evalScan.foundWords.slice(0, 3).join(", ")}]. AO4 marks depend on balance and contextual justification.`
      );
    }
  }

  const ruleEnforcement: RuleEnforcementResult = {
    appWordsRequired: effectiveAppWords || [],
    appWordsFound: appScan.foundWords,
    appWordsPassed: appScan.passed,
    ao2CappedToZero,
    evalWordRequired: requiresEval,
    evalWordsFound: evalScan.foundWords,
    evalWordPassed: evalScan.passed,
    ao4CappedToZero,
    ruleNotes,
  };

  // Compute strict Cambridge 0264 deterministic evidence ceilings for each AO
  const computeStrictCeilings = (llmScores?: {
    AO1?: number;
    AO2?: number;
    AO3?: number;
    AO4?: number;
  }) => {
    // Relevance signal: did candidate actually address the question's mark scheme or domain?
    const hasMarkSchemeHit = knowledgeEval.matchedCount >= 1 || knowledgeEval.domainOverlapCount >= 2;
    const hasWeakRelevance = syllabusTermCount >= 1 || knowledgeEval.domainOverlapCount >= 1;
    const promptLower = input.questionPrompt.toLowerCase();
    const nonPromptAppWords = appScan.foundWords.filter(
      (w) => /\d/.test(w) || !promptLower.includes(w.toLowerCase())
    );

    // --- AO1 (Knowledge, max usually 2) ---
    let ao1Ceiling = 0;
    let ao1Floor = 0;
    if (rubric.ao1Max > 0) {
      if (calcCheck.isCalculation) {
        if (calcCheck.expectedOutputs > 0) {
          ao1Ceiling =
            calcCheck.matchedOutputs >= calcCheck.expectedOutputs
              ? rubric.ao1Max
              : calcCheck.matchedOutputs >= 1 || calcCheck.hasWorking
              ? Math.max(1, Math.min(rubric.ao1Max, Math.round(rubric.ao1Max * 0.5)))
              : 0;
          ao1Floor = ao1Ceiling;
        } else {
          ao1Ceiling = calcCheck.hasWorking ? Math.max(1, Math.round(rubric.ao1Max * 0.5)) : 0;
          ao1Floor = ao1Ceiling;
        }
      } else if (marks <= 2) {
        // 2-mark Define/State: 2/2 ONLY if full definition/both concepts matched; 1/2 for partial concept
        if (
          (knowledgeEval.isFullMatch && wordCount >= 7) ||
          (knowledgeEval.matchedCount >= 1 && knowledgeEval.domainOverlapCount >= 2 && wordCount >= 8) ||
          (knowledgeEval.domainOverlapCount >= 2 && syllabusTermCount >= 2 && wordCount >= 10)
        ) {
          ao1Ceiling = rubric.ao1Max;
          ao1Floor = knowledgeEval.isFullMatch ? rubric.ao1Max : 1;
        } else if (
          hasMarkSchemeHit ||
          (knowledgeEval.domainOverlapCount >= 1 && wordCount >= 5) ||
          (syllabusTermCount >= 1 && wordCount >= 5) ||
          (llmScores?.AO1 !== undefined && llmScores.AO1 >= 1 && wordCount >= 5)
        ) {
          ao1Ceiling = Math.min(rubric.ao1Max, Math.max(1, Math.round(rubric.ao1Max * 0.5)));
          ao1Floor = 1;
        } else {
          ao1Ceiling = 0;
        }
      } else {
        // 4m / 6m / 8m+: 1 mark per distinct syllabus point (need 2+ points OR broad domain alignment)
        const minWordsFullAo1 = marks >= 8 ? 32 : marks >= 6 ? 26 : 16;
        if (
          knowledgeEval.matchedCount >= 2 ||
          (knowledgeEval.isFullMatch && wordCount >= minWordsFullAo1) ||
          (knowledgeEval.matchedCount >= 1 &&
            knowledgeEval.domainOverlapCount >= 4 &&
            syllabusTermCount >= 2 &&
            wordCount >= minWordsFullAo1)
        ) {
          ao1Ceiling = rubric.ao1Max;
          ao1Floor =
            knowledgeEval.matchedCount >= 2 ||
            (knowledgeEval.matchedCount >= 1 && knowledgeEval.domainOverlapCount >= 5 && wordCount >= minWordsFullAo1)
              ? rubric.ao1Max
              : 1;
        } else if (
          (hasMarkSchemeHit && wordCount >= 8) ||
          (syllabusTermCount >= 2 && wordCount >= 10) ||
          (knowledgeEval.domainOverlapCount >= 1 && syllabusTermCount >= 1 && wordCount >= 10) ||
          (llmScores?.AO1 !== undefined && llmScores.AO1 >= 1 && hasWeakRelevance && wordCount >= 8)
        ) {
          ao1Ceiling = Math.min(rubric.ao1Max, Math.max(1, Math.round(rubric.ao1Max * 0.5)));
          ao1Floor = hasMarkSchemeHit || syllabusTermCount >= 2 ? 1 : 0;
        } else {
          ao1Ceiling = 0;
        }
      }
    }

    // If off-topic (AO1 === 0 and calculation not matched), cap higher-order AOs strictly
    const onTopic = ao1Ceiling > 0 || (llmScores?.AO1 !== undefined && llmScores.AO1 >= 1 && hasWeakRelevance);

    // --- AO2 (Application, max usually 2) ---
    let ao2Ceiling = 0;
    let ao2Floor = 0;
    if (rubric.ao2Max > 0 && onTopic) {
      if (ao2CappedToZero || (requiresApp && !appScan.passed)) {
        ao2Ceiling = 0;
      } else if (requiresApp) {
        const minWordsFullAo2 = marks >= 8 ? 38 : marks >= 6 ? 30 : 20;
        // Full 2/2 AO2 requires >= 2 distinct non-prompt case facts (or 3+ total matches including >= 2 non-prompt)
        if (
          nonPromptAppWords.length >= 2 &&
          wordCount >= minWordsFullAo2
        ) {
          ao2Ceiling = rubric.ao2Max;
          ao2Floor = nonPromptAppWords.length >= 2 ? rubric.ao2Max : 1;
        } else if (appScan.foundWords.length >= 1 && wordCount >= 10) {
          ao2Ceiling = Math.min(rubric.ao2Max, Math.max(1, rubric.ao2Max - 1));
          ao2Floor = 1;
        }
      } else if (llmScores?.AO2 !== undefined) {
        ao2Ceiling = wordCount >= 25 ? Math.min(rubric.ao2Max, llmScores.AO2) : Math.min(1, llmScores.AO2);
      }
    }

    // --- AO3 (Analysis, max usually 2) ---
    let ao3Ceiling = 0;
    if (rubric.ao3Max > 0 && onTopic) {
      const minWordsFullAo3 = marks >= 8 ? 48 : 36;
      const totalReasoningSignals = causalScan.strongChains * 2 + causalScan.basicReasons;
      if (
        (causalScan.strongChains >= 2 || (causalScan.strongChains >= 1 && causalScan.basicReasons >= 2)) &&
        wordCount >= minWordsFullAo3 &&
        ao1Ceiling >= 1
      ) {
        ao3Ceiling = rubric.ao3Max;
      } else if (totalReasoningSignals >= 1 && wordCount >= 18) {
        ao3Ceiling = Math.min(rubric.ao3Max, Math.max(1, Math.round(rubric.ao3Max * 0.5)));
      } else {
        ao3Ceiling = 0;
      }
    }

    // --- AO4 (Evaluation, max usually 2 on Paper 1 8m) ---
    let ao4Ceiling = 0;
    if (rubric.ao4Max > 0 && onTopic) {
      if (ao4CappedToZero || !evalScan.passed || wordCount < 32) {
        ao4Ceiling = 0;
      } else {
        const hasJudgment = evalScan.judgmentCount >= 1;
        const hasBalance = evalScan.qualifierCount >= 1 || evalScan.judgmentCount >= 2;
        const hasJustification = causalScan.strongChains + causalScan.basicReasons >= 1;
        const hasContext = !requiresApp || ao2Ceiling >= 1;

        if (wordCount >= 55 && hasJudgment && hasBalance && hasJustification && hasContext && ao1Ceiling >= 1) {
          ao4Ceiling = rubric.ao4Max;
        } else if ((hasJudgment && wordCount >= 32) || (evalScan.qualifierCount >= 1 && hasJustification && wordCount >= 38)) {
          ao4Ceiling = Math.min(rubric.ao4Max, Math.max(1, Math.round(rubric.ao4Max * 0.5)));
        } else {
          // A stray "however" or "although" with no conclusion/judgment and no justification earns 0 AO4
          ao4Ceiling = 0;
        }
      }
    }

    // Combine Qwen's judgment with Cambridge floors & ceilings:
    // never exceed strict ceiling, and never drop below proven deterministic floor
    const reconcile = (
      ceiling: number,
      floor: number,
      llmVal: number | undefined,
      strongEvidence: boolean
    ): number => {
      const safeFloor = Math.min(ceiling, floor);
      if (llmVal === undefined) return ceiling;
      const boundedLlm = Math.min(ceiling, Math.max(safeFloor, llmVal));
      if (boundedLlm < ceiling && !strongEvidence) {
        return boundedLlm;
      }
      return ceiling;
    };

    const finalAo1 = reconcile(
      ao1Ceiling,
      ao1Floor,
      llmScores?.AO1,
      knowledgeEval.matchedCount >= 2 ||
        (knowledgeEval.matchedCount >= 1 && knowledgeEval.domainOverlapCount >= 5 && wordCount >= 32) ||
        (calcCheck.isCalculation && calcCheck.matchedOutputs >= calcCheck.expectedOutputs && calcCheck.expectedOutputs > 0)
    );
    const finalAo2 = reconcile(
      ao2Ceiling,
      ao2Floor,
      llmScores?.AO2,
      nonPromptAppWords.length >= 2 && wordCount >= 35
    );
    const finalAo3 = reconcile(
      ao3Ceiling,
      0,
      llmScores?.AO3,
      causalScan.strongChains >= 2 && wordCount >= 45
    );
    const finalAo4 = reconcile(
      ao4Ceiling,
      0,
      llmScores?.AO4,
      evalScan.judgmentCount >= 1 && evalScan.qualifierCount >= 1 && causalScan.strongChains >= 1 && wordCount >= 60
    );

    return { finalAo1, finalAo2, finalAo3, finalAo4 };
  };

  // 2. AI Interpretation Pass (Qwen 3.5 0.8B via WebLLM if loaded)
  if (webllmEngine) {
    try {
      const markSchemeLines = [
        `Total Marks: ${marks}`,
        `AO1 (Knowledge & Understanding): Max ${rubric.ao1Max} marks. Required points: ${(knowledgePoints || []).join("; ")}`,
        rubric.ao2Max > 0
          ? `AO2 (Application): Max ${rubric.ao2Max} marks. Must cite specific case facts: ${effectiveAppWords?.join(", ") || "Case study details"}`
          : "",
        rubric.ao3Max > 0
          ? `AO3 (Analysis): Max ${rubric.ao3Max} marks. Requires causal chains ('this leads to... as a result...')`
          : "",
        rubric.ao4Max > 0
          ? `AO4 (Evaluation): Max ${rubric.ao4Max} marks. Requires weighing both sides AND a justified recommendation in context.`
          : "",
        modelAnswer ? `Reference Cambridge Model Answer: ${modelAnswer}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const examQuestion = `${input.questionPrompt}${
        input.caseContext ? `\nContext / Case Scenario:\n${input.caseContext}` : ""
      }`;

      const rulePreScan: RulePreScanContext = {
        appWordsRequired: effectiveAppWords || [],
        appWordsFound: appScan.foundWords,
        ao2CappedToZero,
        causalChainsMatched: causalScan.matchedChains,
        strongCausalCount: causalScan.strongChains,
        basicReasonCount: causalScan.basicReasons,
        evalWordsFound: evalScan.foundWords,
        evalJudgmentCount: evalScan.judgmentCount,
        evalQualifierCount: evalScan.qualifierCount,
        ao4CappedToZero,
      };

      const llmResult = await evaluateEssayWebLLM({
        essayText: answer,
        examQuestion,
        markScheme: markSchemeLines,
        maxMarks: marks,
        engine: webllmEngine,
        rulePreScan,
      });

      const { finalAo1, finalAo2, finalAo3, finalAo4 } = computeStrictCeilings(llmResult.ao_scores);
      const totalScore = Math.min(marks, finalAo1 + finalAo2 + finalAo3 + finalAo4);
      const percentage = marks > 0 ? Math.round((totalScore / marks) * 100) : 0;

      const strengths: string[] = [];
      const improvements: string[] = [];

      if (finalAo1 >= rubric.ao1Max && rubric.ao1Max > 0) {
        strengths.push(llmResult.ao_feedback.AO1 || "Accurate Cambridge syllabus knowledge demonstrated.");
      } else if (finalAo1 > 0) {
        strengths.push("Some relevant syllabus knowledge shown.");
      }

      if (finalAo2 >= rubric.ao2Max && rubric.ao2Max > 0) {
        strengths.push(`Strong case application (${appScan.foundWords.slice(0, 3).join(", ")}).`);
      } else if (finalAo2 > 0) {
        strengths.push(`Partial case application (${appScan.foundWords.slice(0, 2).join(", ")}).`);
      }

      if (finalAo3 >= rubric.ao3Max && rubric.ao3Max > 0) {
        strengths.push("Clear multi-step cause-and-effect analytical chains.");
      } else if (finalAo3 > 0) {
        strengths.push("Attempted causal explanation.");
      }

      if (finalAo4 >= rubric.ao4Max && rubric.ao4Max > 0) {
        strengths.push("Balanced evaluation with a justified contextual recommendation.");
      } else if (finalAo4 > 0) {
        strengths.push("Basic evaluative conclusion attempted.");
      }

      if (strengths.length === 0) {
        strengths.push("Attempted a response under exam conditions.");
      }

      if (rubric.ao1Max > 0 && finalAo1 < rubric.ao1Max) {
        improvements.push(
          marks <= 2
            ? "Give a complete, precise textbook definition covering all required syllabus elements."
            : "State two distinct syllabus points accurately aligned to the mark scheme."
        );
      }
      if (rubric.ao2Max > 0 && finalAo2 === 0) {
        improvements.push(
          `Application is 0/${rubric.ao2Max}: integrate specific case details such as ${effectiveAppWords?.slice(0, 4).join(", ") || "named figures/products"}.`
        );
      } else if (rubric.ao2Max > 0 && finalAo2 < rubric.ao2Max) {
        improvements.push(
          `Apply at least two distinct case facts (${effectiveAppWords?.slice(0, 4).join(", ") || "specific figures"}) across your points for full ${rubric.ao2Max}/${rubric.ao2Max} AO2.`
        );
      }
      if (rubric.ao3Max > 0 && finalAo3 < rubric.ao3Max) {
        improvements.push("Develop full two-point analytical chains using 'this leads to... as a result...'.");
      }
      if (rubric.ao4Max > 0 && finalAo4 === 0) {
        improvements.push(
          "AO4 Evaluation is 0: write a reasoned conclusion weighing both sides and justifying your decision with 'overall... because...'."
        );
      } else if (rubric.ao4Max > 0 && finalAo4 < rubric.ao4Max) {
        improvements.push(
          "For full AO4 marks (2/2), weigh both sides ('however'/'although') and justify your recommendation in context ('because...')."
        );
      }

      let ao4FeedbackText = "Not assessed for this mark tier.";
      if (rubric.ao4Max > 0) {
        if (ao4CappedToZero) {
          ao4FeedbackText = `AO4 score: 0/${rubric.ao4Max} (Capped: Missing evaluative judgment term).`;
        } else if (finalAo4 === 0) {
          ao4FeedbackText = `AO4 score: 0/${rubric.ao4Max}. Needs a justified conclusion weighing trade-offs in context.`;
        } else if (finalAo4 < rubric.ao4Max) {
          ao4FeedbackText = `Partial evaluation (${finalAo4}/${rubric.ao4Max}): Judgment phrasing detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; add two-sided weighing + justification in context for full marks.`;
        } else {
          ao4FeedbackText = `Full evaluation marks (${finalAo4}/${rubric.ao4Max}): Balanced trade-off judgment with contextual justification [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
        }
      }

      const activeModelShortLabel =
        webllmEngine?.tier
          ? getActiveQwenConfig(webllmEngine.tier).shortLabel
          : getActiveQwenConfig().shortLabel;
      let examinerNotes = `[${activeModelShortLabel} Strict 0264 Examiner] Awarded ${totalScore}/${marks} marks (${percentage}%).`;
      if (finalAo1 === 0) {
        examinerNotes += " Key syllabus knowledge points from the mark scheme were missing.";
      }
      if (ao2CappedToZero) {
        examinerNotes += " AO2 Application capped at 0 (no case context keywords found).";
      }
      if (rubric.ao4Max > 0 && finalAo4 === 0) {
        examinerNotes += " AO4 Evaluation scored 0 (no justified evaluative conclusion).";
      }
      if (totalScore >= marks * 0.7 && llmResult.examiner_notes) {
        examinerNotes += ` ${llmResult.examiner_notes}`;
      }

      return {
        totalScore,
        maxMarks: marks,
        percentage,
        aoBreakdown: {
          ao1: {
            score: finalAo1,
            max: rubric.ao1Max,
            feedback:
              finalAo1 === 0
                ? `0/${rubric.ao1Max}: Insufficient alignment with 0264 mark scheme knowledge points.`
                : finalAo1 < rubric.ao1Max
                ? `Partial knowledge (${finalAo1}/${rubric.ao1Max}): Develop distinct syllabus points cleanly.`
                : llmResult.ao_feedback.AO1 || "Full mark scheme knowledge points demonstrated.",
          },
          ao2: {
            score: finalAo2,
            max: rubric.ao2Max,
            feedback:
              rubric.ao2Max === 0
                ? "Not assessed for this mark tier."
                : finalAo2 === 0
                ? `0/${rubric.ao2Max}: No required case application keywords detected.`
                : finalAo2 < rubric.ao2Max
                ? `Partial application (${finalAo2}/${rubric.ao2Max}): Only limited context matched [${appScan.foundWords.slice(0, 2).join(", ")}]; apply 2+ case details.`
                : `Strong application (${finalAo2}/${rubric.ao2Max}): Applied case context [${appScan.foundWords.slice(0, 3).join(", ")}].`,
          },
          ao3: {
            score: finalAo3,
            max: rubric.ao3Max,
            feedback:
              rubric.ao3Max === 0
                ? "Not assessed for this mark tier."
                : finalAo3 === 0
                ? `0/${rubric.ao3Max}: Descriptive; lacks cause-and-effect chains ('this leads to...').`
                : finalAo3 < rubric.ao3Max
                ? `Partial analysis (${finalAo3}/${rubric.ao3Max}): Extend causal chains across both points.`
                : llmResult.ao_feedback.AO3 || "Developed multi-step cause-and-effect reasoning.",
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
        modelAnswerSnippet: modelAnswer || rubric.sampleStrongPoint,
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

  // 3. Instant CIE 0264 Senior Examiner (uses exact same strict ceilings)
  const { finalAo1, finalAo2, finalAo3, finalAo4 } = computeStrictCeilings();
  const totalScore = Math.min(marks, finalAo1 + finalAo2 + finalAo3 + finalAo4);
  const percentage = marks > 0 ? Math.round((totalScore / marks) * 100) : 0;

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (finalAo1 >= rubric.ao1Max && rubric.ao1Max > 0) strengths.push("Accurately covered required 0264 mark scheme knowledge points.");
  else if (finalAo1 > 0) strengths.push("Identified relevant syllabus concept(s).");

  if (finalAo2 >= rubric.ao2Max && rubric.ao2Max > 0) strengths.push(`Directly integrated case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`);
  else if (finalAo2 > 0) strengths.push(`Referenced case context (${appScan.foundWords.slice(0, 2).join(", ")}).`);

  if (finalAo3 >= rubric.ao3Max && rubric.ao3Max > 0) strengths.push("Developed clear multi-step cause-and-effect chains.");
  else if (finalAo3 > 0) strengths.push("Included basic causal explanation.");

  if (finalAo4 >= rubric.ao4Max && rubric.ao4Max > 0) strengths.push("Delivered a balanced, justified evaluative conclusion in context.");
  else if (finalAo4 > 0) strengths.push("Attempted an evaluative conclusion.");

  if (strengths.length === 0) strengths.push("Submitted an exam response, though key mark scheme criteria were missed.");

  if (rubric.ao1Max > 0 && finalAo1 < rubric.ao1Max) {
    improvements.push("Address all required syllabus knowledge points precisely matching the 0264 mark scheme.");
  }
  if (rubric.ao2Max > 0 && finalAo2 < rubric.ao2Max) {
    improvements.push(
      finalAo2 === 0
        ? `Rule Cap: Application is 0/${rubric.ao2Max}. Cite case facts such as: ${effectiveAppWords?.slice(0, 4).join(", ") || "named figures/products"}.`
        : `Apply at least 2 distinct case references (${effectiveAppWords?.slice(0, 4).join(", ") || "figures"}) for full AO2.`
    );
  }
  if (rubric.ao3Max > 0 && finalAo3 < rubric.ao3Max) {
    improvements.push("Extend causal analytical chains using 'this leads to... as a result...'.");
  }
  if (rubric.ao4Max > 0 && finalAo4 < rubric.ao4Max) {
    improvements.push(
      finalAo4 === 0
        ? "AO4 Evaluation is 0: conclude with a justified recommendation weighing trade-offs ('overall... however... because...')."
        : "Develop a balanced trade-off judgment grounded in the case study for full 2/2 AO4."
    );
  }

  let examinerNotes = `[Cambridge 0264 Strict Examiner] Awarded ${totalScore}/${marks} marks (${percentage}%). `;
  if (ao2CappedToZero) examinerNotes += "AO2 was capped at 0 because required case application words were missing. ";
  if (rubric.ao4Max > 0 && finalAo4 === 0) examinerNotes += "AO4 scored 0 because no justified evaluative judgment was demonstrated. ";
  if (percentage >= 85) examinerNotes += "Excellent response demonstrating Grade A* examination mastery.";
  else if (percentage >= 65) examinerNotes += "Strong response demonstrating solid Grade B/A technique.";
  else if (percentage >= 45) examinerNotes += "Developing response; address missing AO criteria above to reach higher bands.";
  else examinerNotes += "Below target standard; review the mark scheme points and model answer carefully.";

  const breakdown: AssessmentObjectivesBreakdown = {
    ao1: {
      score: finalAo1,
      max: rubric.ao1Max,
      feedback:
        finalAo1 === 0
          ? `0/${rubric.ao1Max}: Insufficient syllabus knowledge matching mark scheme.`
          : finalAo1 < rubric.ao1Max
          ? `Partial knowledge (${finalAo1}/${rubric.ao1Max}): Cover all required mark scheme points.`
          : "Full 0264 mark scheme knowledge points demonstrated.",
    },
    ao2: {
      score: finalAo2,
      max: rubric.ao2Max,
      feedback:
        rubric.ao2Max === 0
          ? "Not assessed for this mark tier."
          : finalAo2 === 0
          ? `0/${rubric.ao2Max}: No case study context applied.`
          : finalAo2 < rubric.ao2Max
          ? `Partial application (${finalAo2}/${rubric.ao2Max}): Referenced [${appScan.foundWords.slice(0, 2).join(", ")}]; include 2+ case details.`
          : `Explicitly applied to case study facts (${appScan.foundWords.slice(0, 3).join(", ")}).`,
    },
    ao3: {
      score: finalAo3,
      max: rubric.ao3Max,
      feedback:
        rubric.ao3Max === 0
          ? "Not assessed for this mark tier."
          : finalAo3 === 0
          ? `0/${rubric.ao3Max}: Descriptive; lacks cause-and-effect chains ('this leads to...').`
          : finalAo3 < rubric.ao3Max
          ? `Partial analysis (${finalAo3}/${rubric.ao3Max}): Deepen causal chains across your points.`
          : "Clear multi-step cause-and-effect analysis linking decisions to commercial outcomes.",
    },
    ao4: {
      score: finalAo4,
      max: rubric.ao4Max,
      feedback:
        rubric.ao4Max === 0
          ? "Not assessed for this mark tier."
          : finalAo4 === 0
          ? `0/${rubric.ao4Max}: Missing balanced evaluation with justified conclusion.`
          : finalAo4 < rubric.ao4Max
          ? `Partial evaluation (${finalAo4}/${rubric.ao4Max}): Judgment phrasing used; weigh both sides and justify in context for full marks.`
          : `Full evaluation (${finalAo4}/${rubric.ao4Max}): Balanced consideration of trade-offs followed by a justified conclusion.`,
    },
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
 * Strict Cambridge 0264 Paper 2 Case Study Examiner (Local Qwen 3.5 2B / 0.8B Lite + Mark Scheme Enforcement)
 */
export async function evaluatePaper2Answer(
  input: Paper2EvaluatorInput
): Promise<Paper2EvaluationResult> {
  const { questionNumber, questionText, markValue, markScheme, modelAnswer, validAppWords, studentAnswer, caseMainStem, webllmEngine } = input;
  const answer = studentAnswer.trim();
  const lowerAnswer = answer.toLowerCase();

  const ao2Max = markValue === 12 ? 3 : 2;
  const ao3Max = 4;
  const ao4Max = markValue === 12 ? 3 : 0;

  const appDetection = detectCaseContext(answer, {
    validAppWords,
    caseContext: caseMainStem,
    ao2Max,
  });
  const effectiveAppWords = appDetection.activeKeywords;
  const appScan = { passed: appDetection.passed, foundWords: appDetection.foundWords };
  const evalScan = scanEvaluationKeywords(answer);
  const causalScan = scanCausalAnalysis(answer);

  const p2WordCount = answer ? answer.split(/\s+/).length : 0;

  if (p2WordCount < 10) {
    return {
      totalScore: 0,
      maxMarks: markValue,
      level: markValue === 12 ? "Level 0 (0 marks)" : "Band 0 (0 marks)",
      levelDescription: "Response too brief to earn credit under Cambridge 0264 mark scheme criteria.",
      percentage: 0,
      aoBreakdown: {
        ao1: { score: 0, max: 2, feedback: "Under 10 words; insufficient knowledge demonstrated." },
        ao2: { score: 0, max: ao2Max, feedback: "No case context applied." },
        ao3: { score: 0, max: ao3Max, feedback: "No analysis developed." },
        ...(markValue === 12 ? { ao4: { score: 0, max: ao4Max, feedback: "No evaluative judgment or conclusion." } } : {}),
      },
      strengths: [],
      improvements: ["Write a developed response referencing specific details from the case study and Appendices."],
      examinerNotes: "Response is below minimum examinable standard for Paper 2.",
      isAiEvaluated: false,
      appWordsFound: [],
      evaluatedAt: new Date().toISOString(),
    };
  }

  // Exact or >=85% reproduction of official model answer
  const isModelMatch = checkIsExactOrSubstantialModelAnswer(answer, modelAnswer);
  if (isModelMatch) {
    const levelName = markValue === 12 ? "Level 3 (9–12 marks)" : "Band 3 (7–8 marks)";
    return {
      totalScore: markValue,
      maxMarks: markValue,
      level: levelName,
      levelDescription: "Exemplary answer matching Cambridge Model Answer with full context and supported evaluation.",
      percentage: 100,
      aoBreakdown: {
        ao1: { score: 2, max: 2, feedback: "Exemplar syllabus knowledge and concept accuracy." },
        ao2: { score: ao2Max, max: ao2Max, feedback: `Seamlessly contextualised to case facts (${effectiveAppWords.slice(0, 3).join(", ")}).` },
        ao3: { score: 4, max: 4, feedback: "Comprehensive multi-step cause-and-effect reasoning." },
        ...(markValue === 12 ? { ao4: { score: 3, max: 3, feedback: "Fully justified and balanced final recommendation." } } : {}),
      },
      strengths: ["Direct match with official Cambridge Mark Scheme Model Answer.", "Full mastery of all assessment objectives."],
      improvements: ["Maintain this concise exam technique under timed conditions."],
      examinerNotes: `[Cambridge 0264 Senior Examiner] Awarded full ${markValue}/${markValue} marks (${levelName}). Exemplar standard.`,
      isAiEvaluated: false,
      appWordsFound: effectiveAppWords,
      evaluatedAt: new Date().toISOString(),
    };
  }

  const msKps: string[] = Array.isArray(markScheme?.knowledge_max_2) ? markScheme.knowledge_max_2 : [];
  const knowledgeEval = checkKnowledgePointMatches(answer, msKps, modelAnswer);
  const syllabusTermCount = countSyllabusTerms(lowerAnswer);
  const calcCheck = checkCalculationAccuracy(
    answer,
    questionText,
    caseMainStem,
    modelAnswer,
    JSON.stringify(markScheme || {})
  );

  // Strict Cambridge 0264 Paper 2 Evidence Ceilings
  const computePaper2Scores = (llm?: {
    awarded?: number;
    ao1?: number;
    ao2?: number;
    ao3?: number;
    ao4?: number;
  }) => {
    // --- AO1 (max 2) ---
    let ao1Ceiling = 0;
    let ao1Floor = 0;
    if (calcCheck.isCalculation && calcCheck.expectedOutputs > 0) {
      ao1Ceiling =
        calcCheck.matchedOutputs >= calcCheck.expectedOutputs
          ? 2
          : calcCheck.matchedOutputs >= 1 || calcCheck.hasWorking
          ? 1
          : 0;
      ao1Floor = ao1Ceiling;
    } else if (
      p2WordCount >= 35 &&
      (knowledgeEval.isFullMatch || (knowledgeEval.domainOverlapCount >= 4 && syllabusTermCount >= 2))
    ) {
      ao1Ceiling = 2;
      ao1Floor = knowledgeEval.isFullMatch ? 2 : 1;
    } else if (
      p2WordCount >= 12 &&
      (knowledgeEval.matchedCount >= 1 || knowledgeEval.domainOverlapCount >= 2 || syllabusTermCount >= 2)
    ) {
      ao1Ceiling = 1;
      ao1Floor = 1;
    }

    const onTopic = ao1Ceiling > 0 || (llm?.ao1 !== undefined && llm.ao1 >= 1 && syllabusTermCount >= 1);

    // --- AO2 (max 3 for 12m, 2 for 8m) ---
    let ao2Ceiling = 0;
    let ao2Floor = 0;
    if (onTopic && effectiveAppWords.length > 0 && appScan.passed) {
      if (markValue === 12) {
        if (appScan.foundWords.length >= 3 && p2WordCount >= 70) {
          ao2Ceiling = 3;
          ao2Floor = 2;
        } else if (appScan.foundWords.length >= 2 && p2WordCount >= 45) {
          ao2Ceiling = 2;
          ao2Floor = 1;
        } else {
          ao2Ceiling = 1;
          ao2Floor = 1;
        }
      } else {
        if (appScan.foundWords.length >= 2 && p2WordCount >= 40) {
          ao2Ceiling = 2;
          ao2Floor = 1;
        } else {
          ao2Ceiling = 1;
          ao2Floor = 1;
        }
      }
    } else if (onTopic && effectiveAppWords.length === 0 && llm?.ao2 !== undefined) {
      ao2Ceiling = p2WordCount >= 45 ? Math.min(ao2Max, llm.ao2) : Math.min(1, llm.ao2);
    }

    // --- AO3 (max 4) ---
    let ao3Ceiling = 0;
    if (onTopic) {
      const strong = causalScan.strongChains;
      const reason = causalScan.basicReasons;
      const minFullWords = markValue === 12 ? 80 : 60;
      if ((strong >= 3 || (strong >= 2 && reason >= 2)) && p2WordCount >= minFullWords) {
        ao3Ceiling = 4;
      } else if (strong >= 2 && p2WordCount >= 48) {
        ao3Ceiling = 3;
      } else if ((strong >= 1 || reason >= 2) && p2WordCount >= 32) {
        ao3Ceiling = 2;
      } else if (p2WordCount >= 20 && (reason >= 1 || knowledgeEval.domainOverlapCount >= 2)) {
        ao3Ceiling = 1;
      }
    }

    // --- AO4 (max 3 for 12m only) ---
    let ao4Ceiling = 0;
    if (markValue === 12 && onTopic && evalScan.passed && p2WordCount >= 40) {
      const hasJudgment = evalScan.judgmentCount >= 1;
      const hasBalance = evalScan.qualifierCount >= 1 || evalScan.judgmentCount >= 2;
      const hasJustification = causalScan.strongChains + causalScan.basicReasons >= 1;

      if (p2WordCount >= 85 && hasJudgment && hasBalance && hasJustification && ao2Ceiling >= 2) {
        ao4Ceiling = 3;
      } else if (p2WordCount >= 55 && hasJudgment && (hasJustification || hasBalance) && ao2Ceiling >= 1) {
        ao4Ceiling = 2;
      } else if (hasJudgment || (evalScan.qualifierCount >= 1 && hasJustification && p2WordCount >= 45)) {
        ao4Ceiling = 1;
      }
    }

    const reconcile = (
      ceiling: number,
      floor: number,
      llmVal: number | undefined,
      strongEvidence: boolean
    ): number => {
      const safeFloor = Math.min(ceiling, floor);
      if (llmVal === undefined || !Number.isFinite(llmVal)) return ceiling;
      const clamped = Math.min(ceiling, Math.max(safeFloor, Math.round(llmVal)));
      if (clamped < ceiling && !strongEvidence) return clamped;
      return ceiling;
    };

    let ao1Score = reconcile(ao1Ceiling, ao1Floor, llm?.ao1, knowledgeEval.isFullMatch && p2WordCount >= 40);
    let ao2Score = reconcile(ao2Ceiling, ao2Floor, llm?.ao2, appScan.foundWords.length >= 3 && p2WordCount >= 65);
    let ao3Score = reconcile(ao3Ceiling, 0, llm?.ao3, causalScan.strongChains >= 3 && p2WordCount >= 75);
    let ao4Score =
      markValue === 12
        ? reconcile(
            ao4Ceiling,
            0,
            llm?.ao4,
            evalScan.judgmentCount >= 1 && evalScan.qualifierCount >= 1 && causalScan.strongChains >= 1 && p2WordCount >= 90
          )
        : 0;

    // Cambridge 0264 Paper 2 Level Gate: Level 2+ requires contextual application ("in context")
    if (effectiveAppWords.length > 0 && ao2Score === 0) {
      const maxNoContext = markValue === 12 ? 4 : 3;
      if (ao1Score + ao3Score + ao4Score > maxNoContext) {
        ao4Score = Math.min(ao4Score, 0);
        ao3Score = Math.min(ao3Score, Math.max(0, maxNoContext - ao1Score));
      }
    }

    const totalScore = Math.min(markValue, ao1Score + ao2Score + ao3Score + ao4Score);
    return { ao1Score, ao2Score, ao3Score, ao4Score, totalScore };
  };

  // 1. Try Qwen 3.5 (2B / 0.8B Lite) Local AI Evaluation if engine available
  if (webllmEngine) {
    try {
      const p2ActiveCfg = getActiveQwenConfig(webllmEngine.tier);
      const p2PreScan: RulePreScanContext = {
        appWordsRequired: effectiveAppWords,
        appWordsFound: appScan.foundWords,
        ao2CappedToZero: effectiveAppWords.length > 0 && !appScan.passed,
        causalChainsMatched: causalScan.matchedChains,
        strongCausalCount: causalScan.strongChains,
        basicReasonCount: causalScan.basicReasons,
        evalWordsFound: evalScan.foundWords,
        evalJudgmentCount: evalScan.judgmentCount,
        evalQualifierCount: evalScan.qualifierCount,
        ao4CappedToZero: markValue === 12 && !evalScan.passed,
      };
      const p2PreScanBlock = formatRulePreScanForPrompt(p2PreScan);

      const systemPrompt = `You are ${p2ActiveCfg.shortLabel} functioning as a calibrated Cambridge IGCSE Business Studies (0264 / 0450) Senior Examiner grading Paper 2.
Award credit fairly for every valid knowledge/application point shown (do NOT give 0 if valid business points are written), and apply strict 0264 Level descriptors:
For 12-mark questions (AO1 max 2, AO2 max 3, AO3 max 4, AO4 max 3):
- Level 3 (9-12 marks): Detailed discussion of ALL options in context (3+ specific case facts), multi-step causal chains, and a balanced justified recommendation.
- Level 2 (5-8 marks): Applied analysis in context, weak/missing recommendation.
- Level 1 (1-4 marks): Generic/outline points or basic knowledge with limited context.
For 8-mark questions (AO1 max 2, AO2 max 2, AO3 max 4, no AO4).

${p2PreScanBlock}

Output strictly JSON matching the requested schema — no markdown wrappers or non-JSON text.`;

      const userPrompt = `### QUESTION ${questionNumber} (${markValue} marks)
${questionText}

### CASE STUDY SUMMARY
${caseMainStem.slice(0, 450)}

### OFFICIAL 0264 MARK SCHEME
${JSON.stringify(markScheme, null, 2)}

### CASE APPLICATION KEYWORDS
${effectiveAppWords.join(", ")}

### STUDENT CANDIDATE ANSWER (${p2WordCount} words)
${answer}

### TASK
Grade fairly and strictly against the 0264 mark scheme and Website Rule Engine pre-scan (reward valid knowledge/application with 1-4 marks even if analysis/evaluation are missing).
Return JSON:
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

      const raw = await runQwenChatCompletion({
        engine: webllmEngine,
        systemPrompt,
        userPrompt,
        maxNewTokens: 480,
      });

      if (raw && raw.trim()) {
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const awarded = Math.min(markValue, Math.max(0, Math.round(Number(parsed.marks_awarded) || 0)));

          const parsedAo1 = typeof parsed.ao_scores?.ao1 === "number" ? parsed.ao_scores.ao1 : undefined;
          const parsedAo2 = typeof parsed.ao_scores?.ao2 === "number" ? parsed.ao_scores.ao2 : undefined;
          const parsedAo3 = typeof parsed.ao_scores?.ao3 === "number" ? parsed.ao_scores.ao3 : undefined;
          const parsedAo4 = typeof parsed.ao_scores?.ao4 === "number" ? parsed.ao_scores.ao4 : undefined;

          const { ao1Score, ao2Score, ao3Score, ao4Score, totalScore } = computePaper2Scores({
            awarded,
            ao1: parsedAo1,
            ao2: parsedAo2,
            ao3: parsedAo3,
            ao4: parsedAo4,
          });

          const finalLevel =
            markValue === 12
              ? totalScore >= 9
                ? "Level 3 (9–12 marks)"
                : totalScore >= 5
                ? "Level 2 (5–8 marks)"
                : totalScore >= 1
                ? "Level 1 (1–4 marks)"
                : "Level 0 (0 marks)"
              : totalScore >= 7
              ? "Band 3 (7–8 marks)"
              : totalScore >= 4
              ? "Band 2 (4–6 marks)"
              : totalScore >= 1
              ? "Band 1 (1–3 marks)"
              : "Band 0 (0 marks)";

          let ao4Feedback = "";
          if (markValue === 12) {
            if (ao4Score === 0) {
              ao4Feedback =
                "AO4 score: 0/3 (No reasoned evaluative judgment or justified recommendation detected).";
            } else if (ao4Score === 1) {
              ao4Feedback = `Basic evaluation (1/3): Judgment phrasing detected [${evalScan.foundWords.slice(0, 2).join(", ")}]; develop balanced trade-off justification.`;
            } else if (ao4Score === 2) {
              ao4Feedback = `Partial evaluation (2/3): Clear judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; weigh alternative options thoroughly in context for 3/3.`;
            } else {
              ao4Feedback =
                parsed.ao_breakdown?.ao4_feedback ||
                `Full evaluation marks (3/3): Balanced trade-off judgment with justified recommendation [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
            }
          }

          const improvements: string[] = [];
          if (ao1Score < 2) improvements.push("Demonstrate precise Cambridge syllabus concepts aligned to the mark scheme.");
          if (ao2Score === 0) {
            improvements.push(`Include specific case facts/figures such as: ${effectiveAppWords.slice(0, 4).join(", ")}.`);
          } else if (ao2Score < ao2Max) {
            improvements.push(`Cite ${ao2Max}+ distinct figures or facts from the case study & Appendices for full AO2.`);
          }
          if (ao3Score < 4) improvements.push("Build deeper multi-step causal chains ('this leads to... as a result...').");
          if (markValue === 12 && ao4Score < 3) {
            improvements.push("Conclude by weighing alternatives and justifying your recommendation in the business context.");
          }

          const strengths: string[] = [];
          if (ao1Score >= 2) strengths.push(parsed.ao_breakdown?.ao1_feedback || "Accurate syllabus concepts identified.");
          if (ao2Score >= 2) strengths.push(`Applied case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`);
          if (ao3Score >= 3) strengths.push("Developed cause-and-effect analytical chains.");
          if (markValue === 12 && ao4Score >= 2) strengths.push("Included reasoned evaluation in context.");
          if (strengths.length === 0) strengths.push("Engaged with the question prompt.");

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
                feedback:
                  ao1Score === 0
                    ? "0/2: Syllabus knowledge did not match the 0264 mark scheme."
                    : ao1Score === 1
                    ? "1/2: Basic knowledge shown; expand full syllabus points."
                    : parsed.ao_breakdown?.ao1_feedback || "2/2: Business concepts accurately evaluated.",
              },
              ao2: {
                score: ao2Score,
                max: ao2Max,
                feedback:
                  ao2Score === 0
                    ? `0/${ao2Max}: No required case study context keywords detected.`
                    : ao2Score < ao2Max
                    ? `Partial application (${ao2Score}/${ao2Max}): Matched [${appScan.foundWords.slice(0, 2).join(", ")}]; cite more case data.`
                    : `Applied case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`,
              },
              ao3: {
                score: ao3Score,
                max: ao3Max,
                feedback:
                  ao3Score === 0
                    ? "0/4: Purely descriptive; lacks causal reasoning."
                    : ao3Score < 3
                    ? `Developing analysis (${ao3Score}/4): Extend 'this leads to...' chains.`
                    : parsed.ao_breakdown?.ao3_feedback || `Developed analytical chains (${ao3Score}/4).`,
              },
              ...(markValue === 12 ? { ao4: { score: ao4Score, max: 3, feedback: ao4Feedback } } : {}),
            },
            strengths,
            improvements: improvements.length > 0 ? improvements : ["Maintain precise focus on Appendices 1–3."],
            examinerNotes: `[${getActiveQwenConfig(webllmEngine.tier).shortLabel} Strict 0264 Examiner] Awarded ${totalScore}/${markValue} marks (${finalLevel}).${
              markValue === 12 && ao4Score === 0
                ? " AO4 Evaluation scored 0/3 because no justified evaluative judgment was found."
                : ao2Score === 0
                ? " Capped in lowest band because no case study context was applied."
                : totalScore >= markValue * 0.7 && parsed.examiner_notes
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

  // 2. Deterministic Cambridge 0264 Senior Examiner Fallback (exact same strict calibration)
  const { ao1Score, ao2Score, ao3Score, ao4Score, totalScore } = computePaper2Scores();

  let level = "";
  let levelDesc = "";
  if (markValue === 12) {
    if (totalScore >= 9) {
      level = "Level 3 (9–12 marks)";
      levelDesc = "Detailed discussion of options with contextual analysis and supported recommendation.";
    } else if (totalScore >= 5) {
      level = "Level 2 (5–8 marks)";
      levelDesc = "Good discussion of advantages and disadvantages applied to the business context.";
    } else if (totalScore >= 1) {
      level = "Level 1 (1–4 marks)";
      levelDesc = "Basic outline of points with limited or missing case context.";
    } else {
      level = "Level 0 (0 marks)";
      levelDesc = "No creditable points matching the 0264 mark scheme.";
    }
  } else {
    if (totalScore >= 7) {
      level = "Band 3 (7–8 marks)";
      levelDesc = "Comprehensive identification and thorough contextual development.";
    } else if (totalScore >= 4) {
      level = "Band 2 (4–6 marks)";
      levelDesc = "Valid points identified with relevant contextual explanation.";
    } else if (totalScore >= 1) {
      level = "Band 1 (1–3 marks)";
      levelDesc = "Basic points identified with limited application.";
    } else {
      level = "Band 0 (0 marks)";
      levelDesc = "No creditable points matching the 0264 mark scheme.";
    }
  }

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (ao1Score >= 2) strengths.push("Accurate identification of syllabus concepts.");
  if (ao2Score > 0) strengths.push(`Contextualised using case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`);
  if (ao3Score >= 3) strengths.push("Strong multi-step cause-and-effect reasoning.");
  if (ao4Score >= 2) strengths.push("Balanced evaluation with clear recommendation.");
  if (strengths.length === 0) strengths.push("Submitted response; review mark scheme criteria to improve.");

  if (ao1Score < 2) {
    improvements.push("Ensure your core points align clearly with the 0264 syllabus mark scheme.");
  }
  if (ao2Score < ao2Max) {
    improvements.push(`Include at least ${ao2Max} distinct case facts/figures such as: ${effectiveAppWords.slice(0, 4).join(", ")}.`);
  }
  if (markValue === 12 && ao4Score < 3) {
    improvements.push("Conclude with a justified recommendation explaining why one option is superior, weighing short-term vs long-term trade-offs.");
  }
  if (ao3Score < 3) {
    improvements.push("Deepen your chain of reasoning by using connectives like 'this leads to' and 'as a result'.");
  }

  let p2Ao4Feedback = "AO4 score: 0/3 (No reasoned evaluative judgment or recommendation detected).";
  if (ao4Score === 3) {
    p2Ao4Feedback = `Full evaluation marks (3/3): Balanced judgment with contextual justification [${evalScan.foundWords.slice(0, 3).join(", ")}].`;
  } else if (ao4Score === 2) {
    p2Ao4Feedback = `Partial evaluation (2/3): Judgment detected [${evalScan.foundWords.slice(0, 3).join(", ")}]; weigh trade-offs across options in context for 3/3.`;
  } else if (ao4Score === 1) {
    p2Ao4Feedback = `Basic evaluation (1/3): Evaluative phrasing detected [${evalScan.foundWords.slice(0, 2).join(", ")}]; strengthen conclusion justification.`;
  }

  return {
    totalScore,
    maxMarks: markValue,
    level,
    levelDescription: levelDesc,
    percentage: Math.round((totalScore / markValue) * 100),
    aoBreakdown: {
      ao1: {
        score: ao1Score,
        max: 2,
        feedback: ao1Score === 0 ? "0/2: Insufficient alignment with mark scheme." : ao1Score === 1 ? "1/2: Basic syllabus principle identified." : "2/2: Clear identification of core business principles.",
      },
      ao2: {
        score: ao2Score,
        max: ao2Max,
        feedback: ao2Score === 0 ? "0 marks: No specific case details detected." : `Applied case keywords (${appScan.foundWords.slice(0, 3).join(", ")}).`,
      },
      ao3: {
        score: ao3Score,
        max: ao3Max,
        feedback: ao3Score === 0 ? "0/4: Lacks causal analytical chains." : `Cause-and-effect reasoning assessed (${causalScan.strongChains} analytical chains found).`,
      },
      ...(markValue === 12 ? { ao4: { score: ao4Score, max: 3, feedback: p2Ao4Feedback } } : {}),
    },
    strengths,
    improvements,
    examinerNotes: `[Cambridge 0264 Strict Examiner] Awarded ${totalScore}/${markValue} marks (${level}). ${levelDesc}`,
    isAiEvaluated: false,
    appWordsFound: appScan.foundWords,
    evaluatedAt: new Date().toISOString(),
  };
}
