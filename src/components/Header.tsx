"use client";

import React from "react";

interface HeaderProps {
  currentSubject: "business" | "econs";
  activeTab: string;
  setActiveTab: (tab: any) => void;
  onSwitchSubject: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  submissionCount: number;
  onOpenStudySpace?: () => void;
}

export function Header({
  currentSubject,
  activeTab,
  setActiveTab,
  onSwitchSubject,
  theme,
  onToggleTheme,
  submissionCount,
  onOpenStudySpace,
}: HeaderProps) {
  const isBusiness = currentSubject === "business";

  return (
    <header className="sticky top-0 z-50 bg-[#FAF9F6]/95 dark:bg-black/95 backdrop-blur-md border-b border-[#E7E5E4] dark:border-neutral-800 px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 transition-colors">
      {/* Zone 1: Wordmark */}
      <div className="flex items-center gap-3">
        <button
          onClick={onSwitchSubject}
          title="Return to Subject Selection"
          className="text-left group flex items-center gap-2.5 focus:outline-none cursor-pointer"
        >
          <span className="font-academic-serif text-lg sm:text-xl font-bold tracking-tight text-[#0F2042] dark:text-white whitespace-nowrap shrink-0">
            {isBusiness ? "EcBiz · Business" : "EcBiz · Economics"}
          </span>
          <span className="text-xs font-mono text-[#78716C] dark:text-neutral-400 border-l border-[#D6D3D1] dark:border-neutral-700 pl-2.5 hidden sm:inline">
            {isBusiness ? "CIE 0264 / 0450" : "CIE 0455 / 2281"}
          </span>
        </button>
      </div>

      {/* Zone 2: Navigation links solely for the active subject */}
      <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-xs sm:text-sm font-medium text-[#57534E] dark:text-neutral-300">
        {isBusiness ? (
          <>
            <button
              onClick={() => setActiveTab("practice")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "practice"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Practice Studio
            </button>
            <button
              onClick={() => setActiveTab("quick-quiz")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "quick-quiz"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : "text-[#8B1E1E] dark:text-rose-400 font-semibold"
              }`}
            >
              <span>⚡ Quick Quiz</span>
            </button>
            <button
              onClick={() => setActiveTab("sections")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "sections"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              <span>Sections & Chapters</span>
            </button>
            <button
              onClick={() => setActiveTab("glossary")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "glossary"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              0264 Glossary
            </button>
            <button
              onClick={() => setActiveTab("archive")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "archive"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Specimen Papers & PDFs
            </button>
            <button
              onClick={() => setActiveTab("progress")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "progress"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Progress Ledger
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveTab("econs-practice")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "econs-practice"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Econs Studio
            </button>
            <button
              onClick={() => setActiveTab("econs-diagrams")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "econs-diagrams"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Market Diagrams
            </button>
            <button
              onClick={() => setActiveTab("econs-glossary")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "econs-glossary"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              0455 Glossary
            </button>
            <button
              onClick={() => setActiveTab("econs-branch")}
              className={`hover:text-[#0F2042] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === "econs-branch"
                  ? "text-[#0F2042] dark:text-white border-b-2 border-[#0F2042] dark:border-white font-semibold"
                  : ""
              }`}
            >
              Branch Overview
            </button>
          </>
        )}
      </nav>

      {/* Zone 3: Actions (Study Space + Feedback + Theme Toggle + Switch Subject) */}
      <div className="flex items-center gap-2 shrink-0">
        {onOpenStudySpace && (
          <button
            onClick={onOpenStudySpace}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Aesthetic Study Space with Lo-Fi & Pomodoro"
          >
            <span>🎧</span>
            <span className="hidden sm:inline">Study Space</span>
          </button>
        )}

        <a
          href="https://forms.gle/6X2CAR1LkSQGRBx68"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#0F2042] dark:text-neutral-200 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          title="Report a bug or suggest an improvement"
        >
          <span className="text-amber-600 dark:text-amber-400">💡</span>
          <span className="hidden sm:inline">Report Bug / Suggestion</span>
          <span className="sm:hidden">Feedback</span>
          <span className="text-[10px] opacity-70">↗</span>
        </a>

        <button
          onClick={onToggleTheme}
          aria-label="Toggle Dark Mode"
          className="p-1.5 sm:p-2 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-[#57534E] dark:text-neutral-300 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
        >
          {theme === "dark" ? "☀" : "🌙"}
        </button>

        <button
          onClick={onSwitchSubject}
          className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#0F2042] dark:text-white hover:bg-[#F5F5F4] dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          ⇄ Switch Subject
        </button>
      </div>
    </header>
  );
}
