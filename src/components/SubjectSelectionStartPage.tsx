import React from "react";
import { QUIZLET_FOLDER_URL } from "../lib/data/glossary";

interface SubjectSelectionStartPageProps {
  onSelectBusiness: () => void;
  onSelectEcons: () => void;
  onOpenBusinessGlossary: () => void;
  onSelectOfficialPastPapers?: () => void;
  onSelectPaper2?: () => void;
  onSelectEconsDiagrams?: () => void;
  onSelectEconsGlossary?: () => void;
  onSelectEconsBranch?: () => void;
  onSelectBusinessSection?: (sectionCode: string, topicCode?: string) => void;
  onSelectEconsSection?: (sectionCode: string, topicCode?: string) => void;
  onOpenFinanceExam?: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function SubjectSelectionStartPage({
  onSelectBusiness,
  onSelectEcons,
  onOpenBusinessGlossary,
  onSelectOfficialPastPapers,
  onSelectPaper2,
  onSelectBusinessSection,
  onOpenFinanceExam,
  theme,
  onToggleTheme,
}: SubjectSelectionStartPageProps) {
  const handleOpenQuizlet = () => {
    window.open(QUIZLET_FOLDER_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0C1322] text-[#1C1917] dark:text-[#E2E8F0] transition-colors flex flex-col justify-between">
      {/* Top Banner Navigation */}
      <header className="border-b border-[#E7E5E4] dark:border-[#1E293B] px-4 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-academic-serif text-2xl font-bold tracking-tight text-[#0F2042] dark:text-[#F1F5F9]">
            EcBiz Study
          </span>
          <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8] border-l border-[#D6D3D1] dark:border-[#334155] pl-3 hidden sm:inline">
            CIE Cambridge Assessment Platform
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle Dark Mode"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#D6D3D1] dark:border-[#334155] bg-white dark:bg-[#162032] text-xs font-medium text-[#44403C] dark:text-[#E2E8F0] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            {theme === "dark" ? <span>☀ Light Theme</span> : <span>🌙 Dark Theme</span>}
          </button>
        </div>
      </header>

      {/* Main Start Screen Container */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex-1 flex flex-col justify-center">
        {/* Editorial Subheader */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <span>●</span>
            <span>Cambridge International Examinations</span>
          </div>
          <h1 className="font-academic-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F2042] dark:text-[#F1F5F9] leading-tight mb-3">
            Select Your Examination Subject
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] dark:text-[#94A3B8]">
            Practice with authentic CIE Cambridge case studies, verified mark schemes, and strict rule-based assessment.
          </p>
        </div>

        {/* Two-Column Grid: Business Studies on the Left, Economics on the Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* ========================================================= */}
          {/* LEFT COLUMN: BUSINESS STUDIES (FEATURING FEATURES + 3 BUTTONS) */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-[#162032] border-2 border-[#0F2042] dark:border-[#38BDF8] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div>
              {/* Badge & Subject Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-[#0F2042] text-white dark:bg-[#38BDF8] dark:text-[#0C1322] text-xs font-mono font-bold uppercase tracking-wider">
                  CIE Cambridge 0264 / 0450
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Syllabus Suite
                </span>
              </div>

              <h2 className="font-academic-serif text-2xl sm:text-3xl font-bold text-[#0F2042] dark:text-[#F1F5F9] mb-2">
                Business Studies
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#94A3B8] leading-relaxed mb-6">
                Comprehensive preparation platform for Cambridge IGCSE / O Level Business Studies, with an authentic 40-scenario case study database, verified 160-question mark schemes, and instant AI senior examiner grading.
              </p>

              {/* Business Features List */}
              <div className="space-y-3 mb-8">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8]">
                  Key Business Features:
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>40 Authentic Paper 1 Case Scenarios:</strong> Full 120–160 word case study stems across Section 1 (Business Activity) and Section 2 (People in Business).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>160 Verified Exam Prompts:</strong> 2m definition, 4m explanation, 6m analysis, and 8m evaluative questions with full model answers.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>Strict Rule-Based Evaluation:</strong> Automatic keyword scanning sets AO2 Application to 0 if case context words are missing, and AO4 Evaluation to 0 without evaluative reasoning.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>Local Senior Examiner AI (Qwen 0.5B):</strong> Private in-browser LLM evaluation of syllabus knowledge (AO1) and causal analytical chains (AO3).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>Paper 2 Specimen & Section 5 Finance Exam:</strong> Full case study inserts, Appendices, Income Statements, Balance Sheets, and Break-Even calculations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>
                      <strong>Complete 0264 Glossary & Consolidation:</strong> 150+ syllabus definitions with exam-tested advice, Google Docs consolidation, and Quizlet flashcards.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Straight Vertical Stack of 3 Buttons: Enter Business -> Glossary -> Quizlet */}
            <div className="flex flex-col gap-3 pt-4 border-t border-[#E7E5E4] dark:border-[#1E293B]">
              {/* Button 1: Enter Business (Primary) */}
              <button
                type="button"
                onClick={onSelectBusiness}
                className="w-full py-3.5 px-6 rounded-xl bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0C1322] font-academic-serif text-base font-bold shadow-md hover:bg-[#1E3A8A] dark:hover:bg-[#0284C7] transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Enter Business</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>

              {/* Button 2: Glossary (Below Enter Business) */}
              <button
                type="button"
                onClick={onOpenBusinessGlossary}
                className="w-full py-3 px-6 rounded-xl bg-[#FAF9F6] dark:bg-[#0F172A] border-2 border-slate-300 dark:border-slate-700 text-[#0F2042] dark:text-[#F1F5F9] font-academic-serif text-sm font-semibold hover:border-[#0F2042] dark:hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#162032] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>📖 0264 Syllabus Glossary & Definitions</span>
              </button>

              {/* Button 3: Quizlet (Below Glossary) */}
              <button
                type="button"
                onClick={handleOpenQuizlet}
                className="w-full py-3 px-6 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
                title="Open Jayden_TAN53's Quizlet flashcards folder in a new tab"
              >
                <span>⚡ Quizlet 0264 Flashcards Folder ↗</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: ECONOMICS ("DONT BOTHER DEVELOPING THAT")   */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white/70 dark:bg-[#162032]/60 border border-[#E7E5E4] dark:border-[#1E293B] rounded-2xl p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold uppercase tracking-wider">
                  CIE Cambridge 0455 / 2281
                </span>
                <span className="text-xs font-mono text-slate-500">
                  Reference Only
                </span>
              </div>

              <h2 className="font-academic-serif text-2xl sm:text-3xl font-bold text-[#0F2042] dark:text-[#F1F5F9] mb-2">
                Economics
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#94A3B8] leading-relaxed mb-6">
                CIE Cambridge 0455 Economics syllabus modules, diagrams, and past paper reference tools. Basic reference module kept lightweight and non-intrusive.
              </p>

              <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0C1322] border border-slate-200 dark:border-slate-800 mb-6">
                <h4 className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Reference Syllabus Areas:
                </h4>
                <ul className="space-y-1.5 text-xs text-[#57534E] dark:text-[#94A3B8]">
                  <li>• Section 1: The Basic Economic Problem & PPC</li>
                  <li>• Section 2: Allocation of Resources & Price Mechanism</li>
                  <li>• Section 3: Microeconomic Decision Makers</li>
                  <li>• Section 4: Government and the Macroeconomy</li>
                  <li>• Section 5: Economic Development & Living Standards</li>
                  <li>• Section 6: International Trade & Exchange Rates</li>
                </ul>
              </div>
            </div>

            {/* Simple Button for Economics */}
            <div className="pt-4 border-t border-[#E7E5E4] dark:border-[#1E293B]">
              <button
                type="button"
                onClick={onSelectEcons}
                className="w-full py-3 px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#162032] text-[#0F2042] dark:text-[#E2E8F0] font-academic-serif text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Enter Economics</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer subtle attribution */}
        <div className="mt-12 text-center text-xs text-[#78716C] dark:text-[#64748B]">
          EcBiz Study · CIE Cambridge 0264 / 0450 Business Studies & 0455 Economics Practice Platform
        </div>
      </main>
    </div>
  );
}
