import {
  AssessmentObjectivesBreakdown,
  DynamicScenario,
  EvaluationResult,
  QuestionRubric,
  RuleEnforcementResult,
} from "../types";
import {
  CALIBRATED_CAMBRIDGE_SYSTEM_PROMPT,
  buildChecklistUserPrompt,
  evaluateEssayWebLLM,
  getActiveQwenConfig,
  parseChecklistResponse,
  QwenChecklistResult,
  runQwenChatCompletion,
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

const GENERIC_CASE_CONTEXT_WORDS = new Set([
  "the", "this", "that", "these", "those", "in", "on", "at", "to", "for", "from", "with",
  "by", "as", "an", "and", "but", "or", "if", "it", "its", "each", "every", "many",
  "most", "some", "all", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "country", "company", "business", "context", "overview", "current", "human", "exit", "new",
  "today", "however", "although", "despite", "overall", "therefore", "because", "whereas",
  "initiative", "appendix", "appendices", "table", "figure", "year", "years", "month", "months",
  "week", "weeks", "weekly", "annual", "annually", "average", "total", "percent", "percentage",
  "million", "billion", "option", "options", "method", "methods", "strategy", "strategies",
  "sector", "primary", "secondary", "tertiary", "revenue", "profit", "profits", "sales",
  "cost", "costs", "price", "prices", "capital", "reserves", "budget", "overheads", "growth",
  "survival", "expansion", "decision", "decisions", "management", "manager", "managers",
  "director", "directors", "owner", "owners", "partner", "partners", "partnership",
  "shareholder", "shareholders", "stakeholder", "stakeholders", "dividend", "dividends",
  "worker", "workers", "employee", "employees", "staff", "workforce", "customer", "customers",
  "client", "clients", "supplier", "suppliers", "competitor", "competitors", "market", "markets",
  "product", "products", "service", "services", "demand", "supply", "quality", "control",
  "research", "training", "objective", "objectives", "conflict", "conflicts", "challenge",
  "challenges", "dilemma", "problem", "problems", "issue", "issues", "risk", "risks",
  "benefit", "benefits", "advantage", "advantages", "disadvantage", "disadvantages",
  "opportunity", "standard", "standards", "measure", "measures", "factor", "factors",
  "short", "long", "term", "large", "small", "high", "low", "higher", "lower", "better",
  "best", "worse", "worst", "full", "time", "part", "local", "global", "national", "city",
  "center", "centre", "area", "region", "regional", "district", "port", "major", "minor",
  "good", "goods", "main", "core", "key", "other", "another", "furthermore", "also", "while",
  "currently", "recently", "presently", "wants", "want", "needs", "need", "plans", "plan",
  "prefers", "prefer", "considering", "consider", "evaluating", "evaluate", "weighing",
  "weigh", "facing", "faces", "creating", "creates", "generating", "generates", "employing",
  "employs", "operating", "operates", "founded", "managed", "owned", "based", "established",
  "allocated", "converting", "converted", "exiting", "scaling", "scale", "limited", "private",
  "public", "sole", "trader", "franchise", "franchisee", "franchisor", "royalty", "grant",
  "loan", "overdraft", "equity", "shares", "debt", "interest", "rate", "rates", "union", "unions",
  "imports", "exports", "social", "enterprise", "community", "government", "support", "advice",
  "failure", "success", "size", "numbers", "values", "value", "amount", "amounts", "level",
  "levels", "system", "systems", "process", "processes", "operation", "operations", "activity",
  "activities", "information", "data", "report", "reports", "increase", "increased", "increasing",
  "decrease", "decreased", "decreasing", "reduce", "reduced", "reducing", "improve", "improved",
  "improving", "growing", "declining", "rapidly", "quickly", "slowly", "significantly",
  "severely", "strict", "strong", "weak", "initial", "ongoing", "permanent", "additional",
  "extra", "new", "old", "existing", "established", "recognised", "recognized", "traditional",
  "modern", "commercial", "industrial", "corporate", "financial", "operational", "strategic",
  "internal", "external", "relative", "future", "long-term", "short-term", "full-time",
  "part-time", "start-up", "low-cost", "high-quality", "large-scale", "decision-making",
  "break-even", "breakeven", "ltd", "plc", "inc", "corp", "group", "co",
]);

const CONCRETE_CASE_NOUNS = new Set([
  "kiln", "kilns", "clay", "pottery", "ceramic", "ceramics", "tableware", "vases", "vase",
  "showroom", "workshop", "studio", "artisan", "artisans", "craft", "crafts", "guilds",
  "truck", "trucks", "driver", "drivers", "refrigerated", "cold-storage", "produce", "fleet",
  "farming", "farm", "farms", "agricultural", "agriculture", "cornstarch", "packaging",
  "plastic", "plastics", "molding", "machinery", "machine", "machines", "chemical",
  "laboratory", "technician", "technicians", "cleaning", "janitorial", "sanitization",
  "offices", "office", "cotton", "fabric", "fabrics", "garment", "garments", "weaving",
  "looms", "loom", "textiles", "textile", "vans", "van", "electric", "delivery", "assembly",
  "vehicle", "vehicles", "electronic", "electronics", "computer", "computers", "hardware",
  "refurbish", "refurbished", "circuit", "scanner", "diagnostic", "literacy", "youth",
  "ocean", "fish", "fishing", "trawler", "trawlers", "seafood", "freeze", "frozen", "shops",
  "shop", "carpenter", "woodworker", "woodworkers", "wooden", "furniture", "cabinetry",
  "wood-router", "router", "timber", "lumber", "logger", "loggers", "sawmill", "mill",
  "pallet", "pallets", "espresso", "coffee", "roastery", "beans", "cafe", "cafes",
  "bakery", "bread", "pastry", "pastries", "gelato", "dairy", "milk", "cheese", "solar",
  "panel", "panels", "battery", "batteries", "charger", "bioreactor", "bioreactors",
  "bio-engineer", "bio-engineers", "engineer", "engineers", "robot", "robots", "warehouse",
  "warehouses", "factory", "factories", "plant", "plants", "store", "stores", "restaurant",
  "restaurants", "hotel", "hotels", "rooms", "guests", "airline", "airlines", "ferry",
  "mine", "mines", "quarry", "tractor", "greenhouse", "leather", "shoes", "clothing",
  "bicycles", "motorcycles", "boats", "drones", "cameras", "phones", "tablets", "pharmacy",
  "clinic", "gym", "salon", "printing", "books", "paper", "glass", "steel", "aluminum",
  "tea", "cocoa", "chocolate", "juice", "bottles", "cans", "waste", "recycling", "recycle",
  "hand-painted", "handcrafted", "biodegradable", "eco-friendly", "automated",
]);

const COMPANY_SUFFIX_WORDS = new Set([
  "ltd", "plc", "inc", "co", "corp", "corporation", "group", "holdings", "motors",
  "mobility", "tech", "robotics", "systems", "foods", "airlines", "logistics", "retail",
  "solutions", "industries", "enterprises", "treats", "brew", "cafe", "coffee",
  "services", "works", "innovations", "textiles", "seafoods", "furniture", "studios",
  "ventures", "supplies", "craft", "pottery",
]);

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

/**
 * Identifies business/brand names & standalone acronyms in caseContext so
 * pure name-dropping (e.g. "TimberCraft should...") cannot score AO2 marks.
 */
export function extractCompanyNames(caseContext?: string): Set<string> {
  const names = new Set<string>();
  if (!caseContext || !caseContext.trim()) return names;

  const addName = (raw: string, includeDistinctiveParts = false) => {
    const clean = raw.replace(/[.,;:]+$/g, "").replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 2) return;
    names.add(clean.toLowerCase());
    if (includeDistinctiveParts) {
      for (const tok of clean.split(/\s+/)) {
        const lowerTok = tok.replace(/[^A-Za-z0-9&-]/g, "").toLowerCase();
        if (
          lowerTok.length >= 3 &&
          !COMPANY_SUFFIX_WORDS.has(lowerTok) &&
          !GENERIC_CASE_CONTEXT_WORDS.has(lowerTok) &&
          !CONCRETE_CASE_NOUNS.has(lowerTok)
        ) {
          names.add(lowerTok);
        }
      }
    }
  };

  // 1. Name paired with acronym: "BioCell Tech (BCT)"
  const parenEntityRegex =
    /\b([A-Z][A-Za-z0-9&'.-]*(?:\s+[A-Z][A-Za-z0-9&'.-]*){0,3})\s*\(([A-Z]{2,6})\)/g;
  let parenMatch: RegExpExecArray | null;
  while ((parenMatch = parenEntityRegex.exec(caseContext)) !== null) {
    addName(parenMatch[1], true);
    if (!EXCLUDED_CONTEXT_ACRONYMS.has(parenMatch[2])) {
      addName(parenMatch[2], false);
    }
  }

  // 2. Standalone business acronyms (e.g. "BCT", "TT", "VB")
  const acronymMatches = caseContext.match(/\b[A-Z]{2,6}\b/g) || [];
  for (const a of acronymMatches) {
    if (!EXCLUDED_CONTEXT_ACRONYMS.has(a)) {
      addName(a, false);
    }
  }

  // 3. CamelCase brand names ("TimberCraft", "SolarFleet", "EcoDrive", "CleanSpace")
  const camelMatches = caseContext.match(/\b[A-Z][a-z]+[A-Z][A-Za-z0-9]*\b/g) || [];
  for (const c of camelMatches) {
    addName(c, false);
  }

  // 4. Multi-word entity ending in corporate/brand suffix ("Orient Textiles Ltd", "EcoDrive Motors")
  const suffixPattern =
    /\b([A-Z][A-Za-z0-9&'.-]+(?:\s+[A-Z][A-Za-z0-9&'.-]+){0,2}\s+(?:Motors|Mobility|Tech|Robotics|Group|Systems|Foods|Airlines|Logistics|Retail|Holdings|Solutions|Industries|Enterprises|Treats|Brew|Cafe|Coffee|Services|Works|Innovations|Textiles|Seafoods|Furniture|Studios|Ventures|Supplies|Co\.?|Ltd\.?|Plc\.?|Inc\.?|Corp\.?))\b/g;
  let sufMatch: RegExpExecArray | null;
  while ((sufMatch = suffixPattern.exec(caseContext)) !== null) {
    const full = sufMatch[1].trim();
    addName(full, true);
    const withoutLegal = full.replace(/\s+(?:Ltd|Plc|Inc|Co|Corp)\.?$/i, "").trim();
    if (withoutLegal && withoutLegal !== full) {
      addName(withoutLegal, true);
    }
  }

  // 5. Capitalized subject at start of "X is a ...", "X operates ...", "X employs ..."
  const subjectRegex =
    /\b([A-Z][A-Za-z0-9'&-]+(?:\s+[A-Z][A-Za-z0-9'&-]+){0,2})\s+(?:is\s+a|is\s+an|owns|operates|produces|manufactures|employs|sells|provides|wants\s+to|plans\s+to|needs\s+to|was\s+founded)\b/g;
  let subMatch: RegExpExecArray | null;
  while ((subMatch = subjectRegex.exec(caseContext)) !== null) {
    const subj = subMatch[1].trim();
    const firstLower = subj.split(/\s+/)[0].toLowerCase();
    if (!GENERIC_CASE_CONTEXT_WORDS.has(firstLower)) {
      addName(subj, true);
    }
  }

  return names;
}

function isStandaloneCompanyToken(
  token: string,
  detectedCompanyNames: Set<string>
): boolean {
  const cleanLower = token.replace(/[.,;:]+$/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!cleanLower) return false;
  if (detectedCompanyNames.has(cleanLower)) return true;
  // CamelCase single brand word (e.g. "TimberCraft", "SolarFleet")
  if (/^[A-Z][a-z]+[A-Z][A-Za-z0-9]*$/.test(token.trim())) return true;
  // Standalone short uppercase business acronym not in economic/syllabus acronyms (e.g. "BCT", "TT")
  if (/^[A-Z]{2,5}$/.test(token.trim()) && !EXCLUDED_CONTEXT_ACRONYMS.has(token.trim())) {
    return true;
  }
  return false;
}

/**
 * Extracts concrete business-specific facts (currencies, percentages, ratios,
 * quantified metrics, and key domain nouns) from the case study stem & appendices,
 * explicitly EXCLUDING standalone company names so pure name-dropping earns 0 AO2.
 */
export function extractCaseContextFacts(caseContext?: string): string[] {
  if (!caseContext || !caseContext.trim()) return [];
  const facts: string[] = [];
  const seenLower = new Set<string>();
  const companyNames = extractCompanyNames(caseContext);

  const addFact = (raw: string) => {
    const clean = raw.replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 2) return;
    const key = clean.toLowerCase();
    if (isStandaloneCompanyToken(clean, companyNames)) return;
    if (GENERIC_CASE_CONTEXT_WORDS.has(key) || GENERIC_FILLER_WORDS.has(key)) return;
    if (!seenLower.has(key)) {
      seenLower.add(key);
      facts.push(clean);
    }
  };

  // 1. Currency & scaled numbers ($500,000, $1.1 million, $0.5m, $600.00, $75,000)
  const currencyMatches =
    caseContext.match(/[$£€]\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:million|billion|bn|m|k))?(?![A-Za-z0-9_])/gi) || [];
  for (const m of currencyMatches) addFact(m);

  // 2. Non-prefixed scaled numbers (e.g. "1.1 million")
  const scaledMatches =
    caseContext.match(/(?<![A-Za-z0-9_.$£€])\d[\d,]*(?:\.\d+)?\s*(?:million|billion)(?![A-Za-z0-9_])/gi) || [];
  for (const m of scaledMatches) addFact(m);

  // 3. Percentages & financial ratios (e.g. "4%", "3.5%", "3.17:1", "15%")
  const pctMatches = caseContext.match(/(?<![A-Za-z0-9_.])\d+(?:\.\d+)?%/g) || [];
  for (const m of pctMatches) addFact(m);

  const ratioMatches = caseContext.match(/\b\d+(?:\.\d+)?:\d+(?:\.\d+)?\b/g) || [];
  for (const m of ratioMatches) addFact(m);

  // 4. Quantified staff / output / facility metrics
  const quantifiedMatches =
    caseContext.match(
      /(?<![A-Za-z0-9_.])\d[\d,]*(?:\.\d+)?\s+(?:[a-z]+(?:-[a-z]+)?\s+){0,2}(?:bio-engineers|engineers|technicians|developers|artisans|craftspeople|craftsmen|potters|bakers|chefs|farmers|fishermen|loggers|miners|drivers|couriers|woodworkers|carpenters|workers|employees|staff|managers|directors|bioreactors|bioreactor\s+units|robots|units|vans|vehicles|cars|trucks|buses|trawlers|boats|kilns|ovens|looms|scanners|cafes|coffee\s+shops|shops|stores|branches|restaurants|hotels|factories|plants|warehouses|workshops|showrooms|machines|mines|ships|planes|customers|clients|orders|lines)\b/gi
    ) || [];
  for (const m of quantifiedMatches) addFact(m);

  // 5. Standalone multi-digit / comma numeric values (e.g. "160,000", "250,000") excluding syllabus/years
  const commaNumbers = caseContext.match(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g) || [];
  for (const n of commaNumbers) addFact(n);

  // 6. Concrete domain nouns from scenario lexicon & hyphenated nouns (e.g. "kiln", "clay", "artisans", "cold-storage", "wood-router")
  const hyphenMatches = caseContext.match(/\b[a-z]{3,}-[a-z]{3,}\b/gi) || [];
  for (const h of hyphenMatches) {
    const lowerH = h.toLowerCase();
    if (!GENERIC_CASE_CONTEXT_WORDS.has(lowerH) && !isStandaloneCompanyToken(h, companyNames)) {
      addFact(lowerH);
    }
  }

  const wordTokens = caseContext.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  for (const w of wordTokens) {
    if (CONCRETE_CASE_NOUNS.has(w) && !companyNames.has(w)) {
      addFact(w);
    }
  }

  // 7. Nouns immediately following production/acquisition/asset verbs ("produces X", "installing Y", "acquiring Z")
  const verbCueRegex =
    /\b(?:produces?|manufactures?|crafts?|bakes?|brews?|processes?|recycles?|refurbishes?|transports?|installing|install|purchasing|purchase|buying|acquiring|acquire|building|build|extend(?:ing)?)\s+(?:a|an|the|her|his|their|new|automated|commercial|electric|custom|eco-friendly|wooden|woven|hand-painted|ceramic|biodegradable|digital|diagnostic|ocean|fresh|cold-storage|refrigerated|\s){0,4}([a-z]{4,}(?:\s+[a-z]{4,})?)/gi;
  let vMatch: RegExpExecArray | null;
  while ((vMatch = verbCueRegex.exec(caseContext)) !== null) {
    const phrase = vMatch[1].trim().toLowerCase();
    for (const tok of phrase.split(/\s+/)) {
      if (
        tok.length >= 4 &&
        !GENERIC_CASE_CONTEXT_WORDS.has(tok) &&
        !GENERIC_FILLER_WORDS.has(tok) &&
        !companyNames.has(tok) &&
        !/(?:ly|tion|sion|ment|ness|ity|ous|ive|able|ing|ed)$/.test(tok)
      ) {
        addFact(tok);
      }
    }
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
  const unitNumMatch = lower.match(/\b(\d[\d,]*(?:\.\d+)?)\s+(?:[a-z-]+\s+){0,2}(?:units|bioreactors|technicians|engineers|bio-engineers|artisans|vans|cafes|shops|workers|employees|staff)\b/);
  if (unitNumMatch) {
    return `unitnum:${unitNumMatch[1].replace(/,/g, "")}`;
  }
  return null;
}

