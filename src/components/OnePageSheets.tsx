"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { ONE_PAGE_SHEETS } from "../lib/data/one-page-sheets";
import { OnePageSheetBlockCard } from "./OnePageSheetBlock";

interface OnePageSheetsProps {
  initialSectionCode?: string;
  onBack: () => void;
}

function getBlockSearchText(block: (typeof ONE_PAGE_SHEETS)[number]["blocks"][number]) {
  return JSON.stringify(block).toLowerCase().replaceAll("**", "");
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
  const nextSheet =
    activeIndex < ONE_PAGE_SHEETS.length - 1 ? ONE_PAGE_SHEETS[activeIndex + 1] : null;

  const filteredBlocks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return activeSheet.blocks;
    return activeSheet.blocks.filter((block) =>
      getBlockSearchText(block).includes(query)
    );
  }, [activeSheet, searchQuery]);

  const visualCount = activeSheet.blocks.reduce(
    (total, block) => total + block.visuals.length,
    0
  );
  const ideaCount = activeSheet.blocks.reduce(
    (total, block) => total + block.points.length,
    0
  );
  const hasCharts = activeSheet.blocks.some((block) =>
    block.visuals.some((visual) => visual.kind === "chart")
  );

  const selectSection = (code: string) => {
    setActiveCode(code);
    setSearchQuery("");
  };

  return (
    <div className="one-page-sheet-root mx-auto w-full max-w-[210mm] px-3 py-6 transition-colors sm:px-4 sm:py-8">
      {/* ========================================================= */}
      {/* 1. BRAND HEADER & CONTROLS                                */}
      {/* ========================================================= */}
      <div className="sheet-chrome mb-5 space-y-3">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--white)] p-3.5 shadow-xs dark:bg-neutral-900 sm:p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-academic-serif text-2xl font-bold leading-none tracking-tight text-[var(--green)] dark:text-white">
                    EcBiz
                  </span>
                  <span className="rounded-full border border-[var(--sheet-blush-line)] bg-[var(--sheet-blush)] px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wide text-[var(--sheet-ink-soft)]">
                    1-Page Summary
                  </span>
                  <span className="hidden rounded-full border border-[var(--line)] bg-[var(--sheet-surface)] px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wide text-[var(--muted)] sm:inline-flex">
                    Visual study sheet
                  </span>
                </div>
                <span className="mt-1 font-mono text-[9.5px] text-[var(--muted)] dark:text-neutral-400">
                  Cambridge IGCSE&trade; Business 0264 / 0450
                </span>
              </div>

              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--sheet-surface)] sm:hidden dark:bg-neutral-800 dark:text-neutral-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)] dark:text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search this sheet..."
                  aria-label="Search this summary sheet"
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] py-2 pl-8 pr-8 text-[10.5px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[#97532b] focus:outline-none dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--muted)] hover:text-[var(--ink)] dark:text-neutral-400 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onBack}
                className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--white)] px-3 py-2 text-[10px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--sheet-surface)] dark:bg-neutral-900 dark:text-neutral-200 sm:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sections</span>
              </button>
            </div>
          </div>
        </div>

        {/* Section navigation */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--white)] p-2 shadow-xs dark:bg-neutral-900">
          <div className="flex items-center justify-between px-1.5 pb-1.5">
            <span className="font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[var(--muted)] dark:text-neutral-400">
              Six visual summary sheets
            </span>
            <span className="hidden font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[var(--muted)] dark:text-neutral-400 sm:inline">
              {activeSheet.blocks.length} sub-topics · {visualCount} diagrams
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {ONE_PAGE_SHEETS.map((sheet) => {
              const isActive = sheet.code === activeCode;
              return (
                <button
                  key={sheet.code}
                  type="button"
                  onClick={() => selectSection(sheet.code)}
                  aria-pressed={isActive}
                  className={`group relative overflow-hidden rounded-xl border px-2.5 py-2 text-left transition-all ${
                    isActive
                      ? "border-[var(--green)] bg-[var(--green)] text-white shadow-sm"
                      : "border-[var(--line)] bg-[var(--white)] text-[var(--ink)] hover:border-[var(--sheet-blush-line)] hover:bg-[var(--sheet-surface)] dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`font-mono text-[8px] font-bold uppercase tracking-[0.1em] ${
                        isActive
                          ? "text-[#e4eeb2]"
                          : "text-[var(--sheet-ink-soft)] dark:text-[#e7c9cf]"
                      }`}
                    >
                      Section {sheet.code}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[7.5px] font-bold ${
                        isActive
                          ? "bg-white/15 text-[#e4eeb2]"
                          : "bg-[var(--sheet-blush)] text-[var(--sheet-ink-soft)] dark:bg-[#35262b] dark:text-[#e7c9cf]"
                      }`}
                    >
                      {sheet.blocks.length}
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 line-clamp-2 block text-[10px] font-semibold leading-tight ${
                      isActive ? "text-white" : ""
                    }`}
                  >
                    {sheet.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. AUTHENTIC CENTERED A4 REVISION SHEET                   */}
      {/* ========================================================= */}
      <article className="screen-sheet-document a4-sheet-container mx-auto w-full max-w-[210mm] min-h-[297mm] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--white)] shadow-[0_12px_45px_-12px_rgba(25,46,40,0.18),0_2px_8px_rgba(0,0,0,0.04)] ring-1 ring-black/5 dark:bg-[#111915] dark:ring-white/10 transition-all flex flex-col justify-between">
        <header className="relative overflow-hidden border-b-2 border-[var(--green)] bg-[var(--white)] px-4 py-5 dark:bg-neutral-900 sm:px-6 sm:py-6">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[var(--sheet-blush)]" />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--sheet-blush)] px-2.5 py-1 font-mono text-[8.5px] font-bold uppercase tracking-wide text-[var(--sheet-ink-soft)]">
                  Section {activeSheet.code} of 6
                </span>
                <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)] dark:text-neutral-400">
                  Cambridge 0264 / 0450 · 1-Page Revision Sheet
                </span>
              </div>
              <h1 className="mt-2 font-academic-serif text-2xl font-bold tracking-tight text-[var(--green)] dark:text-white sm:text-3xl">
                {activeSheet.title}
              </h1>
              <p className="mt-1 max-w-3xl text-[11.5px] leading-relaxed text-[var(--muted)] dark:text-neutral-300 sm:text-xs">
                {activeSheet.strap}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:flex">
              <div className="rounded-xl border border-[var(--line)] bg-[var(--sheet-surface)] px-2.5 py-2 text-center min-w-[60px]">
                <div className="font-academic-serif text-xl font-bold leading-none text-[var(--green)] dark:text-[#dce9c8]">
                  {activeSheet.code}
                  <span className="text-[11px] text-[var(--muted)]">/6</span>
                </div>
                <div className="mt-0.5 font-mono text-[7.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Section
                </div>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--sheet-surface)] px-2.5 py-2 text-center min-w-[60px]">
                <div className="font-academic-serif text-xl font-bold leading-none text-[var(--green)] dark:text-[#dce9c8]">
                  {visualCount}
                </div>
                <div className="mt-0.5 font-mono text-[7.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Diagrams
                </div>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--sheet-surface)] px-2.5 py-2 text-center min-w-[60px]">
                <div className="font-academic-serif text-xl font-bold leading-none text-[var(--green)] dark:text-[#dce9c8]">
                  {activeSheet.blocks.length}
                </div>
                <div className="mt-0.5 font-mono text-[7.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Sub-topics
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-1.5 border-t border-dashed border-[var(--line)] pt-3 font-mono text-[8px] font-bold uppercase tracking-wide text-[var(--muted)] dark:text-neutral-400 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 shrink-0 text-[#97532b]" />
              {hasCharts
                ? "Tap chart stages & pyramid tiers"
                : "Diagrams, formulas & comparison cards"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border border-[var(--sheet-blush-line)] bg-[var(--sheet-blush)]" />
              Blush = topic anchor
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border border-[var(--sheet-sage-line)] bg-[var(--sheet-sage)]" />
              Sage = exam takeaway
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[7.5px] font-mono text-[var(--muted)] dark:text-neutral-400 ml-auto">
              A4 Sheet · 210 × 297 mm
            </span>
          </div>
        </header>

        <div className="bg-[var(--paper)] p-3 dark:bg-[#0d1613] sm:p-5">
          {searchQuery && (
            <div
              role="status"
              aria-live="polite"
              className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--white)] px-3 py-2 text-[10px] text-[var(--muted)] dark:bg-neutral-900 dark:text-neutral-400"
            >
              <span>
                {filteredBlocks.length} of {activeSheet.blocks.length} sub-topics
                match &ldquo;{searchQuery}&rdquo;
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="font-semibold text-[#97532b] hover:underline dark:text-[#e6b39b]"
              >
                Clear
              </button>
            </div>
          )}

          {filteredBlocks.length > 0 ? (
            <div className="space-y-3.5">
              {filteredBlocks.map((block) => (
                <OnePageSheetBlockCard key={block.code} block={block} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--white)] px-5 py-10 text-center dark:bg-neutral-900">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--sheet-sage)] text-[var(--green)] dark:text-[#dce9c8]">
                <Search className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs font-semibold text-[var(--ink)] dark:text-white">
                No sub-topics matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-[10px] font-semibold text-[#97532b] hover:underline dark:text-[#e6b39b]"
              >
                Clear search filter
              </button>
            </div>
          )}
        </div>

        <footer className="flex flex-col items-center justify-between gap-1.5 border-t border-[var(--line)] bg-[var(--white)] px-4 py-3 font-mono text-[8px] text-[var(--muted)] dark:bg-neutral-900 dark:text-neutral-400 sm:flex-row sm:px-6">
          <span>
            EcBiz · Section {activeSheet.code} 1-Page Revision Sheet · Cambridge IGCSE™ Business 0264 / 0450 · Page 1 of 1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="h-2.5 w-2.5 text-[#97532b]" />
            {ideaCount} key ideas · Define · Explain · Calculate · Recommend
          </span>
        </footer>
      </article>

      {/* ========================================================= */}
      {/* 3. PAGER                                                  */}
      {/* ========================================================= */}
      <div className="sheet-chrome mt-5 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
        {prevSheet ? (
          <button
            type="button"
            onClick={() => selectSection(prevSheet.code)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--white)] px-3 py-2 text-left text-[10px] font-semibold text-[var(--ink)] shadow-xs transition-colors hover:bg-[var(--sheet-surface)] dark:bg-neutral-900 dark:text-neutral-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              <span className="block font-mono text-[7.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Previous
              </span>
              Section {prevSheet.code}: {prevSheet.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextSheet ? (
          <button
            type="button"
            onClick={() => selectSection(nextSheet.code)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--white)] px-3 py-2 text-right text-[10px] font-semibold text-[var(--ink)] shadow-xs transition-colors hover:bg-[var(--sheet-surface)] dark:bg-neutral-900 dark:text-neutral-200"
          >
            <span>
              <span className="block font-mono text-[7.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Next
              </span>
              Section {nextSheet.code}: {nextSheet.title}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}

export { OnePageSheets as OnePageSummary };
export default OnePageSheets;
