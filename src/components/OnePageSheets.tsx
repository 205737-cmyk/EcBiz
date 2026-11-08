"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  X,
} from "lucide-react";
import { ONE_PAGE_SHEETS, SheetBlock } from "../lib/data/one-page-sheets";

interface OnePageSheetsProps {
  initialSectionCode?: string;
  onBack: () => void;
}

/**
 * Formats summary lines by highlighting defined terms and equations for effortless scanning
 */
function FormattedSummaryLine({ text }: { text: string }) {
  const colonIndex = text.indexOf(":");
  const equalsIndex = text.indexOf("=");

  let splitIndex = -1;
  let delimiter = "";

  if (equalsIndex > 0 && equalsIndex < 40 && (colonIndex === -1 || equalsIndex < colonIndex)) {
    splitIndex = equalsIndex;
    delimiter = "=";
  } else if (colonIndex > 0 && colonIndex < 40) {
    splitIndex = colonIndex;
    delimiter = ":";
  }

  if (splitIndex > 0) {
    const term = text.slice(0, splitIndex).trim();
    const rest = text.slice(splitIndex + 1).trim();
    return (
      <span className="text-[12.5px] leading-relaxed text-[#292524] dark:text-neutral-200">
        <strong className="font-semibold text-[#0F2042] dark:text-[#38BDF8] mr-1.5">
          {term} {delimiter === "=" ? "=" : "·"}
        </strong>
        {rest}
      </span>
    );
  }

  return (
    <span className="text-[12.5px] leading-relaxed text-[#292524] dark:text-neutral-200">
      {text}
    </span>
  );
}