/**
 * Resolves the single authoritative caseKeywords / contextPhrases list shared between
 * the AO2 grading scanner and the live AOHighlightViewer.
 * Explicitly excludes standalone company names so pure name-dropping earns 0 AO2.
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

  const companyNames = extractCompanyNames(normalized.caseContext);
  const curated = (normalized.validAppWords || [])
    .map((w) => w.trim())
    .filter((w) => Boolean(w) && !isStandaloneCompanyToken(w, companyNames));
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
 * Splits a candidate essay into logical paragraphs, merging standalone short headings
 * (e.g. "Recommendation", "Conclusion:") with their following paragraph body.
 */
export function splitEssayParagraphs(answer: string): string[] {
  const doubleNewlineBlocks = answer
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const rawBlocks =
    doubleNewlineBlocks.length >= 2
      ? doubleNewlineBlocks
      : answer
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean);

  const merged: string[] = [];
  for (let i = 0; i < rawBlocks.length; i++) {
    const block = rawBlocks[i];
    const words = block.split(/\s+/).filter(Boolean).length;
    const isShortHeading =
      words <= 5 &&
      i + 1 < rawBlocks.length &&
      (/^(?:recommendation|conclusion|summary|option\s*\d+|method\s*\d+|choice|final\s+decision)\b/i.test(block) ||
        /:$/.test(block));

    if (isShortHeading) {
      merged.push(`${block}\n${rawBlocks[i + 1]}`);
      i++;
    } else {
      merged.push(block);
    }
  }
  return merged;
}

/**
 * Extracts strictly the final paragraph for AO4 Evaluation checks.
 * Never allows Paragraph 1 balancing/evaluation terms (e.g. "however") to leak into AO4.
 */
export function extractFinalParagraph(answer: string): string {
  const rawParagraphs = splitEssayParagraphs(answer);

  if (rawParagraphs.length >= 2) {
    return rawParagraphs[rawParagraphs.length - 1];
  }

  const single = rawParagraphs[0] || "";
  if (!single) return "";

  const sentences = single
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return single;
  }

  // Single-block essay without newlines: locate final concluding marker in the latter portion,
  // or take strictly the last 1-2 sentences so early paragraphs never trigger AO4.
  const startSearchIdx = Math.max(1, Math.floor(sentences.length * 0.45));
  for (let i = sentences.length - 1; i >= startSearchIdx; i--) {
    if (
      /^(?:recommendation|conclusion|in conclusion|to conclude|overall|on balance|to sum up|in summary|ultimately|i recommend|therefore,\s*i\s+recommend)\b/i.test(
        sentences[i]
      )
    ) {
      return sentences.slice(i).join(" ");
    }
  }

  return sentences.slice(sentences.length >= 4 ? -2 : -1).join(" ");
}

export interface Paper2FinalParagraphEvalScan {
  finalParagraph: string;
  makesClearChoice: boolean;
  hasCaseContextInFinal: boolean;
  weighsBenefitVsDrawbackInContext: boolean;
  explainsWhyRejectedWorse: boolean;
  hasGenericTradeOffOnly: boolean;
  ao4DeterministicCeiling: number;
  foundWords: string[];
  judgmentCount: number;
  qualifierCount: number;
}

/**
 * Strict Paper 2 AO4 Final-Paragraph Evaluator:
 * Scans ONLY the final paragraph. Generic assertions ("it is the best way") score max 1/3.
 * Requires clear choice AND (weighs benefit vs drawback in case context OR explains rejected options are worse) for 3/3.
 */
export function scanPaper2FinalParagraphEvaluation(
  answer: string,
  effectiveAppWords: string[],
  caseMainStem: string
): Paper2FinalParagraphEvalScan {
  const finalParagraph = extractFinalParagraph(answer);
  const finalEval = scanEvaluationKeywords(finalParagraph);
  const finalWords = finalParagraph ? finalParagraph.split(/\s+/).filter(Boolean).length : 0;

  const makesClearChoice =
    /\b(recommend|recommendation|recommendations|should choose|should use|should select|should adopt|should invest|should focus|must choose|i choose|we choose|prefer|preferable|preferred|best option|better option|best choice|better choice|best method|better method|best strategy|better strategy|best way|more suitable|most suitable|is superior|greatest impact|did not improve|has not improved|has improved|has deteriorated|is worse)\b/i.test(
      finalParagraph
    ) ||
    (finalEval.judgmentCount >= 1 &&
      /\b(should|best|better|choose|select|adopt|prefer|improved|deteriorated|worse|outweigh|recommend)\b/i.test(
        finalParagraph
      ));

  const finalAppCheck = detectCaseContext(finalParagraph, {
    validAppWords: effectiveAppWords,
    caseContext: caseMainStem,
    ao2Max: 3,
  });
  const hasCaseFigureInFinal =
    /(?:\$\s*\d[\d,.]*(?:k|m|million)?|\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?:1\b)/i.test(finalParagraph);
  const hasCaseContextInFinal = finalAppCheck.foundWords.length >= 1 || hasCaseFigureInFinal;

  const hasWeighingMarker =
    /(?:\boutweigh\w*\b|\boffset\w*\b|\bworth the\b|\bworthwhile despite\b|\bgreater than\b|\bmore significant than\b|\beven though\b|\bdespite\b|\balthough\b|\bhowever\b|\bon the other hand\b|\bat the expense of\b|\bcompensat\w*\s+for\b)/i.test(
      finalParagraph
    ) ||
    (/\bshort[\s-]+term\b/i.test(finalParagraph) && /\blong[\s-]+term\b/i.test(finalParagraph)) ||
    /\bwhile\b[^.!?;]{4,95}\b(?:cost\w*|expensive|fee\w*|time|delay\w*|risk\w*|drawback\w*|disadvantage\w*|limit\w*|interest|overdraft|training|capital|burden|loss|strain|high\w*)\b/i.test(
      finalParagraph
    );

  const hasDrawbackSide =
    /\b(cost\w*|expensive|fee\w*|time-consuming|takes?\s+(?:longer|time)|(?:setup|research|extra|additional)\s+time|delay\w*|risk\w*|drawback\w*|disadvantage\w*|limitation\w*|short[\s-]+term|interest|debt|overdraft|training|burden|loss|strain|capital|sacrifice|higher initial|initial outlay|upfront)\b/i.test(
      finalParagraph
    );

  const hasBusinessBenefitJustification =
    /\b(profit\w*|revenue\w*|sales|demand|cash\s*flow|cashflow|liquidity|quality|defect\w*|rework|brand|reputation|loyalty|customer\w*|retention|growth|survival|efficiency|productivity|long[\s-]+term|vital|ensure\w*|protect\w*|secure\w*|avoid\w*|prevent\w*|boost\w*|generat\w*|stimulat\w*|mitigat\w*|reduce\w*|lower\w*|target)\b/i.test(
      finalParagraph
    );

  const hasGenericTradeOffStructure =
    hasWeighingMarker && hasDrawbackSide && hasBusinessBenefitJustification;
  const weighsBenefitVsDrawbackInContext =
    hasGenericTradeOffStructure && hasCaseContextInFinal;

  const hasRejectedComparisonMarker =
    /(?:\bwhereas\b|\bunlike\b|\bcompared to\b|\bcompared with\b|\bin contrast\b|\brather than\b|\binstead of\b|\bthe other options?\b|\bthe other two\b|\brejected options?\b|\balternatives?\b|\bother methods?\b|\bother strategies?\b|\bless effective\b|\bworse\b|\briskier\b|\btoo costly\b|\btoo slow\b|\btoo risky\b)/i.test(
      finalParagraph
    );

  const hasRejectedReason =
    /\b(fail\w*|cannot|could not|would not|does not|do not|lack\w*|negligible|inaccurate|bias\w*|demotivat\w*|delay\w*|risk\w*|debt|interest|loss|lose|damage\w*|erod\w*|squeez\w*|short[\s-]+term|too costly|more expensive|higher cost|lower demand|insufficient|limited|unreliable|conflict\w*|waste|worse|less effective)\b/i.test(
      finalParagraph
    );

  const explainsWhyRejectedWorse = hasRejectedComparisonMarker && hasRejectedReason;

  let ao4DeterministicCeiling = 0;
  if (makesClearChoice) {
    if (!hasGenericTradeOffStructure && !explainsWhyRejectedWorse) {
      // Generic assertion (e.g. "it is the best way") without weighing trade-offs -> max 1/3
      ao4DeterministicCeiling = 1;
    } else if (
      (weighsBenefitVsDrawbackInContext || (explainsWhyRejectedWorse && hasCaseContextInFinal)) &&
      finalWords >= 16
    ) {
      ao4DeterministicCeiling = 3;
    } else {
      ao4DeterministicCeiling = 2;
    }
  }

  return {
    finalParagraph,
    makesClearChoice,
    hasCaseContextInFinal,
    weighsBenefitVsDrawbackInContext,
    explainsWhyRejectedWorse,
    hasGenericTradeOffOnly: hasGenericTradeOffStructure && !hasCaseContextInFinal,
    ao4DeterministicCeiling,
    foundWords: finalEval.foundWords,
    judgmentCount: finalEval.judgmentCount,
    qualifierCount: finalEval.qualifierCount,
  };
}

const P2_CAUSAL_LINKS = [
  "this leads to",
  "which leads to",
  "leading to",
  "as a result",
  "consequently",
  "therefore",
  "this means that",
  "this means",
  "which means that",
  "which means",
  "meaning that",
  "resulting in",
  "results in",
  "in turn",
  "thereby",
  "so that",
  "because of this",
  "due to this",
  "could reduce",
  "could cause",
  "would reduce",
  "would cause",
  "making it",
  "forcing the business",
  "forcing it to",
  "enabling the business",
  "enabling them to",
  "enables the business",
  "allowing the business",
  "allows the business",
];

const P2_CAUSAL_VERBS_REGEX =
  /\b(leads?\s+to|causes?|causing|results?\s+in|resulting\s+in|reduces?|reducing|increases?|increasing|lowers?|lowering|raises?|raising|improves?|improving|boosts?|boosting|prevents?|preventing|avoids?|avoiding|protects?|protecting|preserves?|preserving|covers?|covering|worsens?|worsening|drives?|driving|squeezes?|squeezing|damages?|damaging|harms?|harming|delays?|delaying|forces?|forcing|allows?|allowing|enables?|enabling|ensures?|ensuring|helps?|helping|generates?|generating|erodes?|eroding|attracts?|attracting|retains?|retaining|hurts?|hurting|cuts?|cutting|stimulates?|stimulating|mitigates?|mitigating|elevates?|elevating|making\s+it|makes?\s+it\s+(?:harder|easier))\b/gi;

const P2_OPERATIONAL_MECHANISMS = [
  "defect", "defects", "rework", "error", "errors", "fault", "faults", "redesign", "redesigns",
  "waste", "wastage", "scrap", "quality", "reliability", "specifications", "requirements",
  "productivity", "efficiency", "efficient", "output", "orders", "capacity", "bottleneck", "delay", "delays",
  "motivation", "motivated", "demotivate", "demotivated", "morale", "absenteeism", "turnover",
  "customer service", "satisfaction", "dissatisfaction", "loyalty", "brand image", "reputation",
  "feedback", "accurate", "accuracy", "bias", "tailor", "customise", "customize", "innovation",
  "demand", "spending", "disposable income", "economies of scale", "workforce", "staff commitment",
  "working capital", "liquidity", "liquid assets", "overdraft", "cash reserve", "cash reserves",
  "reinvestment", "stock", "inventory", "training", "skills", "skilled", "speed",
  "workload", "communication", "decision-making", "decisions", "interest expense", "interest charges",
  "borrowing cost", "borrowing costs", "variable cost", "variable costs", "unit cost", "unit costs",
  "average cost", "short-term debt", "short-term debts", "mistakes", "service standards",
  "overheads", "fixed overheads", "cost", "costs", "recalibration", "contracts", "leads",
];

const P2_BUSINESS_IMPACTS = [
  "profit", "profits", "profitability", "profit margin", "profit margins", "gross margin", "net margin",
  "cash flow", "cashflow", "liquidity", "working capital", "insolvency", "bankruptcy", "survival", "survive",
  "failure", "failures", "sales", "revenue", "sales revenue", "sales volume", "market share",
  "competitors", "competitor", "competitiveness", "competitive advantage", "customer retention",
  "repeat purchase", "repeat sales", "loss of customers", "lose customers", "lose sales",
  "unit cost", "unit costs", "average cost", "rework cost", "rework costs", "break-even", "breakeven",
  "gearing", "return on capital", "retained profit", "retained profits", "funding", "finance charges",
  "interest costs", "interest charges", "net profit", "gross profit", "operating profit",
  "long-term growth", "market demand", "demand", "overheads", "cost", "costs", "output", "orders",
];

const BOTTOM_LINE_IMPACT_REGEX =
  /\b(profit(?:s|ability|\s+margin(?:s)?)?|net\s+profit|gross\s+profit|operating\s+profit|retained\s+profit|cash\s*flow|cashflow|liquidity|liquid\s+assets|competitiveness|competitive\s+advantage|market\s+share|survival|survive|insolvency|bankruptcy)\b/i;

const MITIGATION_CONTINGENCY_REGEX =
  /\b(provided that|depends on|depends upon|depending on|as long as|on condition that|only if|in the short term|in the short run|to overcome|to minimi[sz]e|to mitigate|can mitigate|helps? mitigate|mitigat(?:e|ing)|to offset|can offset|to counter|to reduce (?:the|this) (?:risk|drawback|cost|delay|bottleneck|shortage|burden|impact|disruption)|to limit (?:the|this) (?:risk|drawback|cost|delay|bottleneck|impact|disruption)|to manage (?:the|this) (?:risk|drawback|cost|delay|bottleneck|workload|impact)|to avoid (?:disrupting|delaying|overworking|losing)|by scheduling|by staggering|by allocating|by delegating|by outsourcing|by hiring|by phasing|by training|by retaining|negotiating|retain(?:ing)? a majority|board representation|stagger(?:ing)?|phased approach|off-peak|outside (?:core|peak) hours)\b/i;

export function detectMitigationOrContingency(text: string): boolean {
  return MITIGATION_CONTINGENCY_REGEX.test(text);
}

export interface Paper2ParagraphAnalysis {
  index: number;
  text: string;
  isConclusionLike: boolean;
  validatedChains: number;
  singleStepReasons: number;
  hasTwoSidedContrast: boolean;
  proHasCausal: boolean;
  conHasCausal: boolean;
  hasOperationalMechanism: boolean;
  hasBottomLineImpact: boolean;
}

export interface Paper2CausalChainScan {
  validatedChains: number;
  singleStepReasons: number;
  matchedChains: string[];
  rejectedCostSpeedCount: number;
  paragraphsWithAnalysis: number;
  paragraphsWithValidatedChains: number;
  paragraphDetails: Paper2ParagraphAnalysis[];
}

