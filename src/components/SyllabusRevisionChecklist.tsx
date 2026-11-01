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
} from "../lib/cookies";
import { Check, BookOpen, Sparkles, CheckCircle2, RotateCcw, ArrowRight, Layers, Award } from "lucide-react";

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
  const [filterMode, setFilterMode] = useState<"all" | "unrevised" | "revised">("all");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    "1": true,
    "2": true,
    "E1": true,
    "E2": true,
  });

  // Load revised topics on mount
  useEffect(() => {
    setRevisedTopicCodes(loadRevisedTopics());
  }, []);

  const currentSections: SyllabusSection[] = useMemo(() => {
    return activeSubject === "business" ? SYLLABUS_SECTIONS : ECONS_SYLLABUS_SECTIONS;
  }, [activeSubject]);

  // Extract all topics for active subject
  const allCurrentTopics: SyllabusTopic[] = useMemo(() => {
    return currentSections.flatMap((s) => s.topics);
  }, [currentSections]);

  const totalTopicsCount = allCurrentTopics.length;

  // Number of revised topics in current subject
  const revisedInCurrentSubject = useMemo(() => {
    const currentCodes = new Set(allCurrentTopics.map((t) => t.code));
    return revisedTopicCodes.filter((code) => currentCodes.has(code)).length;
  }, [allCurrentTopics, revisedTopicCodes]);

  const progressPercentage = totalTopicsCount > 0
    ? Math.round((revisedInCurrentSubject / totalTopicsCount) * 100)
    : 0;

  // Milestone tier label
  const milestone = useMemo(() => {
    if (progressPercentage === 100) return { label: "Cambridge Master (A* Ready)", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/30" };
    if (progressPercentage >= 75) return { label: "Senior Analyst Candidate", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/30" };
    if (progressPercentage >= 50) return { label: "Intermediate Scholar", color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/30" };
    if (progressPercentage >= 25) return { label: "Apprentice Examiner", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/30" };
    return { label: "Revision Initiated", color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
  }, [progressPercentage]);

  // Toggle individual topic revision
  const handleToggleTopic = useCallback((topicCode: string) => {
    setRevisedTopicCodes((prev) => {
      let next: string[];
      const isChecking = !prev.includes(topicCode);
      if (isChecking) {
        next = [...prev, topicCode];
        // If hitting 100%, trigger celebratory confetti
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

  // Mark all in active section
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

  // Reset current subject
  const handleResetCurrentSubject = () => {
    if (confirm(`Reset revision checkboxes for ${activeSubject === "business" ? "Business Studies" : "Economics"}?`)) {
      const currentSubjectCodes = new Set(allCurrentTopics.map((t) => t.code));
      setRevisedTopicCodes((prev) => {
        const next = prev.filter((code) => !currentSubjectCodes.has(code));
        saveRevisedTopics(next);
        return next;
      });
    }
  };

  const toggleSectionAccordion = (secCode: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secCode]: !prev[secCode],
    }));
  };

  return (
    <div className={`bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-800 rounded-2xl p-5 sm:p-7 shadow-xs transition-colors ${className}`}>
      {/* Top Banner & Subject Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4] dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8]">
              Interactive Syllabus Revision Tracker
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
              Saves to Local Storage
            </span>
          </div>
          <h2 className="font-academic-serif text-xl sm:text-2xl font-bold text-[#0F2042] dark:text-white">
            Revision Checklist by Subsection
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-neutral-400 mt-0.5">
            Check off each topic as you revise. Track your personal completion percentage across all syllabus modules.
          </p>
        </div>

        {/* Subject Switcher Buttons */}
        <div className="flex items-center p-1 rounded-xl bg-[#FAF9F6] dark:bg-black border border-[#E7E5E4] dark:border-neutral-800">
          <button
            onClick={() => setActiveSubject("business")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubject === "business"
                ? "bg-[#0F2042] dark:bg-white text-white dark:text-black shadow-xs"
                : "text-[#57534E] dark:text-neutral-400 hover:text-black dark:hover:text-white"
            }`}
          >
            Business (0264/0450)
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

      {/* Progress Dashboard Banner */}
      <div className="my-5 p-4 sm:p-5 rounded-xl bg-gradient-to-r from-slate-50 via-slate-50/80 to-blue-50/40 dark:from-neutral-950 dark:via-neutral-900 dark:to-indigo-950/20 border border-[#E7E5E4] dark:border-neutral-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold font-mono text-lg shrink-0">
              {progressPercentage}%
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-academic-serif text-base font-bold text-[#0F2042] dark:text-white">
                  {revisedInCurrentSubject} of {totalTopicsCount} Subsections Revised
                </span>
                <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border ${milestone.bg} ${milestone.color}`}>
                  {milestone.label}
                </span>
              </div>
              <p className="text-xs text-[#57534E] dark:text-neutral-400 mt-0.5">
                {progressPercentage === 100
                  ? "🎉 Outstanding! You have revised 100% of the active syllabus topics!"
                  : `${totalTopicsCount - revisedInCurrentSubject} topics left to review before exams.`}
              </p>
            </div>
          </div>

          {/* Quick Filter & Action Controls */}
          <div className="flex items-center gap-2 self-end sm:self-center">
            <div className="flex items-center rounded-lg bg-white dark:bg-neutral-900 border border-[#D6D3D1] dark:border-neutral-700 text-xs p-0.5">
              <button
                onClick={() => setFilterMode("all")}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  filterMode === "all" ? "bg-[#0F2042] text-white dark:bg-neutral-100 dark:text-black font-semibold" : "text-[#78716C] dark:text-neutral-400"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterMode("unrevised")}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  filterMode === "unrevised" ? "bg-[#0F2042] text-white dark:bg-neutral-100 dark:text-black font-semibold" : "text-[#78716C] dark:text-neutral-400"
                }`}
              >
                Unrevised
              </button>
              <button
                onClick={() => setFilterMode("revised")}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  filterMode === "revised" ? "bg-[#0F2042] text-white dark:bg-neutral-100 dark:text-black font-semibold" : "text-[#78716C] dark:text-neutral-400"
                }`}
              >
                Revised ✓
              </button>
            </div>

            <button
              onClick={handleResetCurrentSubject}
              className="p-1.5 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#78716C] dark:text-neutral-400 hover:text-red-500 hover:border-red-300 transition cursor-pointer"
              title="Reset revision data for this subject"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Animated Visual Progress Bar */}
        <div className="w-full bg-[#E7E5E4] dark:bg-neutral-800 h-2.5 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 transition-all duration-500 rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Sections Accordion & Topic Checklist Items */}
      <div className="space-y-4">
        {currentSections.map((section) => {
          const isExpanded = expandedSections[section.code] ?? true;
          const sectionTopics = section.topics;
          const revisedInSection = sectionTopics.filter((t) => revisedTopicCodes.includes(t.code)).length;
          const isSectionComplete = revisedInSection === sectionTopics.length && sectionTopics.length > 0;

          // Filter topics based on filterMode
          const displayedTopics = sectionTopics.filter((topic) => {
            const isChecked = revisedTopicCodes.includes(topic.code);
            if (filterMode === "unrevised") return !isChecked;
            if (filterMode === "revised") return isChecked;
            return true;
          });

          if (displayedTopics.length === 0 && filterMode !== "all") {
            return null;
          }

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
              <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-[#FAF9F6]/60 dark:bg-black/30 rounded-t-xl border-b border-[#E7E5E4]/80 dark:border-neutral-800/80">
                <div
                  onClick={() => toggleSectionAccordion(section.code)}
                  className="flex items-center gap-2.5 cursor-pointer select-none flex-1"
                >
                  <span className={`w-2 h-2 rounded-full ${isSectionComplete ? "bg-emerald-500" : "bg-blue-500"}`} />
                  <h3 className="font-academic-serif font-bold text-sm sm:text-base text-[#0F2042] dark:text-white flex items-center gap-2">
                    <span>{section.title}</span>
                    {isSectionComplete && (
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Section Complete ✓
                      </span>
                    )}
                  </h3>
                  <span className="text-xs font-mono text-[#78716C] dark:text-neutral-400">
                    ({revisedInSection}/{sectionTopics.length})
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

              {/* Subsections Checklist Grid */}
              {isExpanded && (
                <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {displayedTopics.map((topic) => {
                    const isChecked = revisedTopicCodes.includes(topic.code);
                    return (
                      <div
                        key={topic.code}
                        onClick={() => handleToggleTopic(topic.code)}
                        className={`group p-3 rounded-xl border transition-all flex items-start gap-3 select-none cursor-pointer ${
                          isChecked
                            ? "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-500/30 shadow-xs"
                            : "bg-[#FAF9F6] dark:bg-black/40 border-[#E7E5E4] dark:border-neutral-800 hover:border-[#0F2042]/40 dark:hover:border-neutral-600"
                        }`}
                      >
                        {/* Interactive Checkbox */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTopic(topic.code);
                          }}
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all border cursor-pointer ${
                            isChecked
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-xs scale-105"
                              : "bg-white dark:bg-neutral-800 border-[#D6D3D1] dark:border-neutral-600 group-hover:border-emerald-500"
                          }`}
                          aria-label={`Toggle revised state for ${topic.title}`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        {/* Topic Information & Title */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1.5 mb-1">
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-[#E7E5E4] dark:border-neutral-700 text-[#0F2042] dark:text-[#38BDF8]">
                              {topic.code}
                            </span>
                            {isChecked ? (
                              <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                Revised ✓
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-[#78716C] dark:text-neutral-500 opacity-60 group-hover:opacity-100 transition">
                                Click to mark
                              </span>
                            )}
                          </div>

                          <h4
                            className={`text-xs sm:text-sm font-academic-serif font-bold leading-snug transition ${
                              isChecked
                                ? "text-emerald-900 dark:text-emerald-200 line-through opacity-85"
                                : "text-[#1C1917] dark:text-white"
                            }`}
                          >
                            {topic.title}
                          </h4>

                          {/* Key concepts chips */}
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {topic.keyConcepts.slice(0, 3).map((kc, i) => (
                              <span
                                key={i}
                                className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-neutral-800/80 text-[#57534E] dark:text-neutral-300 border border-[#E7E5E4] dark:border-neutral-700"
                              >
                                {kc}
                              </span>
                            ))}
                            {topic.keyConcepts.length > 3 && (
                              <span className="text-[9px] font-mono text-[#78716C] dark:text-neutral-500 self-center">
                                +{topic.keyConcepts.length - 3}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Optional Direct Practice Link */}
                        {onSelectTopicForPractice && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectTopicForPractice(activeSubject, section.code, topic.code);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-white dark:bg-neutral-800 border border-[#D6D3D1] dark:border-neutral-700 text-[#0F2042] dark:text-neutral-200 hover:bg-[#0F2042] hover:text-white dark:hover:bg-white dark:hover:text-black shrink-0 self-center text-xs"
                            title="Practice this topic in Practice Studio"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
