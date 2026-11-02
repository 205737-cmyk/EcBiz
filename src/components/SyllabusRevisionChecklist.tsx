"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  SYLLABUS_SECTIONS,
  ECONS_SYLLABUS_SECTIONS,
  SyllabusSection,
  SyllabusTopic,
} from "../lib/data/syllabus-topics";
import {
  loadRevisedTopics,
  saveRevisedTopics,
  loadSyllabusRatings,
  saveSyllabusRatings,
  setSyllabusRating,
  SyllabusPointRating,
  SyllabusRatingsMap,
} from "../lib/cookies";
import { GLOSSARY_TERMS } from "../lib/data/glossary";
import {
  Check,
  RotateCcw,
  ArrowRight,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Brain,
  HelpCircle,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  BookOpen,
} from "lucide-react";

interface SubPointItem {
  id: string; // e.g. "1.1::Factors of Production"
  topicCode: string; // e.g. "1.1"
  topicTitle: string;
  sectionCode: string;
  sectionTitle: string;
  concept: string;
  subject: "business" | "econs";
}

interface SyllabusRevisionChecklistProps {
  onSelectTopicForPractice?: (subject: "business" | "econs", sectionCode: string, topicCode: string) => void;
  initialSubject?: "business" | "econs";
  className?: string;
}