export function OnePageSheets({ initialSectionCode = "1", onBack }: OnePageSheetsProps) {
  const [activeCode, setActiveCode] = useState(initialSectionCode);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setActiveCode(initialSectionCode);
  }, [initialSectionCode]);

  const activeSheet = useMemo(
    () => ONE_PAGE_SHEETS.find((s) => s.code === activeCode) ?? ONE_PAGE_SHEETS[0],
    [activeCode]
  );

  const activeIndex = useMemo(
    () => ONE_PAGE_SHEETS.findIndex((s) => s.code === activeCode),
    [activeCode]
  );

  const prevSheet = activeIndex > 0 ? ONE_PAGE_SHEETS[activeIndex - 1] : null;
  const nextSheet = activeIndex < ONE_PAGE_SHEETS.length - 1 ? ONE_PAGE_SHEETS[activeIndex + 1] : null;

  // Filter blocks if user searches for keywords
  const filteredBlocks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return activeSheet.blocks;
    return activeSheet.blocks.filter(
      (b) =>
        b.code.toLowerCase().includes(query) ||
        b.title.toLowerCase().includes(query) ||
        b.lines.some((l) => l.toLowerCase().includes(query))
    );
  }, [activeSheet, searchQuery]);

  return (
    <div className="one-page-sheet-root max-w-6xl mx-auto px-4 sm:px-6 py-6 transition-colors">
      {/* ========================================================= */}
      {/* 1. BRAND HEADER & CONTROLS (Brand strictly "EcBiz")       */}
      {/* ========================================================= */}
      <div className="sheet-chrome space-y-4 mb-6">
        {/* Top Control Bar: Brand name strictly EcBiz on the left, Search & Back on the right */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Top-Left: Strict "EcBiz" wordmark (no monogram / no icon) */}
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-academic-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2042] dark:text-white leading-none">
                  EcBiz
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#0F2042] dark:text-sky-300 border border-blue-200 dark:border-blue-800 shrink-0">
                  1-Page Summary
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#78716C] dark:text-neutral-400 mt-1 truncate">
                Cambridge IGCSE™ Business 0264 / 0450
              </span>
            </div>

            <button
              type="button"
              onClick={onBack}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-[#FAF9F6] dark:bg-neutral-800 text-xs font-semibold text-[#44403C] dark:text-neutral-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          {/* Top-Right: Search Input & Back to Sections button */}
          <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            {/* Quick Search */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-50 dark:bg-neutral-800 border border-[#E7E5E4] dark:border-neutral-700 text-xs text-[#1C1917] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F2042] dark:focus:ring-[#38BDF8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onBack}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-semibold text-[#57534E] dark:text-neutral-300 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 transition-colors cursor-pointer shadow-2xs shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sections</span>
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs (Sections 1–6 in a 3-column by 2-row layout) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 p-2 rounded-2xl bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-800 shadow-xs">
          {ONE_PAGE_SHEETS.map((sheet) => {
            const isActive = sheet.code === activeCode;
            return (
              <button
                key={sheet.code}
                type="button"
                onClick={() => {
                  setActiveCode(sheet.code);
                  setSearchQuery("");
                }}
                className={`px-3 py-2.5 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? "bg-[#0F2042] text-white dark:bg-white dark:text-[#0F172A] shadow-xs font-bold"
                    : "text-[#57534E] dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-800"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <span className="font-bold whitespace-nowrap text-xs sm:text-sm">
                    Section {sheet.code}
                  </span>
                  <span
                    className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-black/10 dark:text-black font-bold"
                        : "bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400"
                    }`}
                  >
                    {sheet.blocks.length}
                  </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-normal opacity-85 truncate block mt-1">
                  {sheet.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. AUTHENTIC 1-PAGE SUMMARY SHEET DOCUMENT                */}
      {/* ========================================================= */}
      <article className="screen-sheet-document bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-800 rounded-2xl shadow-sm overflow-hidden">
        {/* Document Sheet Top Header: strictly EcBiz brand and title */}
        <header className="p-6 sm:p-8 border-b-2 border-[#0F2042] dark:border-[#38BDF8] bg-[#FAF9F6]/60 dark:bg-black/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="font-academic-serif text-xl sm:text-2xl font-bold text-[#0F2042] dark:text-white tracking-tight">
                EcBiz
              </span>
              <span className="text-slate-300 dark:text-neutral-700">|</span>
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-[#8B1E1E] dark:text-rose-400">
                1-Page Summary Sheet
              </span>
              <span className="text-slate-300 dark:text-neutral-700">|</span>
              <span className="text-[10px] font-mono text-[#78716C] dark:text-neutral-400">
                Syllabus 0264 / 0450
              </span>
            </div>

            <h1 className="font-academic-serif text-2xl sm:text-3xl font-bold text-[#0F2042] dark:text-white tracking-tight">
              Section {activeSheet.code}: {activeSheet.title}
            </h1>

            <p className="text-xs sm:text-sm text-[#57534E] dark:text-neutral-300 max-w-3xl leading-relaxed">
              {activeSheet.strap}
            </p>
          </div>

          <div className="shrink-0 sm:text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200 dark:border-neutral-800">
            <div className="text-2xl sm:text-3xl font-academic-serif font-bold text-[#0F2042] dark:text-[#38BDF8] leading-none">
              {activeSheet.code}/6
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#78716C] dark:text-neutral-400 mt-1">
              {activeSheet.blocks.length} Syllabus Sub-topics
            </div>
          </div>
        </header>

        {/* Document Sheet Body: Clean multi-column text document layout without card boxes */}
        <div className="p-6 sm:p-8 md:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8">
            {filteredBlocks.map((block: SheetBlock) => (
              <section key={block.code} className="space-y-2.5">
                {/* Topic Header: clean document section title with underline */}
                <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#0F2042]/20 dark:border-neutral-700">
                  <h2 className="text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#38BDF8] flex items-baseline gap-2">
                    <span className="font-mono text-xs font-bold text-[#8B1E1E] dark:text-rose-400 shrink-0">
                      {block.code}
                    </span>
                    <span className="font-academic-serif">{block.title}</span>
                  </h2>
                  <span className="text-[10px] font-mono text-[#78716C] dark:text-neutral-400 shrink-0">
                    {block.lines.length} key points
                  </span>
                </div>

                {/* Subtopic Lines */}
                <ul className="space-y-2 pl-1">
                  {block.lines.map((line, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0F2042] dark:bg-[#38BDF8] shrink-0 mt-2" />
                      <FormattedSummaryLine text={line} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {filteredBlocks.length === 0 && (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-neutral-700 text-center my-4">
              <p className="text-sm text-slate-500">
                No sub-topics matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Clear search filter
              </button>
            </div>
          )}
        </div>

        {/* Document Sheet Footer */}
        <footer className="px-6 sm:px-8 py-3.5 border-t border-[#E7E5E4] dark:border-neutral-800 bg-[#FAF9F6]/50 dark:bg-black/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] font-mono text-[#78716C] dark:text-neutral-400">
          <span>EcBiz · Section {activeSheet.code} 1-Page Summary · Cambridge IGCSE Business 0264 / 0450</span>
          <span>Define · Explain · Calculate · Recommend</span>
        </footer>
      </article>

      {/* Bottom Pager Controls */}
      <div className="sheet-chrome mt-6 pt-4 border-t border-[#E7E5E4] dark:border-neutral-800 flex items-center justify-between gap-3">
        {prevSheet ? (
          <button
            type="button"
            onClick={() => {
              setActiveCode(prevSheet.code);
              setSearchQuery("");
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-semibold text-[#44403C] dark:text-neutral-200 hover:bg-[#FAF9F6] dark:hover:bg-neutral-800 cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <div className="text-left">
              <span className="block text-[10px] text-slate-400">Previous</span>
              <span>Section {prevSheet.code}: {prevSheet.title}</span>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextSheet ? (
          <button
            type="button"
            onClick={() => {
              setActiveCode(nextSheet.code);
              setSearchQuery("");
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-semibold text-[#44403C] dark:text-neutral-200 hover:bg-[#FAF9F6] dark:hover:bg-neutral-800 cursor-pointer shadow-xs text-right"
          >
            <div>
              <span className="block text-[10px] text-slate-400">Next</span>
              <span>Section {nextSheet.code}: {nextSheet.title}</span>
            </div>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