function extractCausalSignalsFromText(lower: string): {
  causalSignals: Set<string>;
  linkHits: string[];
  verbMatches: string[];
  basicMarkerMatches: string[];
} {
  const linkHits = P2_CAUSAL_LINKS.filter((l) => lower.includes(l));
  const verbMatches = lower.match(P2_CAUSAL_VERBS_REGEX) || [];
  const basicMarkerMatches = BASIC_REASON_MARKERS.filter((m) =>
    new RegExp(`\\b${m.replace(/\s+/g, "\\s+")}\\b`, "i").test(lower)
  );
  const causalSignals = new Set<string>([
    ...linkHits,
    ...verbMatches.map((v) => v.toLowerCase().trim()),
    ...basicMarkerMatches,
  ]);
  return { causalSignals, linkHits, verbMatches, basicMarkerMatches };
}

function extractBusinessOutcomeHits(lower: string): {
  opHits: string[];
  impactHits: string[];
  allHits: string[];
} {
  const opHits = P2_OPERATIONAL_MECHANISMS.filter((term) =>
    new RegExp(`\\b${escapeRegExp(term).replace(/\s+/g, "\\s+")}\\b`, "i").test(lower)
  );
  const impactHits = P2_BUSINESS_IMPACTS.filter((term) =>
    new RegExp(`\\b${escapeRegExp(term).replace(/\s+/g, "\\s+")}\\b`, "i").test(lower)
  );
  return {
    opHits,
    impactHits,
    allHits: Array.from(new Set([...opHits, ...impactHits])),
  };
}

/**
 * Paper 2 AO3 Analysis Chain Detector:
 * Detects both intra-sentence and cross-sentence consecutive two-step cause-and-effect chains
 * (Causal/Consequence language in consecutive sentences/clauses + business outcome),
 * tracks per-paragraph operational/bottom-line depth & two-sided chains,
 * while rejecting bare cost/speed assertions (e.g. "booth fees incur high costs", "it is cheap and quick").
 */
export function scanPaper2CausalChains(answer: string): Paper2CausalChainScan {
  const paragraphs = splitEssayParagraphs(answer);

  let validatedChains = 0;
  let singleStepReasons = 0;
  let rejectedCostSpeedCount = 0;
  const matchedChains: string[] = [];
  const analysisParagraphIndices = new Set<number>();
  const validatedChainParagraphIndices = new Set<number>();
  const paragraphDetails: Paper2ParagraphAnalysis[] = [];

  const analyzeUnit = (
    unitText: string
  ): { isTwoStep: boolean; isSingleStep: boolean; matchedLink?: string; isBareCostSpeed: boolean } => {
    const lower = unitText.toLowerCase();
    const words = lower.split(/\s+/).filter(Boolean).length;
    if (words < 5) {
      return { isTwoStep: false, isSingleStep: false, isBareCostSpeed: false };
    }

    const { causalSignals, linkHits, verbMatches, basicMarkerMatches } =
      extractCausalSignalsFromText(lower);
    const { opHits, impactHits, allHits } = extractBusinessOutcomeHits(lower);

    const hasBareCostOrSpeedLanguage =
      /\b(high(?:er)? costs?|incurs?\s+(?:high\s+)?(?:booth|travel|setup|initial)?\s*costs?|booth fees?|cheap and quick|quick and cheap|fast and cheap|cheap(?:er)?|quick(?:ly|er)?|saves?\s+(?:time|money)|costs?\s+a\s+lot|very\s+expensive|expensive|time[\s-]+consuming|minimal\s+cost|low\s+cost)\b/i.test(
        lower
      );

    // Reject bare cost/speed statements without any causal step or operational/commercial consequence
    if (
      hasBareCostOrSpeedLanguage &&
      causalSignals.size === 0 &&
      opHits.length === 0 &&
      impactHits.length === 0
    ) {
      return { isTwoStep: false, isSingleStep: false, isBareCostSpeed: true };
    }

    const clauses = unitText
      .split(/[,;]+/)
      .map((c) => c.trim().toLowerCase())
      .filter((c) => c.split(/\s+/).length >= 3);
    const clausesWithCausal = clauses.filter(
      (c) => extractCausalSignalsFromText(c).causalSignals.size >= 1
    ).length;

    const totalCausalSteps = causalSignals.size;
    const hasOperationalToCommercialBridge = opHits.length >= 1 && impactHits.length >= 1;
    const hasMultiOutcomeChain =
      allHits.length >= 2 && totalCausalSteps >= 2 && words >= 12;
    const hasMultiClauseCausalChain =
      clausesWithCausal >= 2 && allHits.length >= 1 && totalCausalSteps >= 2 && words >= 12;

    if (
      totalCausalSteps >= 2 &&
      (hasOperationalToCommercialBridge || hasMultiOutcomeChain || hasMultiClauseCausalChain) &&
      words >= 12
    ) {
      return {
        isTwoStep: true,
        isSingleStep: false,
        matchedLink: linkHits[0] || verbMatches[0]?.toLowerCase() || basicMarkerMatches[0],
        isBareCostSpeed: false,
      };
    }

    // 1-step operational or commercial consequence (still excludes bare cost/speed with no causal reasoning)
    if (
      totalCausalSteps >= 1 &&
      (opHits.length >= 1 || impactHits.length >= 1) &&
      !(hasBareCostOrSpeedLanguage && totalCausalSteps <= 1 && opHits.length === 0 && impactHits.length === 0)
    ) {
      return {
        isTwoStep: false,
        isSingleStep: true,
        matchedLink: linkHits[0] || verbMatches[0]?.toLowerCase() || basicMarkerMatches[0],
        isBareCostSpeed: false,
      };
    }

    return {
      isTwoStep: false,
      isSingleStep: false,
      isBareCostSpeed: hasBareCostOrSpeedLanguage,
    };
  };

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const para = paragraphs[pIdx];
    const pLower = para.toLowerCase();
    const sentences = para
      .split(/(?<=[.!?])\s+|[;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const consumedIndices = new Set<number>();
    let paraValidatedChains = 0;
    let paraSingleStepReasons = 0;

    // First pass: check consecutive sentence pairs within each paragraph.
    // If two consecutive sentences BOTH contain causal/consequence language AND at least one
    // contains a business outcome (e.g. cost, output, orders, cash flow, liquidity, working capital,
    // overheads, failure, demand, profit, sales, competitors), count as 1 developed two-step causal chain.
    for (let i = 0; i < sentences.length - 1; i++) {
      if (consumedIndices.has(i) || consumedIndices.has(i + 1)) continue;

      const s1 = sentences[i];
      const s2 = sentences[i + 1];
      const s1Lower = s1.toLowerCase();
      const s2Lower = s2.toLowerCase();

      // Do not merge a Pro sentence with a contrasting Con sentence starting with "However, ..." / "On the other hand, ..."
      const s2StartsNewContrastSide =
        /^(?:however|on the other hand|conversely|nevertheless|nonetheless|in contrast|alternatively|still|yet)\b/i.test(
          s2
        );
      if (s2StartsNewContrastSide) continue;

      const sig1 = extractCausalSignalsFromText(s1Lower);
      const sig2 = extractCausalSignalsFromText(s2Lower);
      const out1 = extractBusinessOutcomeHits(s1Lower);
      const out2 = extractBusinessOutcomeHits(s2Lower);

      const bothContainCausalLanguage =
        sig1.causalSignals.size >= 1 && sig2.causalSignals.size >= 1;
      const hasOutcomeInPair = out1.allHits.length >= 1 || out2.allHits.length >= 1;

      if (bothContainCausalLanguage && hasOutcomeInPair) {
        validatedChains++;
        paraValidatedChains++;
        consumedIndices.add(i);
        consumedIndices.add(i + 1);
        analysisParagraphIndices.add(pIdx);
        validatedChainParagraphIndices.add(pIdx);
        const link =
          sig1.linkHits[0] ||
          sig2.linkHits[0] ||
          sig1.verbMatches[0]?.toLowerCase() ||
          sig2.verbMatches[0]?.toLowerCase() ||
          sig1.basicMarkerMatches[0] ||
          sig2.basicMarkerMatches[0];
        if (link) matchedChains.push(link);
        continue;
      }

      const continuesPrior =
        /^(?:this|which|as a result|consequently|therefore|in turn|thereby|thus|hence|meaning|it also|this also)\b/i.test(
          s2
        );
      if (continuesPrior) {
        const pairRes = analyzeUnit(`${s1} ${s2}`);
        if (pairRes.isTwoStep) {
          validatedChains++;
          paraValidatedChains++;
          consumedIndices.add(i);
          consumedIndices.add(i + 1);
          analysisParagraphIndices.add(pIdx);
          validatedChainParagraphIndices.add(pIdx);
          if (pairRes.matchedLink) matchedChains.push(pairRes.matchedLink);
        }
      }
    }

    // Second pass: evaluate remaining unconsumed individual sentences
    for (let i = 0; i < sentences.length; i++) {
      if (consumedIndices.has(i)) continue;
      const res = analyzeUnit(sentences[i]);
      if (res.isTwoStep) {
        validatedChains++;
        paraValidatedChains++;
        analysisParagraphIndices.add(pIdx);
        validatedChainParagraphIndices.add(pIdx);
        if (res.matchedLink) matchedChains.push(res.matchedLink);
      } else if (res.isSingleStep) {
        singleStepReasons++;
        paraSingleStepReasons++;
        analysisParagraphIndices.add(pIdx);
        if (res.matchedLink) matchedChains.push(res.matchedLink);
      } else if (res.isBareCostSpeed) {
        rejectedCostSpeedCount++;
      }
    }

    const isConclusionLike =
      pIdx === paragraphs.length - 1 &&
      paragraphs.length >= 3 &&
      /^(?:recommendation|conclusion|in conclusion|to conclude|overall|on balance|in summary|to sum up|i recommend|[\w\s&'.-]+?\s+should choose)\b/i.test(
        para
      );

    const contrastMatch = para.match(
      /\b(?:however|on the other hand|whereas|although|conversely|nevertheless|nonetheless|even though|in contrast|yet)\b/i
    );
    let hasTwoSidedContrast = false;
    let proHasCausal = false;
    let conHasCausal = false;
    if (contrastMatch && typeof contrastMatch.index === "number") {
      const proHalf = para.slice(0, contrastMatch.index).trim();
      const conHalf = para.slice(contrastMatch.index).trim();
      if (
        proHalf.split(/\s+/).filter(Boolean).length >= 6 &&
        conHalf.split(/\s+/).filter(Boolean).length >= 6
      ) {
        hasTwoSidedContrast = true;
        proHasCausal = extractCausalSignalsFromText(proHalf.toLowerCase()).causalSignals.size >= 1;
        conHasCausal = extractCausalSignalsFromText(conHalf.toLowerCase()).causalSignals.size >= 1;
      }
    }

    const { opHits } = extractBusinessOutcomeHits(pLower);
    const hasOperationalMechanism = opHits.length >= 1;
    const hasBottomLineImpact = BOTTOM_LINE_IMPACT_REGEX.test(pLower);

    paragraphDetails.push({
      index: pIdx,
      text: para,
      isConclusionLike,
      validatedChains: paraValidatedChains,
      singleStepReasons: paraSingleStepReasons,
      hasTwoSidedContrast,
      proHasCausal,
      conHasCausal,
      hasOperationalMechanism,
      hasBottomLineImpact,
    });
  }

  return {
    validatedChains,
    singleStepReasons,
    matchedChains: Array.from(new Set(matchedChains)),
    rejectedCostSpeedCount,
    paragraphsWithAnalysis: analysisParagraphIndices.size,
    paragraphsWithValidatedChains: validatedChainParagraphIndices.size,
    paragraphDetails,
  };
}

const JACCARD_STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "to", "of",
  "in", "for", "on", "with", "and", "or", "that", "this", "it", "its", "as", "by",
  "from", "can", "will", "would", "could", "should", "also", "which", "so", "they",
  "them", "their", "have", "has", "had", "into", "more", "than",
]);

function normalizeTokensForJaccard(sentence: string): Set<string> {
  const cleaned = sentence
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !JACCARD_STOPWORDS.has(w));
  return new Set(cleaned);
}

/**
 * Computes normalized Jaccard token similarity between two sentences.
 */
