"use client";

import React, { useState } from "react";
import { ArrowRight, Scale } from "lucide-react";
import { SectionBreakdownBox } from "./SectionBreakdownBox";
import { OnePageSheets } from "./OnePageSheets";
import { SYLLABUS_SECTIONS } from "../lib/data/syllabus-topics";
import { COMPARE_SECTION_LABELS, CompareNote } from "../lib/data/compare-notes";

interface SectionsViewProps {
  onSelectTopicForPractice: (sectionCode: string, topicCode: string) => void;
  onReturnToPractice: () => void;
  onOpenCompare?: (sectionCode: string) => void;
  initialSectionCode?: string;
}

export function SectionsView({
  onSelectTopicForPractice,
  onReturnToPractice,
  onOpenCompare,
  initialSectionCode = "1",
}: SectionsViewProps) {
  const [activeSectionCode, setActiveSectionCode] = useState<string>(initialSectionCode);
  const [viewMode, setViewMode] = useState<"focused" | "all" | "sheets">("focused");
  const [sheetSection, setSheetSection] = useState(initialSectionCode);

  const openSheet = (code: string) => {
    setSheetSection(code);
    setActiveSectionCode(code);
    setViewMode("sheets");
  };

  if (viewMode === "sheets") {
    return (
      <OnePageSheets
        initialSectionCode={sheetSection}
        onBack={() => setViewMode("focused")}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 transition-colors">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#0F2042] dark:bg-[#38BDF8]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8]">
              Cambridge 0264 / 0450 Syllabus Directory
            </span>
          </div>
          <h1 className="font-academic-serif text-3xl font-bold text-[#0F2042] dark:text-white">
            Sections & Chapters Breakdown
          </h1>
          <p className="text-sm text-[#57534E] dark:text-neutral-400 mt-0.5">
            Access official consolidation documents, core chapter concepts, and targeted practice questions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openSheet(activeSectionCode)}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#0F2042]/30 dark:border-[#38BDF8]/40 bg-white dark:bg-neutral-900 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 text-[#0F2042] dark:text-[#38BDF8] transition-colors"
          >
            1-page sheets
          </button>

          <button
            onClick={() => setViewMode(viewMode === "focused" ? "all" : "focused")}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 text-[#57534E] dark:text-neutral-300 transition-colors"
          >
            {viewMode === "focused" ? "View All Sections (1–6)" : "Focus Mode"}
          </button>

          <button
            onClick={onReturnToPractice}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F2042] dark:bg-[#38BDF8] hover:bg-[#1E3A8A] dark:hover:bg-[#0284C7] text-white dark:text-[#0F172A] transition-colors shadow-sm"
          >
            Practice Studio →
          </button>
        </div>
      </div>

      {/* Direct links to every Advantages & Disadvantages page */}
      {onOpenCompare && (
        <section className="mb-8 rounded-2xl border border-[#E7E5E4] dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-start gap-3 mb-4">
            <span className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-academic-serif text-lg font-bold text-[#0F2042] dark:text-white">
                Advantages & Disadvantages pages
              </h2>
              <p className="text-xs text-[#57534E] dark:text-neutral-400">
                Open the dedicated purpose, advantages and disadvantages page for
                any section.
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SYLLABUS_SECTIONS.map((sec) => (
              <button
                key={sec.code}
                type="button"
                onClick={() => onOpenCompare?.(sec.code)}
                className="group text-left rounded-xl border border-[#E7E5E4] dark:border-neutral-700 bg-[#FAF9F6] dark:bg-black px-3.5 py-3 hover:border-[#0F2042]/50 dark:hover:border-[#38BDF8]/50 hover:bg-white dark:hover:bg-neutral-900 transition-colors cursor-pointer flex items-start justify-between gap-3"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#8B1E1E] dark:text-[#F87171]">
                    Section {sec.code}
                  </span>
                  <span className="block text-xs font-bold text-[#0F2042] dark:text-white mt-0.5">
                    Section {sec.code}: Advantages & Disadvantages
                  </span>
                  <span className="block text-[10px] text-[#78716C] dark:text-neutral-400 mt-0.5 leading-snug">
                    {COMPARE_SECTION_LABELS[sec.code as CompareNote["section"]]}
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 mt-0.5 text-[#0F2042] dark:text-[#38BDF8] group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Primary Section Breakdown Box */}
      {viewMode === "focused" ? (
        <div className="space-y-6">
          <SectionBreakdownBox
            activeSectionCode={activeSectionCode}
            onSelectSection={setActiveSectionCode}
            onSelectTopic={(topicCode) => onSelectTopicForPractice(activeSectionCode, topicCode)}
            onOpenOnePageSheet={openSheet}
            onOpenCompare={onOpenCompare}
          />
        </div>
      ) : (
        /* All 6 Sections Expanded View */
        <div className="space-y-8">
          {SYLLABUS_SECTIONS.map((sec) => (
            <SectionBreakdownBox
              key={sec.code}
              activeSectionCode={sec.code}
              onSelectSection={setActiveSectionCode}
              onSelectTopic={(topicCode) => onSelectTopicForPractice(sec.code, topicCode)}
              onOpenOnePageSheet={openSheet}
              onOpenCompare={onOpenCompare}
            />
          ))}
        </div>
      )}
    </div>
  );
}