export function SyllabusRevisionChecklist({
  onSelectTopicForPractice,
  initialSubject = "business",
  className = "",
}: SyllabusRevisionChecklistProps) {
  const [activeSubject, setActiveSubject] = useState<"business" | "econs">(initialSubject);
  const [revisedTopicCodes, setRevisedTopicCodes] = useState<string[]>([]);
  const [ratings, setRatings] = useState<SyllabusRatingsMap>({});
  const [filterRating, setFilterRating] = useState<"all" | "hard" | "moderate" | "easy" | "unrated">("all");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    "1": true,
    "2": true,
    "3": false,
    "4": false,
    "5": false,
    "6": false,
    "E1": true,
    "E2": true,
  });

  // Active Recall Drill Modal / Card State
  const [drillTarget, setDrillTarget] = useState<{
    tier: "hard" | "moderate" | "easy" | "all";
    currentIndex: number;
    points: SubPointItem[];
  } | null>(null);

  const [drillAnswer, setDrillAnswer] = useState<string>("");
  const [showMarkScheme, setShowMarkScheme] = useState<boolean>(false);

  // Load revised topics and sub-point ratings on mount
  useEffect(() => {
    setRevisedTopicCodes(loadRevisedTopics());
    setRatings(loadSyllabusRatings());
  }, []);

  const currentSections: SyllabusSection[] = useMemo(() => {
    return activeSubject === "business" ? SYLLABUS_SECTIONS : ECONS_SYLLABUS_SECTIONS;
  }, [activeSubject]);

  // Extract all topics for active subject
  const allCurrentTopics: SyllabusTopic[] = useMemo(() => {
    return currentSections.flatMap((s) => s.topics);
  }, [currentSections]);

  // Build a flat list of all sub-points (key concepts) for the active subject
  const allSubPoints: SubPointItem[] = useMemo(() => {
    const list: SubPointItem[] = [];
    currentSections.forEach((sec) => {
      sec.topics.forEach((top) => {
        top.keyConcepts.forEach((concept) => {
          list.push({
            id: `${top.code}::${concept}`,
            topicCode: top.code,
            topicTitle: top.title,
            sectionCode: sec.code,
            sectionTitle: sec.title,
            concept,
            subject: activeSubject,
          });
        });
      });
    });
    return list;
  }, [currentSections, activeSubject]);

  // Categorize sub-points by memory rating
  const hardPoints = useMemo(() => allSubPoints.filter((p) => ratings[p.id] === "hard"), [allSubPoints, ratings]);
  const moderatePoints = useMemo(() => allSubPoints.filter((p) => ratings[p.id] === "moderate"), [allSubPoints, ratings]);
  const easyPoints = useMemo(() => allSubPoints.filter((p) => ratings[p.id] === "easy"), [allSubPoints, ratings]);
  const unratedPoints = useMemo(() => allSubPoints.filter((p) => !ratings[p.id]), [allSubPoints, ratings]);

  const totalTopicsCount = allCurrentTopics.length;
  const revisedInCurrentSubject = useMemo(() => {
    const currentCodes = new Set(allCurrentTopics.map((t) => t.code));
    return revisedTopicCodes.filter((code) => currentCodes.has(code)).length;
  }, [allCurrentTopics, revisedTopicCodes]);

  const progressPercentage = totalTopicsCount > 0
    ? Math.round((revisedInCurrentSubject / totalTopicsCount) * 100)
    : 0;

  // Rate an individual sub-point
  const handleRateSubPoint = (pointId: string, rating: SyllabusPointRating) => {
    const nextRatings = { ...ratings };
    if (nextRatings[pointId] === rating) {
      delete nextRatings[pointId]; // Toggle off if already active
    } else {
      nextRatings[pointId] = rating;
    }
    setRatings(nextRatings);
    saveSyllabusRatings(nextRatings);
  };

  // Toggle individual topic revised status
  const handleToggleTopic = useCallback((topicCode: string) => {
    setRevisedTopicCodes((prev) => {
      let next: string[];
      const isChecking = !prev.includes(topicCode);
      if (isChecking) {
        next = [...prev, topicCode];
        const currentSubjectCodes = allCurrentTopics.map((t) => t.code);
        const willBeAllChecked = currentSubjectCodes.every((c) => c === topicCode || prev.includes(c));
        if (willBeAllChecked) {
          try {
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.6 },
              colors: ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"],
            });
          } catch {}
        }
      } else {
        next = prev.filter((c) => c !== topicCode);
      }
      saveRevisedTopics(next);
      return next;
    });
  }, [allCurrentTopics]);

  // Mark/unmark all topics in a section
  const handleToggleSection = (section: SyllabusSection) => {
    const secCodes = section.topics.map((t) => t.code);
    const areAllRevised = secCodes.every((c) => revisedTopicCodes.includes(c));

    setRevisedTopicCodes((prev) => {
      let next: string[];
      if (areAllRevised) {
        next = prev.filter((c) => !secCodes.includes(c));
      } else {
        const toAdd = secCodes.filter((c) => !prev.includes(c));
        next = [...prev, ...toAdd];
      }
      saveRevisedTopics(next);
      return next;
    });
  };

  // Reset ratings for current subject
  const handleResetRatings = () => {
    if (confirm(`Reset all memory ratings (Hard/Moderate/Easy) for ${activeSubject === "business" ? "Business Studies" : "Economics"}?`)) {
      const nextRatings = { ...ratings };
      allSubPoints.forEach((p) => {
        delete nextRatings[p.id];
      });
      setRatings(nextRatings);
      saveSyllabusRatings(nextRatings);
    }
  };

  const toggleSectionAccordion = (secCode: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secCode]: !prev[secCode],
    }));
  };

  // Launch targeted drill session for a tier
  const handleStartDrill = (tier: "hard" | "moderate" | "easy" | "all") => {
    let targetList: SubPointItem[] = [];
    if (tier === "hard") targetList = hardPoints;
    else if (tier === "moderate") targetList = moderatePoints;
    else if (tier === "easy") targetList = easyPoints;
    else targetList = allSubPoints;

    if (targetList.length === 0) {
      if (tier === "hard") {
        alert("You currently have 0 points rated 'Hard'. Rate sub-points below as Hard (🔴) to practice them!");
      } else if (tier === "moderate") {
        alert("You currently have 0 points rated 'Moderate'. Rate sub-points below as Moderate (🟡) to practice them!");
      } else if (tier === "easy") {
        alert("You currently have 0 points rated 'Easy'. Rate sub-points below as Easy (🟢) to practice them!");
      }
      return;
    }

    setDrillTarget({
      tier,
      currentIndex: 0,
      points: targetList,
    });
    setDrillAnswer("");
    setShowMarkScheme(false);
  };

  // Launch drill for a single specific sub-point
  const handleDrillSinglePoint = (point: SubPointItem) => {
    setDrillTarget({
      tier: "all",
      currentIndex: 0,
      points: [point],
    });
    setDrillAnswer("");
    setShowMarkScheme(false);
  };

  const currentDrillPoint = drillTarget ? drillTarget.points[drillTarget.currentIndex] : null;

  // Find glossary term matching current drill point
  const matchedGlossaryTerm = useMemo(() => {
    if (!currentDrillPoint) return null;
    const q = currentDrillPoint.concept.toLowerCase();
    return GLOSSARY_TERMS.find(
      (t) =>
        t.term.toLowerCase() === q ||
        q.includes(t.term.toLowerCase()) ||
        t.term.toLowerCase().includes(q)
    );
  }, [currentDrillPoint]);

  return (
    <div className={`bg-white dark:bg-black border border-[#E7E5E4] dark:border-neutral-800 rounded-2xl p-4 sm:p-7 shadow-xs transition-colors ${className}`}>
      {/* Top Banner & Subject Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4] dark:border-neutral-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-neutral-200">
              CIE Cambridge 0264 Syllabus Checklist
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300/40 dark:border-emerald-700/40">
              Active Recall Engine
            </span>
          </div>
          <h2 className="font-academic-serif text-xl sm:text-2xl font-bold text-[#0F2042] dark:text-white">
            IGCSE 0264 Syllabus Memory Checklist
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-neutral-400 mt-1">
            Rate how well you remember each syllabus sub-point (<strong>Easy</strong>, <strong>Moderate</strong>, or <strong>Hard</strong>). Then click the buttons below to test and answer the points you find hard or need to practice!
          </p>
        </div>

        {/* Subject Switcher */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <div className="flex items-center p-1 rounded-xl bg-[#FAF9F6] dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-800">
            <button
              onClick={() => setActiveSubject("business")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeSubject === "business"
                  ? "bg-[#0F2042] dark:bg-white text-white dark:text-black shadow-xs"
                  : "text-[#57534E] dark:text-neutral-400 hover:text-black dark:hover:text-white"
              }`}
            >
              Business (0264 / 0450)
            </button>
            <button
              onClick={() => setActiveSubject("econs")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeSubject === "econs"
                  ? "bg-[#0F2042] dark:bg-white text-white dark:text-black shadow-xs"
                  : "text-[#57534E] dark:text-neutral-400 hover:text-black dark:hover:text-white"
              }`}
            >
              Economics (0455)
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TARGETED DRILL BUTTONS: ANSWER HARD, MODERATE & EASY      */}
      {/* ========================================================= */}
      <div className="my-5 p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] dark:bg-neutral-900/60 border-2 border-indigo-500/20 dark:border-neutral-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-academic-serif text-base sm:text-lg font-bold text-[#0F2042] dark:text-white">
                Active Recall Drill: Answer by Memory Strength
              </h3>
            </div>
            <p className="text-xs text-[#57534E] dark:text-neutral-400 mt-1">
              Select a tier below to answer recall prompts on the specific sub-points you categorized:
            </p>
          </div>

          {/* 3 Core Action Buttons to Answer Points */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Button 1: Answer Hard Points */}
            <button
              type="button"
              onClick={() => handleStartDrill("hard")}
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm shadow-rose-600/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-rose-500"
              title="Practice all sub-points you rated Hard to remember"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>Answer Hard Points</span>
              <span className="px-1.5 py-0.5 rounded-full bg-rose-800 text-[10px] font-mono">
                {hardPoints.length}
              </span>
            </button>

            {/* Button 2: Answer Moderate Points */}
            <button
              type="button"
              onClick={() => handleStartDrill("moderate")}
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs shadow-sm shadow-amber-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-amber-400"
              title="Practice all sub-points you rated Moderate"
            >
              <span>Answer Moderate</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-mono">
                {moderatePoints.length}
              </span>
            </button>

            {/* Button 3: Answer Easy Points */}
            <button
              type="button"
              onClick={() => handleStartDrill("easy")}
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-emerald-500"
              title="Quick refresher on points you rated Easy"
            >
              <span>Answer Easy</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-800 text-[10px] font-mono">
                {easyPoints.length}
              </span>
            </button>
          </div>
        </div>

        {/* Memory Tier Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-[#E7E5E4] dark:border-neutral-800 text-xs">
          <div className="p-2.5 rounded-xl bg-white dark:bg-black border border-rose-200 dark:border-rose-950/40 flex items-center justify-between">
            <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Hard Recall
            </span>
            <span className="font-mono font-bold text-sm text-rose-700 dark:text-rose-300">
              {hardPoints.length}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white dark:bg-black border border-amber-200 dark:border-amber-950/40 flex items-center justify-between">
            <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Moderate
            </span>
            <span className="font-mono font-bold text-sm text-amber-700 dark:text-amber-300">
              {moderatePoints.length}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white dark:bg-black border border-emerald-200 dark:border-emerald-950/40 flex items-center justify-between">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Easy / Mastered
            </span>
            <span className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-300">
              {easyPoints.length}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white dark:bg-black border border-[#E7E5E4] dark:border-neutral-800 flex items-center justify-between">
            <span className="text-[#78716C] dark:text-neutral-400">
              Unrated Points
            </span>
            <span className="font-mono font-bold text-sm text-[#1C1917] dark:text-white">
              {unratedPoints.length}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTERACTIVE DRILL POPUP / STUDIO (WHEN ACTIVE)            */}
      {/* ========================================================= */}
      {drillTarget && currentDrillPoint && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-neutral-900 border-2 border-[#0F2042] dark:border-neutral-700 rounded-2xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Drill Header */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E7E5E4] dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  Targeted Drill ({drillTarget.tier.toUpperCase()})
                </span>
                <span className="text-xs font-mono text-[#78716C] dark:text-neutral-400">
                  Point {drillTarget.currentIndex + 1} of {drillTarget.points.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDrillTarget(null)}
                className="p-1 rounded-lg text-[#78716C] dark:text-neutral-400 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 cursor-pointer"
                title="Close Drill"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-Point Prompt Details */}
            <div className="mt-4">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
                <span>{currentDrillPoint.topicCode}</span>
                <span>•</span>
                <span>{currentDrillPoint.topicTitle}</span>
              </div>

              <h3 className="font-academic-serif text-xl font-bold text-[#0F2042] dark:text-white mb-2">
                Concept: {currentDrillPoint.concept}
              </h3>

              <div className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-black border border-[#E7E5E4] dark:border-neutral-800 text-xs sm:text-sm text-[#1C1917] dark:text-neutral-200 mb-4">
                <strong>Active Recall Prompt:</strong>
                <p className="mt-1 text-[#57534E] dark:text-neutral-300">
                  {matchedGlossaryTerm
                    ? `Define "${currentDrillPoint.concept}", state its core characteristics, and explain how it applies to Cambridge 0264 exam scenarios.`
                    : `Explain the key business principles behind "${currentDrillPoint.concept}". Provide 2 key points or examples that an examiner looks for.`}
                </p>
              </div>

              {/* Student Answer Textarea */}
              <div className="mb-4">
                <label className="block text-xs font-mono font-semibold text-[#57534E] dark:text-neutral-400 mb-1.5">
                  Your Answer / Active Recall Notes:
                </label>
                <textarea
                  value={drillAnswer}
                  onChange={(e) => setDrillAnswer(e.target.value)}
                  placeholder="Type your explanation, definitions, or bullet points here..."
                  rows={4}
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-neutral-700 bg-white dark:bg-black text-[#1C1917] dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2042] dark:focus:ring-white resize-y"
                />
              </div>

              {/* Reveal Mark Scheme Button */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setShowMarkScheme(!showMarkScheme)}
                  className="px-3.5 py-1.5 rounded-lg border border-[#0F2042] dark:border-white text-[#0F2042] dark:text-white text-xs font-semibold hover:bg-slate-50 dark:hover:bg-neutral-800 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showMarkScheme ? "Hide Mark Scheme" : "Show CIE Mark Scheme & Notes"}</span>
                </button>

                {onSelectTopicForPractice && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrillTarget(null);
                      onSelectTopicForPractice(currentDrillPoint.subject, currentDrillPoint.sectionCode, currentDrillPoint.topicCode);
                    }}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span>Practice full 8m essay in Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Mark Scheme Dropdown Card */}
              {showMarkScheme && (
                <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/30 text-xs text-[#1C1917] dark:text-neutral-200 mb-4 animate-in fade-in">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>CIE Marking Guidance & Model Content</span>
                  </div>

                  {matchedGlossaryTerm ? (
                    <div className="space-y-2 mt-2">
                      <div>
                        <strong>Official Definition:</strong>
                        <p className="mt-0.5 text-[#334155] dark:text-neutral-300 font-serif">
                          "{matchedGlossaryTerm.definition}"
                        </p>
                      </div>
                      {matchedGlossaryTerm.exampleContext && (
                        <div>
                          <strong>Contextual Example:</strong>
                          <p className="mt-0.5 text-[#334155] dark:text-neutral-300">
                            {matchedGlossaryTerm.exampleContext}
                          </p>
                        </div>
                      )}
                      {matchedGlossaryTerm.examAdvice && (
                        <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300">
                          <strong>Examiner Tip:</strong> {matchedGlossaryTerm.examAdvice}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 text-[#334155] dark:text-neutral-300">
                      Ensure you state the clear business definition, explain how this concept affects efficiency or costs, and link to stakeholders.
                    </p>
                  )}
                </div>
              )}

              {/* Rate / Update Memory Rating for this sub-point */}
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-black border border-[#E7E5E4] dark:border-neutral-800 mb-5">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-neutral-300 mb-2">
                  Update Memory Strength for this Point:
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRateSubPoint(currentDrillPoint.id, "hard")}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                      ratings[currentDrillPoint.id] === "hard"
                        ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                        : "bg-white dark:bg-neutral-800 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-900"
                    }`}
                  >
                    <span>🔴 Still Hard</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRateSubPoint(currentDrillPoint.id, "moderate")}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                      ratings[currentDrillPoint.id] === "moderate"
                        ? "bg-amber-500 text-black border-amber-500 shadow-xs"
                        : "bg-white dark:bg-neutral-800 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-900"
                    }`}
                  >
                    <span>🟡 Moderate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRateSubPoint(currentDrillPoint.id, "easy")}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                      ratings[currentDrillPoint.id] === "easy"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                        : "bg-white dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-900"
                    }`}
                  >
                    <span>🟢 Easy / Mastered</span>
                  </button>
                </div>
              </div>

              {/* Navigation Between Drill Points */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E7E5E4] dark:border-neutral-800">
                <button
                  type="button"
                  disabled={drillTarget.currentIndex === 0}
                  onClick={() => {
                    setDrillTarget((prev) => prev ? { ...prev, currentIndex: prev.currentIndex - 1 } : null);
                    setDrillAnswer("");
                    setShowMarkScheme(false);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 text-xs font-semibold text-[#57534E] dark:text-neutral-300 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
                >
                  ← Previous Point
                </button>

                <button
                  type="button"
                  disabled={drillTarget.currentIndex >= drillTarget.points.length - 1}
                  onClick={() => {
                    setDrillTarget((prev) => prev ? { ...prev, currentIndex: prev.currentIndex + 1 } : null);
                    setDrillAnswer("");
                    setShowMarkScheme(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0F2042] dark:bg-white text-white dark:text-black text-xs font-bold hover:bg-[#1E3A8A] dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
                >
                  Next Point →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* FILTER CONTROLS & RESET                                   */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono text-[#78716C] dark:text-neutral-400 mr-1">
            Filter View:
          </span>
          <button
            type="button"
            onClick={() => setFilterRating("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              filterRating === "all"
                ? "bg-[#0F2042] text-white dark:bg-white dark:text-black border-transparent shadow-xs"
                : "bg-white dark:bg-neutral-900 text-[#57534E] dark:text-neutral-400 border-[#E7E5E4] dark:border-neutral-800 hover:border-slate-400"
            }`}
          >
            All Sub-points ({allSubPoints.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRating("hard")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              filterRating === "hard"
                ? "bg-rose-600 text-white border-transparent shadow-xs"
                : "bg-white dark:bg-neutral-900 text-rose-600 dark:text-rose-400 border-[#E7E5E4] dark:border-neutral-800 hover:border-rose-400"
            }`}
          >
            🔴 Hard ({hardPoints.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRating("moderate")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              filterRating === "moderate"
                ? "bg-amber-500 text-black border-transparent shadow-xs"
                : "bg-white dark:bg-neutral-900 text-amber-600 dark:text-amber-400 border-[#E7E5E4] dark:border-neutral-800 hover:border-amber-400"
            }`}
          >
            🟡 Moderate ({moderatePoints.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRating("easy")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              filterRating === "easy"
                ? "bg-emerald-600 text-white border-transparent shadow-xs"
                : "bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 border-[#E7E5E4] dark:border-neutral-800 hover:border-emerald-400"
            }`}
          >
            🟢 Easy ({easyPoints.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRating("unrated")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              filterRating === "unrated"
                ? "bg-slate-700 text-white dark:bg-neutral-200 dark:text-black border-transparent shadow-xs"
                : "bg-white dark:bg-neutral-900 text-[#78716C] dark:text-neutral-400 border-[#E7E5E4] dark:border-neutral-800"
            }`}
          >
            ⚪ Unrated ({unratedPoints.length})
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetRatings}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-[#78716C] dark:text-neutral-400 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
          title="Reset memory ratings"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Ratings</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* SECTIONS & SUB-POINT ACCORDION LIST                       */}
      {/* ========================================================= */}
      <div className="space-y-4">
        {currentSections.map((section) => {
          const isExpanded = expandedSections[section.code] ?? true;
          const sectionTopics = section.topics;

          // Filter topics or sub-points according to filterRating
          const filteredTopics = sectionTopics.filter((topic) => {
            if (filterRating === "all") return true;
            return topic.keyConcepts.some((concept) => {
              const pointId = `${topic.code}::${concept}`;
              const r = ratings[pointId];
              if (filterRating === "unrated") return !r;
              return r === filterRating;
            });
          });

          if (filteredTopics.length === 0 && filterRating !== "all") {
            return null;
          }

          const revisedInSection = sectionTopics.filter((t) => revisedTopicCodes.includes(t.code)).length;
          const isSectionComplete = revisedInSection === sectionTopics.length && sectionTopics.length > 0;

          return (
            <div
              key={section.code}
              className={`rounded-xl border transition-all ${
                isSectionComplete
                  ? "border-emerald-500/40 bg-emerald-50/10 dark:bg-emerald-950/10"
                  : "border-[#E7E5E4] dark:border-neutral-800 bg-white dark:bg-neutral-900"
              }`}
            >
              {/* Section Header */}
              <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-[#FAF9F6]/60 dark:bg-black/40 rounded-t-xl border-b border-[#E7E5E4]/80 dark:border-neutral-800/80">
                <div
                  onClick={() => toggleSectionAccordion(section.code)}
                  className="flex items-center gap-2.5 cursor-pointer select-none flex-1"
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${isSectionComplete ? "bg-emerald-500" : "bg-indigo-500"}`} />
                  <h3 className="font-academic-serif font-bold text-sm sm:text-base text-[#0F2042] dark:text-white flex items-center gap-2">
                    <span>{section.title}</span>
                    {isSectionComplete && (
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Section Complete ✓
                      </span>
                    )}
                  </h3>
                  <span className="text-xs font-mono text-[#78716C] dark:text-neutral-400">
                    ({revisedInSection}/{sectionTopics.length} revised)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleSection(section)}
                    className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#0F2042] dark:text-neutral-200 hover:bg-[#F5F5F4] dark:hover:bg-neutral-700 transition cursor-pointer"
                  >
                    {isSectionComplete ? "Unmark All" : "Mark All Revised"}
                  </button>

                  <button
                    onClick={() => toggleSectionAccordion(section.code)}
                    className="p-1 rounded text-[#78716C] dark:text-neutral-400 hover:text-black dark:hover:text-white transition cursor-pointer"
                    aria-label="Toggle section"
                  >
                    <span className={`inline-block transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}>
                      ▾
                    </span>
                  </button>
                </div>
              </div>

              {/* Topics & Individual Sub-Points */}
              {isExpanded && (
                <div className="p-3 sm:p-4 space-y-4">
                  {filteredTopics.map((topic) => {
                    const isChecked = revisedTopicCodes.includes(topic.code);

                    return (
                      <div
                        key={topic.code}
                        className={`p-3.5 rounded-xl border transition-all ${
                          isChecked
                            ? "bg-[#FAF9F6]/50 dark:bg-black/30 border-emerald-500/25"
                            : "bg-[#FAF9F6] dark:bg-black/50 border-[#E7E5E4] dark:border-neutral-800"
                        }`}
                      >
                        {/* Topic Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E7E5E4] dark:border-neutral-800">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleTopic(topic.code)}
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border cursor-pointer transition ${
                                isChecked
                                  ? "bg-emerald-600 border-emerald-600 text-white"
                                  : "bg-white dark:bg-neutral-800 border-[#D6D3D1] dark:border-neutral-600"
                              }`}
                              title={isChecked ? "Mark as unrevised" : "Mark as revised"}
                            >
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </button>

                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-[#E7E5E4] dark:border-neutral-700 text-[#0F2042] dark:text-[#38BDF8]">
                              {topic.code}
                            </span>

                            <h4
                              className={`text-xs sm:text-sm font-academic-serif font-bold ${
                                isChecked
                                  ? "text-emerald-900 dark:text-emerald-300"
                                  : "text-[#0F2042] dark:text-white"
                              }`}
                            >
                              {topic.title}
                            </h4>
                          </div>

                          {onSelectTopicForPractice && (
                            <button
                              type="button"
                              onClick={() => onSelectTopicForPractice(activeSubject, section.code, topic.code)}
                              className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                            >
                              <span>Practice Questions</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Sub-Points Grid with Easy, Moderate, Hard Ratings */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-[#78716C] dark:text-neutral-400 px-1">
                            Syllabus Sub-points & Recall Strength:
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {topic.keyConcepts.map((concept) => {
                              const pointId = `${topic.code}::${concept}`;
                              const currentRating = ratings[pointId];

                              if (
                                filterRating !== "all" &&
                                ((filterRating === "unrated" && currentRating) ||
                                  (filterRating !== "unrated" && currentRating !== filterRating))
                              ) {
                                return null;
                              }

                              const subItem: SubPointItem = {
                                id: pointId,
                                topicCode: topic.code,
                                topicTitle: topic.title,
                                sectionCode: section.code,
                                sectionTitle: section.title,
                                concept,
                                subject: activeSubject,
                              };

                              return (
                                <div
                                  key={pointId}
                                  className={`p-2.5 rounded-lg border transition-all flex flex-col justify-between gap-2 ${
                                    currentRating === "hard"
                                      ? "bg-rose-50/40 dark:bg-rose-950/20 border-rose-400/30"
                                      : currentRating === "moderate"
                                      ? "bg-amber-50/40 dark:bg-amber-950/20 border-amber-400/30"
                                      : currentRating === "easy"
                                      ? "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-400/30"
                                      : "bg-white dark:bg-neutral-900 border-[#E7E5E4] dark:border-neutral-800"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="text-xs font-semibold text-[#1C1917] dark:text-neutral-100 leading-snug">
                                      {concept}
                                    </div>

                                    {/* Quick Test / Answer Button */}
                                    <button
                                      type="button"
                                      onClick={() => handleDrillSinglePoint(subItem)}
                                      className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-indigo-50 dark:bg-neutral-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white dark:hover:bg-white dark:hover:text-black transition shrink-0 cursor-pointer"
                                      title="Test and answer this specific syllabus point"
                                    >
                                      Answer ✍
                                    </button>
                                  </div>

                                  {/* Easy / Moderate / Hard Buttons */}
                                  <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-neutral-800">
                                    <span className="text-[10px] font-mono text-[#78716C] dark:text-neutral-500 mr-auto">
                                      Recall:
                                    </span>

                                    {/* Hard Button */}
                                    <button
                                      type="button"
                                      onClick={() => handleRateSubPoint(pointId, "hard")}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer border ${
                                        currentRating === "hard"
                                          ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                                          : "bg-white dark:bg-neutral-800 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900 hover:bg-rose-50"
                                      }`}
                                      title="Mark as Hard to remember"
                                    >
                                      🔴 Hard
                                    </button>

                                    {/* Moderate Button */}
                                    <button
                                      type="button"
                                      onClick={() => handleRateSubPoint(pointId, "moderate")}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer border ${
                                        currentRating === "moderate"
                                          ? "bg-amber-500 text-black border-amber-500 shadow-xs"
                                          : "bg-white dark:bg-neutral-800 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900 hover:bg-amber-50"
                                      }`}
                                      title="Mark as Moderate to remember"
                                    >
                                      🟡 Moderate
                                    </button>

                                    {/* Easy Button */}
                                    <button
                                      type="button"
                                      onClick={() => handleRateSubPoint(pointId, "easy")}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer border ${
                                        currentRating === "easy"
                                          ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                          : "bg-white dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900 hover:bg-emerald-50"
                                      }`}
                                      title="Mark as Easy to remember"
                                    >
                                      🟢 Easy
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Feedback link at the bottom of the checklist */}
      <div className="mt-8 pt-4 border-t border-[#E7E5E4] dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C] dark:text-neutral-400">
        <div className="flex items-center gap-2">
          <span>Need help or noticed an inaccuracy in the syllabus?</span>
        </div>
        <a
          href="https://forms.gle/6X2CAR1LkSQGRBx68"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0F2042] dark:text-[#38BDF8] hover:underline font-semibold inline-flex items-center gap-1 transition"
        >
          <span>💡 Report bug or suggest an improvement</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