export function computeSentenceJaccardSimilarity(a: string, b: string): number {
  const setA = normalizeTokensForJaccard(a);
  const setB = normalizeTokensForJaccard(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const tok of setA) {
    if (setB.has(tok)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

/**
 * Anti-Double-Counting Guard:
 * Splits student answer into clauses/sentences and removes near-duplicate repetitions
 * (Jaccard token similarity > 0.70) so restating the same idea twice earns at most 1 AO1 mark.
 */
export function deduplicateRepeatedSentences(answer: string): {
  uniqueSentences: string[];
  deduplicatedText: string;
  duplicateCount: number;
  maxSimilarity: number;
} {
  const sentences = answer
    .split(/(?<=[.!?])\s+|[;\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);

  const uniqueSentences: string[] = [];
  let duplicateCount = 0;
  let maxSimilarity = 0;

  for (const s of sentences) {
    let isDuplicate = false;
    for (const prev of uniqueSentences) {
      const sim = computeSentenceJaccardSimilarity(s, prev);
      if (sim > maxSimilarity) maxSimilarity = sim;
      if (sim > 0.7) {
        isDuplicate = true;
        break;
      }
    }
    if (isDuplicate) {
      duplicateCount++;
    } else {
      uniqueSentences.push(s);
    }
  }

  return {
    uniqueSentences,
    deduplicatedText: uniqueSentences.join(". "),
    duplicateCount,
    maxSimilarity,
  };
}

/**
 * Rejects pure vague filler (e.g. "it saves money", "customers will be happy", "good for the business")
 * with no specific business mechanism so neither 0.8B nor 2B can award marks to fluff.
 */
export function isPureVagueFillerAnswer(answer: string): boolean {
  const lower = answer.toLowerCase().trim();
  if (!lower) return true;
  const words = lower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  if (words.length < 5) return true;

  const VAGUE_EXTRA = new Set([
    "save", "saves", "saving", "saved", "happy", "happier", "good", "bad", "nice",
    "easy", "easier", "fast", "faster", "cheap", "cheaper", "quick", "quicker",
    "thing", "things", "stuff", "lot", "lots", "very", "really", "always", "never",
    "everyone", "everything", "something", "anything", "help", "helps", "helpful",
    "useful", "important", "successful", "success", "work", "works", "working",
    "run", "runs", "running", "grow", "grows", "growing", "growth",
  ]);

  const specificWords = words.filter(
    (w) =>
      w.length >= 4 &&
      !GENERIC_FILLER_WORDS.has(w) &&
      !VAGUE_EXTRA.has(w)
  );

  // Accept valid economic paraphrases like "buying large quantities lowers cost per item"
  // ("buying", "large", "quantities", "item" = 4 specific words)
  if (specificWords.length >= 2) return false;

  // Reject if no specific mechanism/action vocabulary is present
  return true;
}

const AO3_CONNECTIVE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "because", regex: /\bbecause\b/i },
  { label: "since", regex: /\bsince\b/i },
  { label: "therefore", regex: /\btherefore\b/i },
  { label: "which leads to", regex: /\bwhich leads to\b/i },
  { label: "this leads to", regex: /\bthis leads to\b/i },
  { label: "leading to", regex: /\bleading to\b/i },
  { label: "resulting in", regex: /\bresulting in\b/i },
  { label: "results in", regex: /\bresults in\b/i },
  { label: "so that", regex: /\bso that\b/i },
  { label: "as a result", regex: /\bas a result\b/i },
  { label: "consequently", regex: /\bconsequently\b/i },
  { label: "this means", regex: /\bthis means\b/i },
  { label: "which means", regex: /\bwhich means\b/i },
  { label: "meaning that", regex: /\bmeaning that\b/i },
  { label: "could reduce", regex: /\bcould reduce\b/i },
  { label: "could cause", regex: /\bcould cause\b/i },
  { label: "making it", regex: /\bmaking it\b/i },
  { label: "increasing", regex: /\bincreasing\b/i },
  { label: "increases", regex: /\bincreases\b/i },
  { label: "reducing", regex: /\breducing\b/i },
  { label: "reduces", regex: /\breduces\b/i },
  { label: "lowering", regex: /\blowering\b/i },
  { label: "lowers", regex: /\blowers\b/i },
  { label: "raises", regex: /\braises\b/i },
  { label: "improves", regex: /\bimproves\b/i },
  { label: "prevents", regex: /\bprevents\b/i },
  { label: "avoids", regex: /\bavoids\b/i },
  { label: "preserves", regex: /\bpreserv(?:e|es|ing)\b/i },
  { label: "covers", regex: /\bcover(?:s|ing)?\b/i },
  { label: "worsens", regex: /\bworsen(?:s|ing)?\b/i },
  { label: "delay", regex: /\bdelay(?:s|ing)?\b/i },
  { label: "ensures", regex: /\bensur(?:e|es|ing)\b/i },
  { label: "enables", regex: /\benabl(?:e|es|ing)\b/i },
  { label: "allows", regex: /\ballow(?:s|ing)?\b/i },
  { label: "helping", regex: /\bhelp(?:s|ing)?\b/i },
  { label: "thereby", regex: /\bthereby\b/i },
];

const AO3_MECHANISM_TERMS = Array.from(
  new Set([
    ...P2_OPERATIONAL_MECHANISMS,
    ...P2_BUSINESS_IMPACTS,
    "cost per unit",
    "cost per item",
    "economies of scale",
    "cash inflow",
    "cash outflow",
    "brand loyalty",
    "repeat purchases",
    "market competitiveness",
    "production cost",
    "production costs",
    "fixed costs",
    "variable costs",
    "labor productivity",
    "labour productivity",
    "employee retention",
    "staff turnover",
    "debt burden",
    "interest payments",
    "capital expenditure",
    "customer base",
    "selling price",
    "added value",
  ])
);

/**
 * Causal Connectives Guardrail for AO3:
 * Requires BOTH an explanatory/causal connective ('because', 'since', 'therefore', 'which leads to',
 * 'resulting in', 'so that', 'as a result', 'ensures', 'allowing', 'helping', 'reducing', etc.)
 * AND a specific business mechanism/outcome (not vague filler or a simple list).
 */
export function hasAo3CausalConnectiveAndMechanism(text: string): {
  passed: boolean;
  connectivesFound: string[];
  mechanismsFound: string[];
} {
  const lower = text.toLowerCase();
  const connectivesFound: string[] = [];
  for (const c of AO3_CONNECTIVE_PATTERNS) {
    if (c.regex.test(lower)) connectivesFound.push(c.label);
  }
  const mechanismsFound: string[] = [];
  for (const m of AO3_MECHANISM_TERMS) {
    const reg = new RegExp(`\\b${escapeRegExp(m)}\\b`, "i");
    if (reg.test(lower)) mechanismsFound.push(m);
  }
  return {
    passed: connectivesFound.length >= 1 && mechanismsFound.length >= 1,
    connectivesFound,
    mechanismsFound,
  };
}

export interface DeterministicAo4Result {
  score: number;
  max: number;
  hasClearDecision: boolean;
  hasTwoSidedContrast: boolean;
  weighsBothSides: boolean;
  hasBecauseCaseJustification: boolean;
  explainsChosenOverAlternatives: boolean;
  feedback: string;
}

/**
 * Deterministic AO4 Evaluation Engine (Paper 1 8m [max 2] and Paper 2 12m [max 3]):
 * - Preserves AO1: 2, AO2: 3, AO3: 4, AO4: 3 for 12-mark questions.
 * - On 12m, inspects strictly the ENTIRE FINAL PARAGRAPH (including "Recommendation" heading & openers).
 * - Awards 2/3 or 3/3 when AO3 >= 2 and the final paragraph clearly chooses an option AND weighs
 *   trade-offs / rejects alternatives using comparative contrast words paired with case-study figures.
 * - Bare generic assertions ("it is the best way") score max 1/3; AO3 === 1 caps AO4 at 1/3; AO3 === 0 caps AO4 at 0.
 */
export function evaluateDeterministicAo4(opts: {
  answer: string;
  marks: 8 | 12;
  ao2Score: number;
  ao3Score: number;
  effectiveAppWords: string[];
  caseContext: string;
  finalParagraphOverride?: string;
}): DeterministicAo4Result {
  const { answer, marks, ao2Score, ao3Score, effectiveAppWords, caseContext, finalParagraphOverride } = opts;
  const max = marks === 12 ? 3 : 2;
  const finalParagraph =
    finalParagraphOverride !== undefined ? finalParagraphOverride.trim() : extractFinalParagraph(answer);
  const finalLower = finalParagraph.toLowerCase();
  const finalWords = finalParagraph ? finalParagraph.split(/\s+/).filter(Boolean).length : 0;

  const clearDecisionRegex =
    /\b(overall|i recommend|recommend(?:ation)?|the advantages outweigh|advantages outweigh|benefits outweigh|outweigh(?:s)?|should choose|should use|should select|should adopt|should invest|should focus|must choose|i choose|we choose|in conclusion|to conclude|on balance|is best|are best|best option|better option|better choice|preferable|most suitable|more suitable)\b/i;

  const twoSidedContrastRegex =
    /\b(however|on the other hand|whereas|although|meanwhile|despite|nevertheless|nonetheless|even though|in contrast|conversely|alternatively|while)\b/i;

  // Scope final recommendation & weighing checks strictly to finalParagraph (no spillover from body paragraphs)
  const decisionTarget = finalParagraph;
  const hasClearDecision = clearDecisionRegex.test(decisionTarget);
  const hasTwoSidedContrastInEssay = twoSidedContrastRegex.test(answer);
  const hasTwoSidedContrastInFinal = twoSidedContrastRegex.test(finalParagraph);

  // Weighing both sides: contrast + drawback/limitation + benefit/business impact in final paragraph ONLY
  const weighTarget = finalParagraph;
  const hasDrawbackTerms =
    /\b(cost\w*|expensive|too\s+expensive|too\s+costly|fee\w*|risk\w*|drawback\w*|disadvantage\w*|limitation\w*|short[\s-]+term|interest|debt|overdraft|training|burden|loss|strain|capital|delay\w*|time[\s-]+consuming|takes?\s+(?:longer|time)|lacks?|divert\w*|pulls?\s+away|dilut\w*|loss\s+of\s+control|shared\s+control)\b/i.test(
      weighTarget
    );
  const hasBenefitTerms =
    /\b(profit\w*|revenue\w*|sales|demand|cash\s*flow|cashflow|liquidity|working\s+capital|quality|defect\w*|rework|redesign\w*|brand|reputation|loyalty|customer\w*|retention|growth|survival|efficiency|productivity|long[\s-]+term|unit\s+cost\w*|specifications?|accurate|precision|prevents?|protects?|preserves?|covers?|output|orders)\b/i.test(
      weighTarget
    );
  const hasExplicitWeighingPhrase =
    /\b(outweigh\w*|offset\w*|greater than|more important than|even though|despite|although|however|on the other hand|whereas|meanwhile)\b/i.test(
      weighTarget
    ) ||
    (/\bshort[\s-]+term\b/i.test(weighTarget) && /\blong[\s-]+term\b/i.test(weighTarget)) ||
    /\bwhile\b[^.!?;]{4,110}\b(?:cost\w*|expensive|fee\w*|time|delay\w*|risk\w*|drawback\w*|disadvantage\w*|limit\w*|interest|overdraft|training|capital|burden|loss|strain|lacks?|dilut\w*)\b/i.test(
      weighTarget
    );

  const weighsBothSides =
    (hasTwoSidedContrastInFinal || hasExplicitWeighingPhrase) &&
    hasDrawbackTerms &&
    hasBenefitTerms;

  // Check justification with "because / since / given / as" linked to a case detail in the conclusion paragraph ONLY
  const hasCausalJustificationMarker =
    /\b(because|since|given\s+(?:that|bct|the|its|their|his|her|[A-Z][a-z]+)|as\s+(?:the|it|this|they|there|demand|sales|costs?|their|her|his))\b/i.test(
      weighTarget
    );
  const caseCheckInFinal = detectCaseContext(weighTarget, {
    validAppWords: effectiveAppWords,
    caseContext,
    ao2Max: max,
  });
  const hasNumberInFinal =
    /(?:\$\s*\d[\d,.]*(?:k|m|million)?|\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?:1\b|\b\d[\d,]*(?:\.\d+)?\s*(?:units?|bio-engineers?|engineers?|hours?|months?|years?|million)\b)/i.test(
      weighTarget
    );
  const hasCaseDetailInDecision =
    caseCheckInFinal.foundWords.length >= 1 || hasNumberInFinal || effectiveAppWords.length === 0;
  const hasBecauseCaseJustification = hasCausalJustificationMarker && hasCaseDetailInDecision;

  // On 12m, check whether final paragraph explains why chosen option is better than rejected alternatives
  const hasAltComparisonMarker =
    /\b(whereas|meanwhile|unlike|compared to|compared with|in contrast|rather than|instead of|other options?|other two|other methods?|other strategies?|alternatives?|rejected|less effective|worse|riskier|too expensive(?:\s+given)?|too costly(?:\s+given)?|too slow|too risky|better than|more effective than|lacks?)\b/i.test(
      finalLower
    );
  const hasAltReason =
    /\b(fail\w*|cannot|could not|would not|does not|do not|lacks?|inaccurate|bias\w*|demotivat\w*|delay\w*|risk\w*|debt|interest|overdraft|cash|loss|lose|damage\w*|erod\w*|squeez\w*|short[\s-]+term|too expensive|too costly|more expensive|higher cost|insufficient|limited|unreliable|worse|less effective|slower|dilut\w*|control|feedback)\b/i.test(
      finalLower
    );
  const explainsChosenOverAlternatives =
    hasAltComparisonMarker && (hasAltReason || hasCaseDetailInDecision);

  // Hard rule: no AO4 marks if AO3 === 0 (or no context on Paper 2)
  if (ao3Score === 0 || (marks === 12 && ao2Score === 0)) {
    return {
      score: 0,
      max,
      hasClearDecision,
      hasTwoSidedContrast: hasTwoSidedContrastInEssay,
      weighsBothSides,
      hasBecauseCaseJustification,
      explainsChosenOverAlternatives,
      feedback: `AO4 score: 0/${max} (Level 1 Gate: AO3 analysis and case application required before earning AO4 evaluation).`,
    };
  }

  const hasMitigationOrContingency = detectMitigationOrContingency(finalParagraph);

  if (marks === 8) {
    // Paper 1 8-mark: max 2
    // - 1/2: Two sides (adv + disadv) AND clear decision justified with 'because/since/as' in context
    // - 2/2: ONLY when conclusion ALSO mitigates/manages chosen option's main drawback or states contextual contingency
    if (
      weighsBothSides &&
      hasClearDecision &&
      hasBecauseCaseJustification &&
      hasMitigationOrContingency
    ) {
      return {
        score: 2,
        max: 2,
        hasClearDecision,
        hasTwoSidedContrast: hasTwoSidedContrastInEssay,
        weighsBothSides,
        hasBecauseCaseJustification,
        explainsChosenOverAlternatives,
        feedback:
          "Full evaluation marks (2/2): Weighed both sides, justified recommendation with 'because/since/as' in case context, and addressed how to mitigate/manage the main drawback or contingency.",
      };
    }
    if (
      hasClearDecision &&
      (hasTwoSidedContrastInEssay || weighsBothSides) &&
      hasBecauseCaseJustification
    ) {
      return {
        score: 1,
        max: 2,
        hasClearDecision,
        hasTwoSidedContrast: hasTwoSidedContrastInEssay,
        weighsBothSides,
        hasBecauseCaseJustification,
        explainsChosenOverAlternatives,
        feedback:
          "Strong evaluation (1/2): Weighed two sides and justified decision with 'because/since/as' in case context. To unlock 2/2 (8/8), explain how the business can mitigate/manage the chosen option's main drawback or state a contextual contingency ('provided that', 'depends on', 'to overcome').",
      };
    }
    if (hasClearDecision && (hasTwoSidedContrastInFinal || hasBecauseCaseJustification)) {
      return {
        score: 1,
        max: 2,
        hasClearDecision,
        hasTwoSidedContrast: hasTwoSidedContrastInFinal,
        weighsBothSides,
        hasBecauseCaseJustification,
        explainsChosenOverAlternatives,
        feedback:
          "Half evaluation (1/2): Decision or contrast detected in conclusion; weigh both sides, justify with 'because/since/as' in case context, AND add a mitigation/contingency for 2/2.",
      };
    }
    return {
      score: 0,
      max: 2,
      hasClearDecision,
      hasTwoSidedContrast: hasTwoSidedContrastInEssay,
      weighsBothSides,
      hasBecauseCaseJustification,
      explainsChosenOverAlternatives,
      feedback:
        "AO4 score: 0/2: Missing evaluative decision weighing two sides with a justified 'because/since/as' reason in context.",
    };
  }

  // Paper 2 12-mark: max 3 (scoped strictly to FINAL PARAGRAPH)
  // - 2/3: Clear recommendation weighing/rejecting alternatives with comparative contrast + case figures (once AO3 >= 2)
  // - 3/3: ONLY when Recommendation ALSO addresses how to mitigate/manage chosen option's main drawback or states a contextual contingency
  let rawScore = 0;
  let feedback = `AO4 score: 0/3: Missing evaluative judgment or two-sided contrast in final paragraph.`;

  if (
    hasClearDecision &&
    hasCaseDetailInDecision &&
    finalWords >= 16 &&
    weighsBothSides &&
    (explainsChosenOverAlternatives || hasBecauseCaseJustification) &&
    hasMitigationOrContingency
  ) {
    rawScore = 3;
    feedback =
      "Full evaluation marks (3/3): Final paragraph clearly chooses an option, weighs trade-offs and rejected alternatives with case figures, and addresses how to mitigate/manage the chosen option's main drawback or contingency.";
  } else if (
    hasClearDecision &&
    finalWords >= 12 &&
    (weighsBothSides ||
      explainsChosenOverAlternatives ||
      (hasTwoSidedContrastInFinal && hasCaseDetailInDecision) ||
      hasBecauseCaseJustification)
  ) {
    rawScore = 2;
    feedback =
      "Developed evaluation (2/3): Clear recommendation weighing/rejecting alternatives in case context. To unlock 3/3, also explain how to mitigate/manage the chosen option's main drawback in context or state a contextual condition ('provided that', 'depends on', 'to overcome').";
  } else if (hasClearDecision) {
    rawScore = 1;
    feedback =
      "Basic evaluation (1/3): Generic choice stated in final paragraph without weighing trade-offs or comparing alternatives with case figures.";
  } else if (hasTwoSidedContrastInEssay) {
    rawScore = 1;
    feedback =
      "Basic evaluation (1/3): Two-sided contrast noted; add a clear recommendation weighing alternatives in the final paragraph for 2–3/3.";
  }

  const finalScore = ao3Score === 1 ? Math.min(rawScore, 1) : rawScore;
  if (ao3Score === 1 && rawScore > 1) {
    feedback =
      "AO4 capped at 1/3 (Level 2 Gate): Develop multi-step AO3 analysis across options (AO3 >= 2) to unlock 2–3/3 AO4 evaluation.";
  }

  return {
    score: finalScore,
    max: 3,
    hasClearDecision,
    hasTwoSidedContrast: hasTwoSidedContrastInEssay,
    weighsBothSides,
    hasBecauseCaseJustification,
    explainsChosenOverAlternatives,
    feedback,
  };
}

export const evaluateAO4Deterministically = evaluateDeterministicAo4;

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
  "primary research", "secondary research", "qualitative", "quantitative", "sample", "bias",
  "competitiveness", "unit cost", "fixed overheads", "customer loyalty", "market share", "target market",
  "prototype", "cash",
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
 * Combines Qwen 3.5 (2B / 0.8B) boolean checklist evaluation with strict 0264 deterministic
 * AO2/AO3/AO4 verification so paraphrased understanding is credited fairly while vague filler,
 * repeated sentences, simple lists, and standalone company name-dropping are not over-scored.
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
  // Paper 1 8-mark responses with fewer than 2 paragraphs cannot bypass the strict 3/8 single-paragraph cap.
  const isPaper1EightMark = marks === 8 && rubric.ao4Max > 0;
  const rawParagraphCount = splitEssayParagraphs(answer).length;
  const isModelMatch =
    checkIsExactOrSubstantialModelAnswer(answer, modelAnswer) &&
    !(isPaper1EightMark && rawParagraphCount < 2);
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

  // 1. Strict Deterministic Cambridge Scans + Anti-Double-Counting Deduplication
  const dedup = deduplicateRepeatedSentences(answer);
  const textForAo1 = dedup.uniqueSentences.length > 0 ? dedup.deduplicatedText : answer;
  const singleRepeatedPointCap =
    dedup.duplicateCount > 0 &&
    dedup.uniqueSentences.length <= 1 &&
    (marks >= 4 || /\btwo\b/i.test(input.questionPrompt));
  const vagueFillerOnly = isPureVagueFillerAnswer(answer);
  const ao3Guardrail = hasAo3CausalConnectiveAndMechanism(answer);

  const knowledgePoints =
    input.indicativeKnowledgePoints && input.indicativeKnowledgePoints.length > 0
      ? input.indicativeKnowledgePoints
      : rubric.indicativeContent;
  const knowledgeEval = checkKnowledgePointMatches(textForAo1, knowledgePoints, modelAnswer);
  const syllabusTermCount = countSyllabusTerms(textForAo1.toLowerCase());
  const calcCheck = checkCalculationAccuracy(answer, input.questionPrompt, input.caseContext, modelAnswer);

  const appScan = { passed: appDetection.passed, foundWords: appDetection.foundWords };
  const requiresApp = effectiveAppWords.length > 0 && rubric.ao2Max > 0;
  const ao2CappedToZero = requiresApp && !appScan.passed;

  const requiresEval = Boolean(rubric.ao4Max > 0);
  const evalScan = requiresEval
    ? scanEvaluationKeywords(answer)
    : { passed: true, foundWords: [], judgmentCount: 0, qualifierCount: 0 };
  const causalScan = scanCausalAnalysis(answer);
  const paper2CausalScan = scanPaper2CausalChains(answer);

  const ruleNotes: string[] = [];
  if (requiresApp) {
    if (ao2CappedToZero) {
      ruleNotes.push(
        `[Application Rule] Capped to 0: None of the required context facts (${effectiveAppWords.slice(0, 5).join(", ")}) were detected in your response.`
      );
    } else {
      ruleNotes.push(
        `[Application Rule] Matched ${appScan.foundWords.length} case fact(s) [${appScan.foundWords.slice(0, 4).join(", ")}]${
          appScan.foundWords.length < 2 && rubric.ao2Max >= 2 ? " (need 2+ distinct case references for full AO2)" : ""
        }.`
      );
    }
  }
  if (singleRepeatedPointCap) {
    ruleNotes.push(
      "[Anti-Double-Counting Rule] Repeated point detected across sentences (similarity > 70%): capped at 1 AO1 mark for that idea."
    );
  }

  // Strict Paper 1 Part (d) 8-mark Paragraph-Isolated Scoring Helper:
  // Body Paragraph 1 (max 3: 1 K + 1 App + 1 An)
  // Body Paragraph 2 (max 3: 1 K + 1 App + 1 An, distinct from Paragraph 1 with Jaccard <= 0.70)
  // Conclusion Paragraph (max 2: AO4 Eval) -> Total max = 3 + 3 + 2 = 8 marks
  const computePaper1EightMarkIsolated = (checklist?: QwenChecklistResult) => {
    const paragraphs = splitEssayParagraphs(answer);
    const qwenAo1Raw = checklist
      ? [checklist.ao1_point1, checklist.ao1_point2, checklist.ao1_point3].filter(Boolean).length
      : 0;

    const isConclusionParagraph = (p: string, isLastOfThreePlus: boolean): boolean => {
      const trimmed = p.trim();
      if (!trimmed) return false;
      const startsWithConclusion =
        /^(?:recommendation|conclusion|in conclusion|to conclude|to sum up|in summary|overall|on balance|ultimately|i recommend|we recommend|therefore,\s*i\s+recommend|to evaluate|in evaluation)\b/i.test(
          trimmed
        );
      if (startsWithConclusion) return true;
      if (!isLastOfThreePlus) return false;
      const startsLikeBodyContinuation =
        /^(?:secondly|second|another|furthermore|in addition|moreover|point\s*2|advantage\s*2|disadvantage\s*2|on the other hand|however|alternatively)\b/i.test(
          trimmed
        );
      if (startsLikeBodyContinuation) return false;
      return /\b(overall|in conclusion|to conclude|on balance|recommend|should choose|should use|should select|best option|better option|best choice|better choice|preferable|advantages outweigh|benefits outweigh)\b/i.test(
        trimmed
      );
    };

    let bodyPara1 = "";
    let bodyPara2 = "";
    let conclusionPara = "";

    if (paragraphs.length === 1) {
      bodyPara1 = paragraphs[0];
    } else if (paragraphs.length === 2) {
      if (isConclusionParagraph(paragraphs[1], false)) {
        bodyPara1 = paragraphs[0];
        conclusionPara = paragraphs[1];
      } else {
        bodyPara1 = paragraphs[0];
        bodyPara2 = paragraphs[1];
      }
    } else if (paragraphs.length >= 3) {
      const lastPara = paragraphs[paragraphs.length - 1];
      if (isConclusionParagraph(lastPara, true)) {
        conclusionPara = lastPara;
        bodyPara1 = paragraphs[0];
        bodyPara2 = paragraphs[1];
      } else {
        bodyPara1 = paragraphs[0];
        bodyPara2 = paragraphs[1];
      }
    }

    const scoreBodyParagraph = (
      paraText: string,
      prevParaText: string | null,
      qwenAllowsK: boolean
    ): {
      k: 0 | 1;
      app: 0 | 1;
      an: 0 | 1;
      total: number;
      isDuplicateOfP1: boolean;
      foundAppWords: string[];
    } => {
      const trimmed = paraText.trim();
      if (!trimmed) {
        return { k: 0, app: 0, an: 0, total: 0, isDuplicateOfP1: false, foundAppWords: [] };
      }

      const paraWords = trimmed.split(/\s+/).filter(Boolean).length;
      const paraVague = isPureVagueFillerAnswer(trimmed);

      let isDuplicateOfP1 = false;
      if (prevParaText && prevParaText.trim()) {
        const paraJaccard = computeSentenceJaccardSimilarity(trimmed, prevParaText);
        const prevSents = prevParaText
          .split(/(?<=[.!?])\s+|[;\n]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 4);
        const curSents = trimmed
          .split(/(?<=[.!?])\s+|[;\n]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 4);
        const allSentsDuplicate =
          curSents.length > 0 &&
          prevSents.length > 0 &&
          curSents.every((cs) => prevSents.some((ps) => computeSentenceJaccardSimilarity(cs, ps) > 0.7));
        if (paraJaccard > 0.7 || allSentsDuplicate) {
          isDuplicateOfP1 = true;
        }
      }

      if (isDuplicateOfP1) {
        return { k: 0, app: 0, an: 0, total: 0, isDuplicateOfP1: true, foundAppWords: [] };
      }

      // Per-paragraph AO1 [K] (max 1)
      let k: 0 | 1 = 0;
      if (!paraVague && paraWords >= 6) {
        const pKnowledge = checkKnowledgePointMatches(trimmed, knowledgePoints, modelAnswer);
        const pTerms = countSyllabusTerms(trimmed.toLowerCase());
        const pCalc = checkCalculationAccuracy(trimmed, input.questionPrompt, input.caseContext, modelAnswer);
        const detK = pCalc.isCalculation
          ? pCalc.matchedOutputs >= 1 || pCalc.hasWorking
          : paraWords >= 8 &&
            (pKnowledge.matchedCount >= 1 || pKnowledge.domainOverlapCount >= 1 || pTerms >= 1);
        const llmK = qwenAllowsK && paraWords >= 6;
        if (detK || llmK) k = 1;
      }

      // Per-paragraph AO2 [App] (max 1, strictly isolated to this paragraph)
      let app: 0 | 1 = 0;
      let foundAppWords: string[] = [];
      if (k === 1 && rubric.ao2Max > 0) {
        if (requiresApp) {
          const pApp = detectCaseContext(trimmed, ao2ContextSet);
          foundAppWords = pApp.foundWords;
          if (pApp.foundWords.length >= 1 && paraWords >= 8) {
            app = 1;
          }
        } else if (paraWords >= 10) {
          app = 1;
        }
      }

      // Per-paragraph AO3 [An] (max 1, strictly isolated to this paragraph)
      let an: 0 | 1 = 0;
      if (k === 1 && rubric.ao3Max > 0) {
        const pGuard = hasAo3CausalConnectiveAndMechanism(trimmed);
        const pCausal = scanCausalAnalysis(trimmed);
        const p2Scan = scanPaper2CausalChains(trimmed);
        const hasCausalStep =
          p2Scan.validatedChains >= 1 ||
          p2Scan.singleStepReasons >= 1 ||
          pCausal.strongChains >= 1 ||
          pCausal.basicReasons >= 1;
        if (pGuard.passed && hasCausalStep && paraWords >= 12) {
          an = 1;
        }
      }

      return { k, app, an, total: k + app + an, isDuplicateOfP1: false, foundAppWords };
    };

    const p1 = scoreBodyParagraph(bodyPara1, null, qwenAo1Raw >= 1);
    const p2 = scoreBodyParagraph(bodyPara2, bodyPara1, qwenAo1Raw >= 2);

    const ao1Score = Math.min(rubric.ao1Max, p1.k + p2.k);
    const ao2Score = Math.min(rubric.ao2Max, p1.app + p2.app);
    const ao3Score = Math.min(rubric.ao3Max, p1.an + p2.an);

    let ao4Result: DeterministicAo4Result | null = null;
    let ao4Score = 0;
    if (conclusionPara && ao1Score > 0) {
      ao4Result = evaluateDeterministicAo4({
        answer,
        marks: 8,
        ao2Score,
        ao3Score,
        effectiveAppWords,
        caseContext: input.caseContext,
        finalParagraphOverride: conclusionPara,
      });
      ao4Score = Math.min(rubric.ao4Max, ao4Result.score);
    }

    const formatBodyTags = (res: { k: 0 | 1; app: 0 | 1; an: 0 | 1 }) => {
      const tags: string[] = [];
      if (res.k) tags.push("K");
      if (res.app) tags.push("App");
      if (res.an) tags.push("An");
      return tags.join(" + ");
    };

    const p1Note =
      p1.total > 0
        ? `Paragraph 1: ${p1.total}/3 [${formatBodyTags(p1)}]`
        : "Paragraph 1: 0/3 (missing syllabus point/context/analysis)";
    const p2Note = !bodyPara2.trim()
      ? "Paragraph 2: 0/3 (missing second paragraph/point)"
      : p2.isDuplicateOfP1
      ? "Paragraph 2: 0/3 (repeated point from Paragraph 1)"
      : p2.total > 0
      ? `Paragraph 2: ${p2.total}/3 [${formatBodyTags(p2)}]`
      : "Paragraph 2: 0/3 (missing second distinct point)";
    const concNote = !conclusionPara.trim()
      ? "Conclusion: 0/2 (missing evaluation)"
      : ao4Score > 0
      ? `Conclusion: ${ao4Score}/2 [Eval]`
      : "Conclusion: 0/2 (missing justified decision in context)";

    const totalScore = ao1Score + ao2Score + ao3Score + ao4Score;
    const paragraphSummaryLine = `${p1Note} · ${p2Note} · ${concNote} → Total: ${totalScore}/8`;

    return {
      finalAo1: ao1Score,
      finalAo2: ao2Score,
      finalAo3: ao3Score,
      finalAo4: ao4Score,
      ao4Result,
      paragraphBreakdown: {
        p1,
        p2,
        hasBodyPara2: Boolean(bodyPara2.trim()),
        hasConclusionPara: Boolean(conclusionPara.trim()),
        summaryLine: paragraphSummaryLine,
      },
    };
  };

  // Computes Paper 1 AO1-AO4 scores combining calibrated Qwen checklist (paraphrase-aware)
  // with deterministic AO2 case matching, AO3 connective+mechanism guardrail, and deterministic AO4.
  const computeCalibratedPaper1Scores = (checklist?: QwenChecklistResult) => {
    if (isPaper1EightMark) {
      return computePaper1EightMarkIsolated(checklist);
    }

    const hasMarkSchemeHit = knowledgeEval.matchedCount >= 1 || knowledgeEval.domainOverlapCount >= 2;
    const promptLower = input.questionPrompt.toLowerCase();
    const nonPromptAppWords = appScan.foundWords.filter(
      (w) => /\d/.test(w) || !promptLower.includes(w.toLowerCase())
    );

    const qwenAo1Raw = checklist
      ? [checklist.ao1_point1, checklist.ao1_point2, checklist.ao1_point3].filter(Boolean).length
      : 0;
    const qwenAo3Raw = checklist
      ? [checklist.ao3_chain1, checklist.ao3_chain2, checklist.ao3_chain3].filter(Boolean).length
      : 0;

    // --- AO1 (Knowledge, max 2) ---
    let ao1Score = 0;
    if (rubric.ao1Max > 0) {
      if (calcCheck.isCalculation) {
        if (calcCheck.expectedOutputs > 0) {
          ao1Score =
            calcCheck.matchedOutputs >= calcCheck.expectedOutputs
              ? rubric.ao1Max
              : calcCheck.matchedOutputs >= 1 || calcCheck.hasWorking
              ? Math.max(1, Math.min(rubric.ao1Max, Math.round(rubric.ao1Max * 0.5)))
              : 0;
        } else {
          ao1Score = calcCheck.hasWorking ? Math.max(1, Math.round(rubric.ao1Max * 0.5)) : 0;
        }
      } else if (vagueFillerOnly) {
        ao1Score = 0;
      } else {
        // Deterministic baseline floor/target
        let detAo1 = 0;
        if (marks <= 2) {
          if (
            (knowledgeEval.isFullMatch && wordCount >= 7) ||
            (knowledgeEval.matchedCount >= 1 && knowledgeEval.domainOverlapCount >= 2 && wordCount >= 8) ||
            (knowledgeEval.domainOverlapCount >= 2 && syllabusTermCount >= 2 && wordCount >= 10)
          ) {
            detAo1 = rubric.ao1Max;
          } else if (
            hasMarkSchemeHit ||
            (knowledgeEval.domainOverlapCount >= 1 && wordCount >= 5) ||
            (syllabusTermCount >= 1 && wordCount >= 5)
          ) {
            detAo1 = Math.min(rubric.ao1Max, Math.max(1, Math.round(rubric.ao1Max * 0.5)));
          }
        } else {
          const minWordsFullAo1 = marks >= 8 ? 30 : marks >= 6 ? 24 : 15;
          if (
            knowledgeEval.matchedCount >= 2 ||
            (knowledgeEval.isFullMatch && wordCount >= minWordsFullAo1) ||
            (knowledgeEval.matchedCount >= 1 &&
              knowledgeEval.domainOverlapCount >= 4 &&
              syllabusTermCount >= 2 &&
              wordCount >= minWordsFullAo1) ||
            (syllabusTermCount >= 3 && wordCount >= minWordsFullAo1)
          ) {
            detAo1 = rubric.ao1Max;
          } else if (
            (hasMarkSchemeHit && wordCount >= 8) ||
            (syllabusTermCount >= 2 && wordCount >= 10) ||
            (knowledgeEval.domainOverlapCount >= 1 && syllabusTermCount >= 1 && wordCount >= 10)
          ) {
            detAo1 = Math.min(rubric.ao1Max, Math.max(1, Math.round(rubric.ao1Max * 0.5)));
          }
        }

        // Paraphrase-friendly Qwen checklist integration (capped by length & anti-double-counting)
        let llmAo1 = 0;
        if (checklist) {
          if (marks <= 2) {
            llmAo1 =
              qwenAo1Raw >= 2 && wordCount >= 7
                ? rubric.ao1Max
                : qwenAo1Raw >= 1 && wordCount >= 5
                ? Math.min(rubric.ao1Max, 1)
                : 0;
          } else {
            llmAo1 =
              qwenAo1Raw >= 2 && wordCount >= 14 && dedup.uniqueSentences.length >= 2
                ? rubric.ao1Max
                : qwenAo1Raw >= 1 && wordCount >= 6
                ? Math.min(rubric.ao1Max, 1)
                : 0;
          }
        }

        ao1Score = Math.min(rubric.ao1Max, Math.max(detAo1, llmAo1));
        if (singleRepeatedPointCap) {
          ao1Score = Math.min(ao1Score, 1);
        }
      }
    }

    const onTopic = ao1Score > 0;

    // --- AO2 (Application, max 2 on Paper 1, max 3 on 12m) ---
    let ao2Score = 0;
    if (rubric.ao2Max > 0 && onTopic && !ao2CappedToZero) {
      if (requiresApp) {
        const minWordsFullAo2 = marks >= 8 ? 32 : marks >= 6 ? 26 : 18;
        if (rubric.ao2Max >= 3 && nonPromptAppWords.length >= 3 && wordCount >= 45) {
          ao2Score = rubric.ao2Max;
        } else if (nonPromptAppWords.length >= 2 && wordCount >= minWordsFullAo2) {
          ao2Score = Math.min(rubric.ao2Max, 2);
        } else if (appScan.foundWords.length >= 1 && wordCount >= 10) {
          ao2Score = Math.min(rubric.ao2Max, 1);
        }
      } else {
        ao2Score = wordCount >= 24 ? rubric.ao2Max : wordCount >= 12 ? 1 : 0;
      }
    }

    // --- AO3 (Analysis, max 2 on Paper 1, max 4 on 12m) — guarded by causal connective + business mechanism ---
    let ao3Score = 0;
    if (rubric.ao3Max > 0 && onTopic && ao3Guardrail.passed) {
      const twoStep = paper2CausalScan.validatedChains;
      const singleStep = paper2CausalScan.singleStepReasons;

      if (rubric.ao3Max >= 4) {
        const optionParas = paper2CausalScan.paragraphDetails.filter((p) => !p.isConclusionLike);
        const optionParasForCheck = optionParas.length >= 2 ? optionParas : paper2CausalScan.paragraphDetails;
        const allOptionParasTwoSidedChains =
          optionParasForCheck.length >= 2 &&
          optionParasForCheck.every(
            (p) => p.hasTwoSidedContrast && p.proHasCausal && p.conHasCausal && p.validatedChains >= 1
          );
        const optValidated = optionParasForCheck.reduce((s, p) => s + p.validatedChains, 0);
        const optSingle = optionParasForCheck.reduce((s, p) => s + p.singleStepReasons, 0);
        const optParaWithAnalysis = optionParasForCheck.filter(
          (p) => p.validatedChains > 0 || p.singleStepReasons > 0
        ).length;
        const finalHasMitigation = detectMitigationOrContingency(extractFinalParagraph(answer));

        if (allOptionParasTwoSidedChains && finalHasMitigation && wordCount >= 60) {
          ao3Score = 4;
        } else if (
          ((optSingle >= 4 && optParaWithAnalysis >= 2) ||
            (optValidated >= 1 && (optSingle >= 1 || optParaWithAnalysis >= 2 || qwenAo3Raw >= 2)) ||
            (twoStep >= 1 && wordCount >= 45)) &&
          wordCount >= 42
        ) {
          ao3Score = 3;
        } else if (twoStep >= 1 || singleStep >= 2 || (qwenAo3Raw >= 1 && singleStep >= 1)) {
          ao3Score = 2;
        } else if (singleStep >= 1 || causalScan.basicReasons >= 1) {
          ao3Score = 1;
        }
      } else {
        const minWordsFullAo3 = marks >= 8 ? 32 : 28;
        const totalReasoningSignals =
          Math.max(twoStep, causalScan.strongChains) * 2 +
          Math.max(singleStep, causalScan.basicReasons);
        const detFullAo3 =
          (twoStep >= 1 ||
            singleStep >= 3 ||
            causalScan.strongChains >= 2 ||
            (causalScan.strongChains >= 1 && causalScan.basicReasons >= 2)) &&
          wordCount >= minWordsFullAo3;
        const llmFullAo3 =
          qwenAo3Raw >= 2 &&
          wordCount >= minWordsFullAo3 &&
          dedup.uniqueSentences.length >= 2 &&
          causalScan.strongChains + causalScan.basicReasons + singleStep + twoStep >= 2;

        if (detFullAo3 || llmFullAo3) {
          ao3Score = rubric.ao3Max;
        } else if (totalReasoningSignals >= 1 || qwenAo3Raw >= 1) {
          if (wordCount >= 14) {
            ao3Score = Math.min(rubric.ao3Max, 1);
          }
        }
      }
    }

    // --- AO4 (Evaluation, max 2 on Paper 1 8m, max 3 on 12m) — Deterministic Regex + Context ---
    let ao4Result: DeterministicAo4Result | null = null;
    let ao4Score = 0;
    if (rubric.ao4Max > 0 && onTopic && wordCount >= 28) {
      ao4Result = evaluateDeterministicAo4({
        answer,
        marks: marks >= 12 ? 12 : 8,
        ao2Score,
        ao3Score,
        effectiveAppWords,
        caseContext: input.caseContext,
      });
      ao4Score = Math.min(rubric.ao4Max, ao4Result.score);
    }

    return {
      finalAo1: ao1Score,
      finalAo2: ao2Score,
      finalAo3: ao3Score,
      finalAo4: ao4Score,
      ao4Result,
      paragraphBreakdown: null as null | {
        p1: { k: 0 | 1; app: 0 | 1; an: 0 | 1; total: number; isDuplicateOfP1: boolean; foundAppWords: string[] };
        p2: { k: 0 | 1; app: 0 | 1; an: 0 | 1; total: number; isDuplicateOfP1: boolean; foundAppWords: string[] };
        hasBodyPara2: boolean;
        hasConclusionPara: boolean;
        summaryLine: string;
      },
    };
  };

  // Build concise rule audit notes for AO4 once score is known
  const finalizeRuleEnforcement = (finalAo4: number, ao4Result: DeterministicAo4Result | null): RuleEnforcementResult => {
    const notes = [...ruleNotes];
    const ao4CappedToZero = requiresEval && finalAo4 === 0;
    if (requiresEval) {
      if (ao4CappedToZero) {
        notes.push(
          ao4Result?.feedback ||
            "[Evaluation Rule] Capped to 0: No evaluative decision or two-sided contrast with AO3 reasoning detected."
        );
      } else {
        notes.push(
          ao4Result?.feedback ||
            `[Evaluation Rule] Evaluative phrasing detected [${evalScan.foundWords.slice(0, 3).join(", ")}].`
        );
      }
    }
    if (rubric.ao3Max > 0 && !ao3Guardrail.passed) {
      notes.push(
        "[Analysis Guardrail] AO3 = 0: Needs an explanatory connective ('because', 'therefore', 'which leads to', 'resulting in', 'reducing', etc.) linked to a business mechanism."
      );
    }
    return {
      appWordsRequired: effectiveAppWords || [],
      appWordsFound: appScan.foundWords,
      appWordsPassed: appScan.passed,
      ao2CappedToZero,
      evalWordRequired: requiresEval,
      evalWordsFound: evalScan.foundWords,
      evalWordPassed: finalAo4 > 0 || evalScan.passed,
      ao4CappedToZero,
      ruleNotes: notes,
    };
  };

  // 2. AI Interpretation Pass (Qwen 3.5 2B / 0.8B via WebLLM if loaded)
  if (webllmEngine) {
    try {
      // Send ONLY concise mark scheme bullets (NO long case stem or full model answer)
      const markSchemeBullets: string[] = [];
      if (knowledgePoints && knowledgePoints.length > 0) {
        markSchemeBullets.push(`- Knowledge (AO1 max ${rubric.ao1Max}): ${knowledgePoints.join("; ")}`);
      } else if (rubric.indicativeContent?.length) {
        markSchemeBullets.push(`- Knowledge (AO1 max ${rubric.ao1Max}): ${rubric.indicativeContent.join("; ")}`);
      }
      if (rubric.ao3Max > 0) {
        markSchemeBullets.push(`- Analysis (AO3 max ${rubric.ao3Max}): Explain cause-and-effect using 'because -> therefore -> business impact'.`);
      }

      const llmResult = await evaluateEssayWebLLM({
        essayText: answer,
        examQuestion: input.questionPrompt,
        markScheme: markSchemeBullets.join("\n") || `Marks: ${marks}`,
        maxMarks: marks,
        engine: webllmEngine,
      });

      const { finalAo1, finalAo2, finalAo3, finalAo4, ao4Result, paragraphBreakdown } =
        computeCalibratedPaper1Scores(llmResult.checklist);
      const totalScore = Math.min(marks, finalAo1 + finalAo2 + finalAo3 + finalAo4);
      const percentage = marks > 0 ? Math.round((totalScore / marks) * 100) : 0;
      const ruleEnforcement = finalizeRuleEnforcement(finalAo4, ao4Result);

      const strengths: string[] = [];
      const improvements: string[] = [];

      if (finalAo1 >= rubric.ao1Max && rubric.ao1Max > 0) {
        strengths.push(llmResult.checklist?.strength || "Accurate Cambridge syllabus knowledge demonstrated.");
      } else if (finalAo1 > 0) {
        strengths.push(llmResult.checklist?.strength || "Relevant syllabus knowledge shown.");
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
        strengths.push("Decision or two-sided contrast attempted.");
      }

      if (strengths.length === 0) {
        strengths.push("Attempted a response under exam conditions.");
      }

      if (paragraphBreakdown && !paragraphBreakdown.hasBodyPara2) {
        improvements.push(
          "Write a separate Body Paragraph 2 with a second distinct point, case application, and causal analysis (each body paragraph is capped at 3/3: 1 K + 1 App + 1 An)."
        );
      } else if (paragraphBreakdown && paragraphBreakdown.p2.isDuplicateOfP1) {
        improvements.push(
          "Body Paragraph 2 repeated Paragraph 1; introduce a distinct second point for up to +3 marks."
        );
      }
      if (rubric.ao1Max > 0 && finalAo1 < rubric.ao1Max) {
        improvements.push(
          llmResult.checklist?.improvement ||
            (marks <= 2
              ? "Give a complete definition or two distinct points matching the mark scheme."
              : "State two distinct syllabus concepts in separate body paragraphs without repeating the same idea.")
        );
      }
      if (rubric.ao2Max > 0 && finalAo2 === 0) {
        improvements.push(
          `Application is 0/${rubric.ao2Max}: integrate specific case details such as ${effectiveAppWords?.slice(0, 4).join(", ") || "named figures/products"} (do not rely solely on the company name).`
        );
      } else if (rubric.ao2Max > 0 && finalAo2 < rubric.ao2Max) {
        improvements.push(
          `Apply distinct case facts (${effectiveAppWords?.slice(0, 4).join(", ") || "specific figures"}) in BOTH body paragraphs for full ${rubric.ao2Max}/${rubric.ao2Max} AO2.`
        );
      }
      if (rubric.ao3Max > 0 && finalAo3 < rubric.ao3Max) {
        improvements.push("Develop causal chains ('because -> therefore -> business impact') in each body paragraph.");
      }
      if (rubric.ao4Max > 0 && finalAo4 < rubric.ao4Max) {
        improvements.push(
          paragraphBreakdown && !paragraphBreakdown.hasConclusionPara
            ? "Add a separate final Conclusion paragraph justifying your choice in case context (1/2) and mitigating the main drawback (2/2)."
            : ao4Result?.feedback ||
              "Weigh both sides and justify your final decision with 'because/since/as' linked to a case detail for 2/2 AO4."
        );
      }

      let ao4FeedbackText = "Not assessed for this mark tier.";
      if (rubric.ao4Max > 0) {
        ao4FeedbackText =
          paragraphBreakdown && !paragraphBreakdown.hasConclusionPara
            ? "AO4 score: 0/2 (no separate Conclusion paragraph detected)."
            : ao4Result?.feedback ||
              `AO4 score: ${finalAo4}/${rubric.ao4Max}. Needs a justified decision weighing both sides in case context.`;
      }

      const activeModelShortLabel =
        webllmEngine?.tier
          ? getActiveQwenConfig(webllmEngine.tier).shortLabel
          : getActiveQwenConfig().shortLabel;
      let examinerNotes = paragraphBreakdown
        ? `[${activeModelShortLabel} Calibrated 0264 Examiner] ${paragraphBreakdown.summaryLine}`
        : `[${activeModelShortLabel} Calibrated 0264 Examiner] Awarded ${totalScore}/${marks} marks (${percentage}%).`;
      if (!paragraphBreakdown) {
        if (finalAo1 === 0) {
          examinerNotes += " Key syllabus knowledge points from the mark scheme were missing.";
        }
        if (ao2CappedToZero) {
          examinerNotes += " AO2 Application capped at 0 (no concrete case facts found beyond company name).";
        }
        if (rubric.ao4Max > 0 && finalAo4 === 0) {
          examinerNotes += " AO4 Evaluation scored 0 (no justified decision or two-sided contrast).";
        }
        if (llmResult.checklist?.improvement && totalScore < marks) {
          examinerNotes += ` Next step: ${llmResult.checklist.improvement}`;
        }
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
                ? `Partial knowledge (${finalAo1}/${rubric.ao1Max}): ${singleRepeatedPointCap ? "Repeated point counted once; add a second distinct idea." : "Develop two distinct syllabus points."}`
                : llmResult.checklist?.strength || "Full mark scheme knowledge points demonstrated.",
          },
          ao2: {
            score: finalAo2,
            max: rubric.ao2Max,
            feedback:
              rubric.ao2Max === 0
                ? "Not assessed for this mark tier."
                : finalAo2 === 0
                ? `0/${rubric.ao2Max}: No concrete case application facts detected.`
                : finalAo2 < rubric.ao2Max
                ? `Partial application (${finalAo2}/${rubric.ao2Max}): Matched [${appScan.foundWords.slice(0, 2).join(", ")}]; apply 2+ case details.`
                : `Strong application (${finalAo2}/${rubric.ao2Max}): Applied case context [${appScan.foundWords.slice(0, 3).join(", ")}].`,
          },
          ao3: {
            score: finalAo3,
            max: rubric.ao3Max,
            feedback:
              rubric.ao3Max === 0
                ? "Not assessed for this mark tier."
                : finalAo3 === 0
                ? `0/${rubric.ao3Max}: Lacks explanatory connectives ('because', 'therefore', 'which leads to') with a business mechanism.`
                : finalAo3 < rubric.ao3Max
                ? `Partial analysis (${finalAo3}/${rubric.ao3Max}): Extend causal chains across both points.`
                : "Developed multi-step cause-and-effect reasoning.",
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

  // 3. Instant CIE 0264 Senior Examiner (uses exact same calibrated Paper 1 engine)
  const { finalAo1, finalAo2, finalAo3, finalAo4, ao4Result, paragraphBreakdown } =
    computeCalibratedPaper1Scores();
  const totalScore = Math.min(marks, finalAo1 + finalAo2 + finalAo3 + finalAo4);
  const percentage = marks > 0 ? Math.round((totalScore / marks) * 100) : 0;
  const ruleEnforcement = finalizeRuleEnforcement(finalAo4, ao4Result);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (finalAo1 >= rubric.ao1Max && rubric.ao1Max > 0) strengths.push("Accurately covered required 0264 mark scheme knowledge points.");
  else if (finalAo1 > 0) strengths.push("Identified relevant syllabus concept(s).");

  if (finalAo2 >= rubric.ao2Max && rubric.ao2Max > 0) strengths.push(`Directly integrated case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`);
  else if (finalAo2 > 0) strengths.push(`Referenced case context (${appScan.foundWords.slice(0, 2).join(", ")}).`);

  if (finalAo3 >= rubric.ao3Max && rubric.ao3Max > 0) strengths.push("Developed clear multi-step cause-and-effect chains.");
  else if (finalAo3 > 0) strengths.push("Included basic causal explanation.");

  if (finalAo4 >= rubric.ao4Max && rubric.ao4Max > 0) strengths.push("Delivered a balanced, justified evaluative conclusion in context.");
  else if (finalAo4 > 0) strengths.push("Attempted an evaluative decision or contrast.");

  if (strengths.length === 0) strengths.push("Submitted an exam response, though key mark scheme criteria were missed.");

  if (paragraphBreakdown && !paragraphBreakdown.hasBodyPara2) {
    improvements.push(
      "Write a separate Body Paragraph 2 with a second distinct point, case application, and causal analysis (each body paragraph is capped at 3/3: 1 K + 1 App + 1 An)."
    );
  } else if (paragraphBreakdown && paragraphBreakdown.p2.isDuplicateOfP1) {
    improvements.push(
      "Body Paragraph 2 repeated Paragraph 1; introduce a distinct second point for up to +3 marks."
    );
  }
  if (rubric.ao1Max > 0 && finalAo1 < rubric.ao1Max) {
    improvements.push("Address all required syllabus knowledge points across separate body paragraphs matching the 0264 mark scheme.");
  }
  if (rubric.ao2Max > 0 && finalAo2 < rubric.ao2Max) {
    improvements.push(
      finalAo2 === 0
        ? `Rule Cap: Application is 0/${rubric.ao2Max}. Cite case facts such as: ${effectiveAppWords?.slice(0, 4).join(", ") || "named figures/products"} (not just the company name).`
        : `Apply distinct case references (${effectiveAppWords?.slice(0, 4).join(", ") || "figures"}) in each body paragraph for full AO2.`
    );
  }
  if (rubric.ao3Max > 0 && finalAo3 < rubric.ao3Max) {
    improvements.push("Extend causal analytical chains using 'because -> therefore -> business impact' inside each body paragraph.");
  }
  if (rubric.ao4Max > 0 && finalAo4 < rubric.ao4Max) {
    improvements.push(
      paragraphBreakdown && !paragraphBreakdown.hasConclusionPara
        ? "Add a separate final Conclusion paragraph justifying your choice in case context (1/2) and mitigating the main drawback (2/2)."
        : ao4Result?.feedback ||
          "Weigh both sides and justify your final decision with 'because/since/as' linked to a case detail for 2/2 AO4."
    );
  }

  let examinerNotes = paragraphBreakdown
    ? `[Cambridge 0264 Calibrated Examiner] ${paragraphBreakdown.summaryLine}`
    : `[Cambridge 0264 Calibrated Examiner] Awarded ${totalScore}/${marks} marks (${percentage}%). `;
  if (!paragraphBreakdown) {
    if (ao2CappedToZero) examinerNotes += "AO2 was capped at 0 because concrete case facts were missing. ";
    if (rubric.ao4Max > 0 && finalAo4 === 0) examinerNotes += "AO4 scored 0 because no justified evaluative judgment or two-sided contrast was demonstrated. ";
    if (percentage >= 85) examinerNotes += "Excellent response demonstrating Grade A* examination mastery.";
    else if (percentage >= 65) examinerNotes += "Strong response demonstrating solid Grade B/A technique.";
    else if (percentage >= 45) examinerNotes += "Developing response; address missing AO criteria above to reach higher bands.";
    else examinerNotes += "Below target standard; review the mark scheme points and model answer carefully.";
  }

  const breakdown: AssessmentObjectivesBreakdown = {
    ao1: {
      score: finalAo1,
      max: rubric.ao1Max,
      feedback:
        finalAo1 === 0
          ? `0/${rubric.ao1Max}: Insufficient syllabus knowledge matching mark scheme.`
          : finalAo1 < rubric.ao1Max
          ? `Partial knowledge (${finalAo1}/${rubric.ao1Max}): ${singleRepeatedPointCap || paragraphBreakdown?.p2.isDuplicateOfP1 ? "Repeated point counted once; add a second distinct point." : "Cover all required mark scheme points across separate body paragraphs."}`
          : "Full 0264 mark scheme knowledge points demonstrated.",
    },
    ao2: {
      score: finalAo2,
      max: rubric.ao2Max,
      feedback:
        rubric.ao2Max === 0
          ? "Not assessed for this mark tier."
          : finalAo2 === 0
          ? `0/${rubric.ao2Max}: No concrete case study context applied.`
          : finalAo2 < rubric.ao2Max
          ? `Partial application (${finalAo2}/${rubric.ao2Max}): Referenced [${appScan.foundWords.slice(0, 2).join(", ")}]; include case details in each body paragraph.`
          : `Explicitly applied to case study facts (${appScan.foundWords.slice(0, 3).join(", ")}).`,
    },
    ao3: {
      score: finalAo3,
      max: rubric.ao3Max,
      feedback:
        rubric.ao3Max === 0
          ? "Not assessed for this mark tier."
          : finalAo3 === 0
          ? `0/${rubric.ao3Max}: Lacks explanatory connectives ('because', 'therefore', 'which leads to') with a business mechanism.`
          : finalAo3 < rubric.ao3Max
          ? `Partial analysis (${finalAo3}/${rubric.ao3Max}): Deepen causal chains inside each body paragraph.`
          : "Clear multi-step cause-and-effect analysis linking decisions to commercial outcomes.",
    },
    ao4: {
      score: finalAo4,
      max: rubric.ao4Max,
      feedback:
        rubric.ao4Max === 0
          ? "Not assessed for this mark tier."
          : paragraphBreakdown && !paragraphBreakdown.hasConclusionPara
          ? "AO4 score: 0/2 (no separate Conclusion paragraph detected)."
          : ao4Result?.feedback || `AO4 score: ${finalAo4}/${rubric.ao4Max}.`,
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

function formatPaper2MarkSchemeBullets(markScheme: any): string {
  if (!markScheme || typeof markScheme !== "object") {
    return String(markScheme || "");
  }
  const bullets: string[] = [];
  for (const [key, val] of Object.entries(markScheme)) {
    const cleanKey = key.replace(/_/g, " ");
    if (Array.isArray(val) && val.length > 0) {
      bullets.push(`- ${cleanKey}: ${val.join("; ")}`);
    } else if (typeof val === "string" && val.trim()) {
      bullets.push(`- ${cleanKey}: ${val.trim()}`);
    }
  }
  return bullets.length > 0 ? bullets.join("\n") : JSON.stringify(markScheme);
}

/**
 * Calibrated Cambridge 0264 / 0450 Paper 2 Case Study Examiner (Local Qwen 3.5 2B / 0.8B Lite)
 * - 12-mark Part (b): AO1 max 2, AO2 max 3, AO3 max 4, AO4 max 3 (Level 1 / Level 2 / Level 3)
 * - 8-mark Part (a): AO1 max 2, AO2 max 2, AO3 max 4 (no AO4, Level 1 / Level 2 / Level 3)
 */
export async function evaluatePaper2Answer(
  input: Paper2EvaluatorInput
): Promise<Paper2EvaluationResult> {
  const { questionNumber, questionText, markValue, markScheme, modelAnswer, validAppWords, studentAnswer, caseMainStem, webllmEngine } = input;
  const answer = studentAnswer.trim();

  const ao1Max = 2;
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
  const causalScan = scanCausalAnalysis(answer);
  const paper2CausalScan = scanPaper2CausalChains(answer);
  const ao3Guardrail = hasAo3CausalConnectiveAndMechanism(answer);
  const dedup = deduplicateRepeatedSentences(answer);
  const textForAo1 = dedup.uniqueSentences.length > 0 ? dedup.deduplicatedText : answer;
  const singleRepeatedPointCap = dedup.duplicateCount > 0 && dedup.uniqueSentences.length <= 1;
  const vagueFillerOnly = isPureVagueFillerAnswer(answer);

  const p2WordCount = answer ? answer.split(/\s+/).length : 0;

  if (p2WordCount < 10) {
    return {
      totalScore: 0,
      maxMarks: markValue,
      level: "Level 0 (0 marks)",
      levelDescription: "Response too brief to earn credit under Cambridge 0264 mark scheme criteria.",
      percentage: 0,
      aoBreakdown: {
        ao1: { score: 0, max: ao1Max, feedback: "Under 10 words; insufficient knowledge demonstrated." },
        ao2: { score: 0, max: ao2Max, feedback: "No case context applied." },
        ao3: { score: 0, max: ao3Max, feedback: "No analysis developed." },
        ...(markValue === 12 ? { ao4: { score: 0, max: ao4Max, feedback: "No evaluative judgment or conclusion." } } : {}),
      },
      strengths: [],
      improvements: ["Write a developed response referencing specific details from the case study and Appendices."],
      examinerNotes: `Level 0: 0/${markValue} — Response is below minimum examinable standard. Requirement to Reach Level 3: ${
        markValue === 12
          ? "Demonstrate syllabus knowledge (AO1 >= 2), consistent case application (AO2 >= 2), developed causal chains (AO3 >= 3), and a balanced, justified final recommendation (AO4 >= 2)."
          : "Explain two clear points in case context with developed 'because -> therefore' causal chains."
      }`,
      isAiEvaluated: false,
      appWordsFound: [],
      evaluatedAt: new Date().toISOString(),
    };
  }

  // Exact or >=85% reproduction of official model answer
  const isModelMatch = checkIsExactOrSubstantialModelAnswer(answer, modelAnswer);
  if (isModelMatch) {
    const levelName = markValue === 12 ? "Level 3 (9–12 marks)" : "Level 3 (7–8 marks)";
    return {
      totalScore: markValue,
      maxMarks: markValue,
      level: levelName,
      levelDescription:
        markValue === 12
          ? "Supported Evaluation & Recommendation — exemplary Cambridge standard."
          : "Developed Contextual Analysis — exemplary Cambridge standard.",
      percentage: 100,
      aoBreakdown: {
        ao1: { score: ao1Max, max: ao1Max, feedback: "Exemplar syllabus knowledge and concept accuracy." },
        ao2: { score: ao2Max, max: ao2Max, feedback: `Seamlessly contextualised to case facts (${effectiveAppWords.slice(0, 3).join(", ")}).` },
        ao3: { score: ao3Max, max: ao3Max, feedback: "Comprehensive multi-step cause-and-effect reasoning." },
        ...(markValue === 12 ? { ao4: { score: ao4Max, max: ao4Max, feedback: "Fully justified and balanced final recommendation outweighing alternatives." } } : {}),
      },
      strengths: ["Direct match with official Cambridge Mark Scheme Model Answer.", "Full mastery of all assessment objectives."],
      improvements: ["Maintain this concise exam technique under timed conditions."],
      examinerNotes: `Level 3: ${markValue}/${markValue} — ${
        markValue === 12 ? "Supported Evaluation & Recommendation" : "Developed Contextual Analysis"
      }. Exemplar Cambridge Model Answer standard.`,
      isAiEvaluated: false,
      appWordsFound: effectiveAppWords,
      evaluatedAt: new Date().toISOString(),
    };
  }

  const msKps: string[] = Array.isArray(markScheme?.knowledge_max_2) ? markScheme.knowledge_max_2 : [];
  const knowledgeEval = checkKnowledgePointMatches(textForAo1, msKps, modelAnswer);
  const syllabusTermCount = countSyllabusTerms(textForAo1.toLowerCase());
  const calcCheck = checkCalculationAccuracy(
    answer,
    questionText,
    caseMainStem,
    modelAnswer,
    JSON.stringify(markScheme || {})
  );

  // Calibrated Cambridge 0264 / 0450 Level-of-Response Band Engine
  const computePaper2Scores = (checklist?: QwenChecklistResult) => {
    const qwenAo1Raw = checklist
      ? [checklist.ao1_point1, checklist.ao1_point2, checklist.ao1_point3].filter(Boolean).length
      : 0;
    const qwenAo3Raw = checklist
      ? [checklist.ao3_chain1, checklist.ao3_chain2, checklist.ao3_chain3].filter(Boolean).length
      : 0;

    // --- AO1 (max 2) ---
    let ao1Score = 0;
    if (calcCheck.isCalculation && calcCheck.expectedOutputs > 0) {
      ao1Score =
        calcCheck.matchedOutputs >= calcCheck.expectedOutputs
          ? 2
          : calcCheck.matchedOutputs >= 1 || calcCheck.hasWorking
          ? 1
          : 0;
    } else if (!vagueFillerOnly) {
      let detAo1 = 0;
      if (
        p2WordCount >= 30 &&
        (knowledgeEval.isFullMatch ||
          (knowledgeEval.domainOverlapCount >= 4 && syllabusTermCount >= 2) ||
          (syllabusTermCount >= 3 && knowledgeEval.domainOverlapCount >= 2))
      ) {
        detAo1 = 2;
      } else if (
        p2WordCount >= 12 &&
        (knowledgeEval.matchedCount >= 1 || knowledgeEval.domainOverlapCount >= 2 || syllabusTermCount >= 2)
      ) {
        detAo1 = 1;
      }

      let llmAo1 = 0;
      if (checklist) {
        llmAo1 =
          qwenAo1Raw >= 2 && p2WordCount >= 22 && dedup.uniqueSentences.length >= 2
            ? 2
            : qwenAo1Raw >= 1 && p2WordCount >= 10
            ? 1
            : 0;
      }

      ao1Score = Math.min(2, Math.max(detAo1, llmAo1));
      if (singleRepeatedPointCap) {
        ao1Score = Math.min(ao1Score, 1);
      }
    }

    const onTopic = ao1Score > 0;

    // --- AO2 (max 3 for 12m, max 2 for 8m; company names excluded) ---
    let ao2Score = 0;
    if (onTopic && effectiveAppWords.length > 0 && appScan.passed) {
      if (ao2Max >= 3 && appScan.foundWords.length >= 3 && p2WordCount >= 40) {
        ao2Score = 3;
      } else if (appScan.foundWords.length >= 2 && p2WordCount >= 28) {
        ao2Score = Math.min(ao2Max, 2);
      } else {
        ao2Score = 1;
      }
    } else if (onTopic && effectiveAppWords.length === 0) {
      ao2Score = p2WordCount >= 45 ? ao2Max : 1;
    }

    // --- AO3 (max 4) — Causal Connective + Business Mechanism + Top-Band Calibration ---
    let ao3Score = 0;
    if (onTopic && ao3Guardrail.passed) {
      const twoStep = paper2CausalScan.validatedChains;
      const singleStep = paper2CausalScan.singleStepReasons;

      if (markValue === 12) {
        const optionParas = paper2CausalScan.paragraphDetails.filter((p) => !p.isConclusionLike);
        const optionParasForCheck =
          optionParas.length >= 2 ? optionParas : paper2CausalScan.paragraphDetails;
        const allOptionParasTwoSidedChains =
          optionParasForCheck.length >= 2 &&
          optionParasForCheck.every(
            (p) => p.hasTwoSidedContrast && p.proHasCausal && p.conHasCausal && p.validatedChains >= 1
          );
        const optValidated = optionParasForCheck.reduce((s, p) => s + p.validatedChains, 0);
        const optSingle = optionParasForCheck.reduce((s, p) => s + p.singleStepReasons, 0);
        const optParaWithAnalysis = optionParasForCheck.filter(
          (p) => p.validatedChains > 0 || p.singleStepReasons > 0
        ).length;
        const finalHasMitigation = detectMitigationOrContingency(extractFinalParagraph(answer));

        if (allOptionParasTwoSidedChains && finalHasMitigation && p2WordCount >= 65) {
          ao3Score = 4;
        } else if (
          ((optSingle >= 4 && optParaWithAnalysis >= 2) ||
            (optValidated >= 1 && (optSingle >= 1 || optParaWithAnalysis >= 2 || qwenAo3Raw >= 2)) ||
            (twoStep >= 1 && (singleStep >= 1 || paper2CausalScan.paragraphsWithAnalysis >= 2))) &&
          p2WordCount >= 45
        ) {
          ao3Score = 3;
        } else if (
          (twoStep >= 1 && p2WordCount >= 28) ||
          (singleStep >= 2 && p2WordCount >= 30) ||
          (qwenAo3Raw >= 1 && p2WordCount >= 30 && singleStep >= 1)
        ) {
          ao3Score = 2;
        } else if ((singleStep >= 1 || causalScan.basicReasons >= 1) && p2WordCount >= 18) {
          ao3Score = 1;
        }
      } else {
        // 8-mark Part (a): two explained contextual points
        // - 3/4 (7/8): two distinct factors applied with causal chains (mechanism -> operational effect)
        // - 4/4 (8/8): BOTH factors contain multi-step chains tracing action -> operational mechanism -> explicit bottom-line impact grounded in case figures
        const strong = Math.max(twoStep, causalScan.strongChains);
        const reason = Math.max(singleStep, causalScan.basicReasons);

        const paraCaseMatch = (text: string): boolean => {
          const hasNumericFigure =
            /(?:\$\s*\d[\d,.]*(?:k|m|million)?|\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?:1\b|\b\d[\d,]*(?:\.\d+)?\s*(?:units?|bio-engineers?|engineers?|hours?|months?|years?|million|workers?|employees?|staff)\b)/i.test(
              text
            );
          if (hasNumericFigure) return true;
          if (effectiveAppWords.length === 0) return false;
          return (
            detectCaseContext(text, {
              validAppWords,
              caseContext: caseMainStem,
              ao2Max,
            }).foundWords.length >= 1
          );
        };

        const fullBottomLineParagraphs = paper2CausalScan.paragraphDetails.filter(
          (p) =>
            p.validatedChains >= 1 &&
            p.hasOperationalMechanism &&
            p.hasBottomLineImpact &&
            paraCaseMatch(p.text)
        ).length;

        if (fullBottomLineParagraphs >= 2 && twoStep >= 2 && p2WordCount >= 48) {
          ao3Score = 4;
        } else if (
          ((twoStep >= 1 || singleStep >= 3 || strong >= 2) && p2WordCount >= 30) ||
          (qwenAo3Raw >= 2 && p2WordCount >= 35 && (strong >= 1 || reason >= 2))
        ) {
          ao3Score = 3;
        } else if (
          ((reason >= 2 || strong >= 1) && p2WordCount >= 22) ||
          (qwenAo3Raw >= 1 && p2WordCount >= 24)
        ) {
          ao3Score = 2;
        } else if (p2WordCount >= 14 && (reason >= 1 || knowledgeEval.domainOverlapCount >= 2)) {
          ao3Score = 1;
        }
      }
    }

    // --- AO4 (max 3 for 12m only; deterministic final-paragraph evaluator) ---
    let ao4Result: DeterministicAo4Result | null = null;
    let ao4Score = 0;
    if (markValue === 12 && onTopic && p2WordCount >= 28) {
      ao4Result = evaluateDeterministicAo4({
        answer,
        marks: 12,
        ao2Score,
        ao3Score,
        effectiveAppWords,
        caseContext: caseMainStem,
      });
      ao4Score = ao4Result.score;
    }

    // --- Official Cambridge Level Band Gating ---
    let totalScore = 0;
    let levelBand = "";
    let bandTitle = "";
    let levelDescription = "";
    let requirementToLevel3 = "";

    if (markValue === 12) {
      // 12-mark Level 1 / Level 2 / Level 3 Gating (AO1:2, AO2:3, AO3:4, AO4:3):
      if (ao3Score === 0 || ao2Score === 0 || ao1Score === 0 || ao3Score < 2) {
        // Level 1 (1–4 marks — Limited / Descriptive)
        ao4Score = 0;
        const rawL1 = ao1Score + ao2Score + ao3Score;
        totalScore = Math.min(4, Math.max(onTopic ? 1 : 0, rawL1));
        if (ao1Score + ao2Score + ao3Score > totalScore) {
          ao3Score = Math.max(0, totalScore - ao1Score - ao2Score);
          if (ao1Score + ao2Score > totalScore) {
            ao2Score = Math.max(0, totalScore - ao1Score);
          }
        }
        levelBand = "Level 1 (1–4 marks)";
        bandTitle = "Limited / Descriptive";
        levelDescription = "Basic syllabus statements with missing/limited case context or no developed causal chains.";
        const missing: string[] = [];
        if (ao2Score === 0) missing.push("apply concrete case facts/figures (AO2)");
        if (ao3Score < 2) missing.push("develop 'because -> therefore' causal chains (AO3 >= 2 for Level 2, >= 3 for Level 3)");
        missing.push("add a two-sided comparison and justified final recommendation in context (AO4 >= 2)");
        requirementToLevel3 = `Requirement to Reach Level 3: ${missing.join("; ")}.`;
      } else if (!(ao1Score >= 2 && ao2Score >= 2 && ao3Score >= 3 && ao4Score >= 2)) {
        // Level 2 (5–8 marks — Developed Analysis in Context)
        // Cap total at 8/12 maximum when any Level 3 criterion is missing (e.g. AO4 < 2 or AO3 < 3).
        // Preserve AO4 >= 2 when AO3 >= 2 by trimming AO2 before touching AO4.
        const rawL2 = ao1Score + ao2Score + ao3Score + ao4Score;
        totalScore = Math.min(8, Math.max(5, rawL2));
        if (ao1Score + ao2Score + ao3Score + ao4Score > 8) {
          let excess = ao1Score + ao2Score + ao3Score + ao4Score - 8;
          if (ao3Score >= 2 && ao4Score >= 2 && ao2Score > 2) {
            const trimAo2 = Math.min(excess, ao2Score - 2);
            ao2Score -= trimAo2;
            excess -= trimAo2;
          }
          if (excess > 0 && ao3Score >= 3 && ao4Score === 0) {
            const trimAo3 = Math.min(excess, ao3Score - 2);
            ao3Score -= trimAo3;
            excess -= trimAo3;
          }
          if (excess > 0) {
            const minAo4 = ao3Score >= 2 && ao4Score >= 2 ? 2 : 0;
            const trimAo4 = Math.min(excess, Math.max(0, ao4Score - minAo4));
            ao4Score -= trimAo4;
            excess -= trimAo4;
          }
          if (excess > 0) {
            ao2Score = Math.max(1, ao2Score - excess);
          }
        }
        levelBand = "Level 2 (5–8 marks)";
        bandTitle = "Developed Analysis in Context";
        levelDescription =
          "Developed causal analysis applied to the case context, but missing full Level 3 supported evaluation or breadth.";
        const missing: string[] = [];
        if (ao1Score < 2) missing.push("cover 2 distinct syllabus concepts (AO1 = 2/2)");
        if (ao2Score < 2) missing.push("apply 2+ distinct case details (AO2 >= 2/3)");
        if (ao3Score < 3) missing.push("develop two-step causal chains across options (AO3 >= 3/4)");
        if (ao4Score < 2) {
          missing.push(
            "add a two-sided comparison and a justified final recommendation with case figures (AO4 >= 2/3)"
          );
        }
        requirementToLevel3 = `Requirement to Reach Level 3: ${missing.join("; ")}.`;
      } else {
        // Level 3 (9–12 marks — Supported Evaluation & Recommendation)
        // AO1 (max 2) + AO2 (max 3) + AO3 (max 4) + AO4 (max 3) naturally yields 9–12.
        const rawL3 = ao1Score + ao2Score + ao3Score + ao4Score;
        totalScore = Math.min(12, Math.max(9, rawL3));
        levelBand = "Level 3 (9–12 marks)";
        bandTitle = "Supported Evaluation & Recommendation";
        levelDescription =
          ao4Score === 3
            ? "Developed multi-option causal analysis in context with a justified recommendation explaining why the chosen option outweighs rejected alternatives."
            : "Developed analysis in context with two-sided comparison and justified final recommendation.";
        requirementToLevel3 =
          totalScore < 12
            ? "To reach 12/12: Ensure 3/3 AO2, 4/4 AO3 across options, and 3/3 AO4 weighing trade-offs and rejected alternatives with case figures."
            : "Full Level 3 Cambridge standard achieved.";
      }
    } else {
      // 8-mark Part (a) Level 1 / Level 2 / Level 3 Gating:
      if (ao2Score === 0 || ao3Score === 0 || ao1Score === 0) {
        // Level 1 (1–3 marks — Limited Identification)
        const rawL1 = ao1Score + ao2Score + ao3Score;
        totalScore = Math.min(3, Math.max(onTopic ? 1 : 0, rawL1));
        if (ao1Score + ao2Score + ao3Score > totalScore) {
          ao3Score = Math.max(0, totalScore - ao1Score - ao2Score);
          if (ao1Score + ao2Score > totalScore) {
            ao2Score = Math.max(0, totalScore - ao1Score);
          }
        }
        levelBand = "Level 1 (1–3 marks)";
        bandTitle = "Limited Identification";
        levelDescription = "Simple identification with missing case context or no causal explanation.";
        const missing: string[] = [];
        if (ao2Score < 2) missing.push("integrate 2+ concrete case details (AO2 = 2/2)");
        if (ao3Score < 3) missing.push("develop two-step 'because -> therefore' chains (AO3 >= 3/4)");
        requirementToLevel3 = `Requirement to Reach Level 3: ${missing.join("; ")}.`;
      } else if (!(ao1Score >= 2 && ao2Score >= 2 && ao3Score >= 3)) {
        // Level 2 (4–6 marks — Applied Explanation)
        const rawL2 = ao1Score + ao2Score + ao3Score;
        totalScore = Math.min(6, Math.max(4, rawL2));
        if (ao1Score + ao2Score + ao3Score > 6) {
          ao3Score = Math.max(1, 6 - ao1Score - ao2Score);
        }
        levelBand = "Level 2 (4–6 marks)";
        bandTitle = "Applied Explanation";
        levelDescription = "Applied to the business context with some causal explanation.";
        const missing: string[] = [];
        if (ao1Score < 2) missing.push("state 2 distinct syllabus points (AO1 = 2/2)");
        if (ao2Score < 2) missing.push("apply 2+ concrete case facts (AO2 = 2/2)");
        if (ao3Score < 3) missing.push("extend causal reasoning on both points (AO3 >= 3/4)");
        requirementToLevel3 = `Requirement to Reach Level 3: ${missing.join("; ")}.`;
      } else {
        // Level 3 (7–8 marks — Developed Contextual Analysis)
        totalScore = Math.min(8, Math.max(7, ao1Score + ao2Score + ao3Score));
        levelBand = "Level 3 (7–8 marks)";
        bandTitle = "Developed Contextual Analysis";
        levelDescription =
          "Two clearly explained points with developed causal chains consistently applied to the case.";
        requirementToLevel3 =
          totalScore < 8
            ? "To reach 8/8: Extend multi-step causal links on both points to achieve 4/4 AO3."
            : "Full Level 3 Cambridge standard achieved.";
      }
    }

    const levelNumberMatch = levelBand.match(/Level\s+(\d)/);
    const levelLabelShort = `Level ${levelNumberMatch ? levelNumberMatch[1] : "1"}: ${totalScore}/${markValue} — ${bandTitle}`;

    return {
      ao1Score,
      ao2Score,
      ao3Score,
      ao4Score,
      ao4Result,
      totalScore,
      levelBand,
      levelLabelShort,
      levelDescription,
      requirementToLevel3,
    };
  };

  // Helper to assemble final Paper2EvaluationResult consistently for both AI and Fallback paths
  const buildPaper2Result = (
    computed: ReturnType<typeof computePaper2Scores>,
    isAi: boolean,
    checklist?: QwenChecklistResult
  ): Paper2EvaluationResult => {
    const {
      ao1Score,
      ao2Score,
      ao3Score,
      ao4Score,
      ao4Result,
      totalScore,
      levelBand,
      levelLabelShort,
      levelDescription,
      requirementToLevel3,
    } = computed;

    const strengths: string[] = [];
    if (ao1Score >= 2) strengths.push(checklist?.strength || "Accurate identification of syllabus concepts.");
    else if (ao1Score === 1) strengths.push(checklist?.strength || "Identified a relevant syllabus point.");
    if (ao2Score >= 2) strengths.push(`Consistently applied case context (${appScan.foundWords.slice(0, 3).join(", ")}).`);
    else if (ao2Score === 1) strengths.push(`Referenced case fact (${appScan.foundWords.slice(0, 2).join(", ")}).`);
    if (ao3Score >= 3) strengths.push("Developed cause-and-effect analytical chains.");
    else if (ao3Score >= 1) strengths.push("Included some causal reasoning.");
    if (markValue === 12 && ao4Score >= 2) strengths.push("Included reasoned evaluation and judgment.");
    if (strengths.length === 0) strengths.push("Engaged with the question prompt.");

    const improvements: string[] = [];
    if (ao1Score < 2) {
      improvements.push(
        checklist?.improvement || "Demonstrate two distinct Cambridge syllabus concepts aligned to the mark scheme."
      );
    }
    if (ao2Score === 0) {
      improvements.push(
        `Include specific case facts/figures such as: ${effectiveAppWords.slice(0, 4).join(", ") || "figures from Appendices 1–3"} (company names alone do not score AO2).`
      );
    } else if (ao2Score < ao2Max) {
      improvements.push(`Cite ${ao2Max >= 3 ? "3+" : "2+"} distinct figures or concrete facts from the case study & Appendices for full ${ao2Max}/${ao2Max} AO2.`);
    }
    if (ao3Score < 3) {
      improvements.push(
        checklist?.improvement ||
          "Build 'because -> therefore -> business impact' chains per point (impact on profit, cash flow, defects, or sales)."
      );
    } else if (ao3Score < 4) {
      improvements.push("Extend developed causal chains across all points for full 4/4 AO3.");
    }
    if (markValue === 12 && ao4Score < ao4Max) {
      improvements.push(
        ao4Result?.feedback ||
          "In your final paragraph, weigh both sides, justify your recommendation with case details, and explain why rejected alternatives are worse."
      );
    }

    const prefix = isAi && webllmEngine
      ? `[${getActiveQwenConfig(webllmEngine.tier).shortLabel} Calibrated 0264 Examiner]`
      : "[Cambridge 0264 Calibrated Examiner]";

    const examinerNotes = `${prefix} ${levelLabelShort}. ${requirementToLevel3}`;

    return {
      totalScore,
      maxMarks: markValue,
      level: levelBand,
      levelDescription,
      percentage: Math.round((totalScore / markValue) * 100),
      aoBreakdown: {
        ao1: {
          score: ao1Score,
          max: ao1Max,
          feedback:
            ao1Score === 0
              ? "0/2: Syllabus knowledge did not match the 0264 mark scheme."
              : ao1Score === 1
              ? `1/2: ${singleRepeatedPointCap ? "Repeated idea counted once; add a second distinct concept." : "Basic knowledge shown; add a second syllabus point."}`
              : checklist?.strength || "2/2: Business concepts accurately demonstrated.",
        },
        ao2: {
          score: ao2Score,
          max: ao2Max,
          feedback:
            ao2Score === 0
              ? `0/${ao2Max}: No concrete case study facts detected (company name-dropping alone does not earn AO2).`
              : ao2Score < ao2Max
              ? `Partial application (${ao2Score}/${ao2Max}): Matched [${appScan.foundWords.slice(0, 2).join(", ")}]; cite ${ao2Max >= 3 ? "3+" : "2+"} case details for ${ao2Max}/${ao2Max}.`
              : `${ao2Max}/${ao2Max}: Applied concrete case facts (${appScan.foundWords.slice(0, 3).join(", ")}).`,
        },
        ao3: {
          score: ao3Score,
          max: ao3Max,
          feedback:
            ao3Score === 0
              ? "0/4: Lacks explanatory connectives ('because', 'therefore', 'which leads to') with a business mechanism."
              : ao3Score < 3
              ? `Developing analysis (${ao3Score}/4): ${paper2CausalScan.validatedChains} two-step chain(s), ${paper2CausalScan.singleStepReasons} single-step reason(s); trace operational effect to profit/cash flow/sales.`
              : `Developed causal analysis (${ao3Score}/4): ${paper2CausalScan.validatedChains} two-step chain(s), ${paper2CausalScan.singleStepReasons} single-step reason(s).`,
        },
        ...(markValue === 12
          ? {
              ao4: {
                score: ao4Score,
                max: ao4Max,
                feedback:
                  ao4Result?.feedback ||
                  `AO4 score: ${ao4Score}/${ao4Max}.`,
              },
            }
          : {}),
      },
      strengths,
      improvements: improvements.length > 0 ? improvements : ["Maintain precise focus on Appendices 1–3."],
      examinerNotes,
      isAiEvaluated: isAi,
      appWordsFound: appScan.foundWords,
      evaluatedAt: new Date().toISOString(),
    };
  };

  // 1. Try Qwen 3.5 (2B / 0.8B Lite) Local AI Evaluation if engine available
  // Sends ONLY questionText, markValue, short markScheme bullets, and studentAnswer (NO long case stem).
  if (webllmEngine) {
    try {
      const userPrompt = buildChecklistUserPrompt({
        questionText: `${questionNumber ? `${questionNumber}: ` : ""}${questionText}`,
        markValue,
        markSchemeText: formatPaper2MarkSchemeBullets(markScheme),
        studentAnswer: answer,
      });

      const raw = await runQwenChatCompletion({
        engine: webllmEngine,
        systemPrompt: CALIBRATED_CAMBRIDGE_SYSTEM_PROMPT,
        userPrompt,
        maxNewTokens: 260,
      });

      if (raw && raw.trim()) {
        const checklist = parseChecklistResponse(raw);
        const computed = computePaper2Scores(checklist);
        return buildPaper2Result(computed, true, checklist);
      }
    } catch (aiErr) {
      console.warn("Local Qwen evaluation error, falling back to deterministic examiner:", aiErr);
    }
  }

  // 2. Deterministic Cambridge 0264 Senior Examiner Fallback (exact same Band descriptors)
  const fallbackComputed = computePaper2Scores();
  return buildPaper2Result(fallbackComputed, false);
}
