import React, { useState } from "react";
import { SYLLABUS_SECTIONS, SyllabusSection, SyllabusTopic } from "../lib/data/syllabus-topics";
import { QUIZLET_FOLDER_URL } from "../lib/data/glossary";

export interface EconsSectionData {
  code: string;
  title: string;
  description: string;
  chapters: {
    code: string;
    title: string;
    keyConcepts: string[];
    diagram?: string;
  }[];
}

export const ECONS_SECTIONS: EconsSectionData[] = [
  {
    code: "1",
    title: "1. The Basic Economic Problem",
    description: "Finite resources and infinite wants, factors of production, scarcity, opportunity cost, and PPC.",
    chapters: [
      {
        code: "1.1",
        title: "1.1 The Nature of the Economic Problem",
        keyConcepts: ["Finite resources vs infinite wants", "Scarcity", "Needs vs wants"],
      },
      {
        code: "1.2",
        title: "1.2 Factors of Production",
        keyConcepts: ["Land (rent)", "Labour (wages)", "Capital (interest)", "Enterprise (profit)", "Factor mobility"],
      },
      {
        code: "1.3",
        title: "1.3 Opportunity Cost & PPC",
        keyConcepts: ["Opportunity cost definition", "PPC Frontier shifts", "Movement along PPC", "Productive efficiency"],
        diagram: "Production Possibility Curve",
      },
    ],
  },
  {
    code: "2",
    title: "2. The Allocation of Resources",
    description: "Price mechanism, demand and supply curves, equilibrium price, price elasticity (PED/PES), and market failure.",
    chapters: [
      {
        code: "2.1",
        title: "2.1 Microeconomics & Macroeconomics",
        keyConcepts: ["Individual decision makers vs whole economy", "Economic agents"],
      },
      {
        code: "2.2",
        title: "2.2 Role of Markets in Allocating Resources",
        keyConcepts: ["Price mechanism", "Signalling, incentive, rationing functions"],
      },
      {
        code: "2.3",
        title: "2.3 Demand",
        keyConcepts: ["Law of demand", "Demand curve shifts vs movements", "Income, substitutes, complements"],
        diagram: "Demand Curve Shift",
      },
      {
        code: "2.4",
        title: "2.4 Supply",
        keyConcepts: ["Law of supply", "Supply curve shifts vs movements", "Cost of production, taxes, subsidies"],
        diagram: "Supply Curve Shift",
      },
      {
        code: "2.5",
        title: "2.5 Price Determination & Equilibrium",
        keyConcepts: ["Market clearing price", "Excess demand (shortage)", "Excess supply (surplus)"],
      },
      {
        code: "2.6",
        title: "2.6 Price Elasticity of Demand (PED)",
        keyConcepts: ["PED formula", "Elastic (>1) vs Inelastic (<1)", "Total revenue effects"],
      },
      {
        code: "2.7",
        title: "2.7 Price Elasticity of Supply (PES)",
        keyConcepts: ["PES formula", "Determinants of PES (spare capacity, stocks, time)"],
      },
      {
        code: "2.8",
        title: "2.8 Market Economic System & Market Failure",
        keyConcepts: ["Negative & positive externalities", "Merit & demerit goods", "Public goods", "Monopoly power"],
        diagram: "Externalities Diagram",
      },
    ],
  },
  {
    code: "3",
    title: "3. Microeconomic Decision Makers",
    description: "Money and banking, households spending and saving, workers wage determination, and firms production costs.",
    chapters: [
      {
        code: "3.1",
        title: "3.1 Money and Banking",
        keyConcepts: ["Functions & characteristics of money", "Commercial banks vs Central bank"],
      },
      {
        code: "3.2",
        title: "3.2 Households",
        keyConcepts: ["Influences on spending, saving, and borrowing", "Disposable income"],
      },
      {
        code: "3.3",
        title: "3.3 Workers",
        keyConcepts: ["Wage determination", "Specialisation & division of labour", "Trade unions"],
      },
      {
        code: "3.4",
        title: "3.4 Firms & Scale of Production",
        keyConcepts: ["Fixed vs variable costs", "Total vs average revenue", "Internal & external economies of scale"],
      },
    ],
  },
  {
    code: "4",
    title: "4. Government and the Macroeconomy",
    description: "Macroeconomic aims, fiscal policy, monetary policy, supply-side policy, GDP growth, unemployment, and inflation.",
    chapters: [
      {
        code: "4.1",
        title: "4.1 Role of Government & Macro Aims",
        keyConcepts: ["Economic growth", "Low unemployment", "Price stability (low inflation)", "BOP stability"],
      },
      {
        code: "4.2",
        title: "4.2 Fiscal Policy",
        keyConcepts: ["Direct vs indirect taxation", "Government expenditure", "Budget deficit vs surplus", "Expansionary vs contractionary"],
      },
      {
        code: "4.3",
        title: "4.3 Monetary Policy",
        keyConcepts: ["Interest rates", "Money supply", "Exchange rate manipulation"],
      },
      {
        code: "4.4",
        title: "4.4 Supply-Side Policies",
        keyConcepts: ["Education & training", "Infrastructure spending", "Deregulation & privatisation"],
      },
      {
        code: "4.5",
        title: "4.5 Economic Growth & Recession",
        keyConcepts: ["GDP measurement", "Real vs nominal GDP", "Causes and consequences of growth"],
      },
      {
        code: "4.6",
        title: "4.6 Employment & Unemployment",
        keyConcepts: ["Frictional, structural, cyclical, seasonal unemployment", "Costs of unemployment"],
      },
      {
        code: "4.7",
        title: "4.7 Inflation & Deflation",
        keyConcepts: ["Consumer Price Index (CPI) basket", "Demand-pull vs cost-push inflation"],
      },
    ],
  },
  {
    code: "5",
    title: "5. Economic Development",
    description: "Living standards, Human Development Index (HDI), poverty alleviation, population trends, and development disparities.",
    chapters: [
      {
        code: "5.1",
        title: "5.1 Living Standards & HDI",
        keyConcepts: ["Real GDP per capita", "Human Development Index (life expectancy, schooling, GNI)"],
      },
      {
        code: "5.2",
        title: "5.2 Poverty",
        keyConcepts: ["Absolute vs relative poverty", "Policies to alleviate poverty (cash transfers, minimum wage)"],
      },
      {
        code: "5.3",
        title: "5.3 Population",
        keyConcepts: ["Birth rate, death rate, net migration", "Ageing population & dependency ratio"],
      },
      {
        code: "5.4",
        title: "5.4 Development Disparities",
        keyConcepts: ["Differences in income, healthcare, education between developed and developing nations"],
      },
    ],
  },
  {
    code: "6",
    title: "6. International Trade and Globalisation",
    description: "Free trade, protectionism, balance of payments current account, and floating vs fixed exchange rates.",
    chapters: [
      {
        code: "6.1",
        title: "6.1 Specialisation & Free Trade",
        keyConcepts: ["Benefits of international trade", "Comparative advantage principles"],
      },
      {
        code: "6.2",
        title: "6.2 Trade Protectionism",
        keyConcepts: ["Tariffs, quotas, embargoes, subsidies", "Arguments for and against protectionism"],
      },
      {
        code: "6.3",
        title: "6.3 Balance of Payments Current Account",
        keyConcepts: ["Trade in goods, services, primary income, secondary income", "Deficits vs surpluses"],
      },
      {
        code: "6.4",
        title: "6.4 Exchange Rates",
        keyConcepts: ["Floating vs fixed exchange rates", "Appreciation vs depreciation (SPICED vs WPIDEC)"],
      },
    ],
  },
];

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
  onSelectEconsDiagrams,
  onSelectEconsGlossary,
  onSelectEconsBranch,
  onSelectBusinessSection,
  onSelectEconsSection,
  onOpenFinanceExam,
  theme,
  onToggleTheme,
}: SubjectSelectionStartPageProps) {
  // Desktop hover vs mobile click state for Business Sections
  const [hoveredBusinessSection, setHoveredBusinessSection] = useState<string | null>(null);
  const [expandedBusinessSection, setExpandedBusinessSection] = useState<string | null>("1"); // Section 1 open by default

  // Desktop hover vs mobile click state for Economics Sections
  const [hoveredEconsSection, setHoveredEconsSection] = useState<string | null>(null);
  const [expandedEconsSection, setExpandedEconsSection] = useState<string | null>(null);

  // Active business section to display chapters for:
  // On desktop hover it previews the hovered section; if not hovering, it stays on the clicked/selected one
  const activeBusinessCode = hoveredBusinessSection || expandedBusinessSection;
  const activeEconsCode = hoveredEconsSection || expandedEconsSection;

  const handleToggleBusinessSection = (code: string) => {
    setExpandedBusinessSection((prev) => (prev === code ? null : code));
  };

  const handleToggleEconsSection = (code: string) => {
    setExpandedEconsSection((prev) => (prev === code ? null : code));
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0C1322] text-[#1C1917] dark:text-[#E2E8F0] transition-colors pb-20">
      {/* Top Banner with Dark Mode Toggle */}
      <div className="border-b border-[#E7E5E4] dark:border-[#1E293B] px-4 sm:px-6 lg:px-12 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-academic-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0F2042] dark:text-[#F1F5F9]">
            EcBiz Study
          </span>
          <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8] border-l border-[#D6D3D1] dark:border-[#334155] pl-2.5 hidden sm:inline">
            CIE Cambridge Assessment Platform
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle Dark Mode"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D6D3D1] dark:border-[#334155] bg-white dark:bg-[#162032] text-xs font-medium text-[#44403C] dark:text-[#E2E8F0] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            {theme === "dark" ? <span>☀ Light Theme</span> : <span>🌙 Dark Theme</span>}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Editorial Subheader & Architecture Notice */}
        <div className="max-w-3xl mb-8">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <span>●</span>
            <span>Cambridge 0264 / 0450 Business & 0455 / 2281 Economics</span>
          </div>
          <h1 className="font-academic-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2042] dark:text-[#F1F5F9] leading-tight mb-3">
            Syllabus Sections & Chapters
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#94A3B8] leading-relaxed">
            The sections are displayed below. <strong>Hover on desktop or click/tap on mobile</strong> to reveal the specific chapters under each section. Jump straight into practice, consolidation docs, or past papers.
          </p>
        </div>

        {/* Database vs Official Past Papers Notice Bar */}
        <div className="mb-10 p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1 rounded-md bg-emerald-600 text-white font-bold text-xs">✓</span>
            <span className="text-emerald-950 dark:text-emerald-200">
              <strong>Authentic Database Active:</strong> Sections 1 & 2 use the verified 40-scenario database (120–150 word case studies with 2m, 4m, 6m, 8m prompts and strict keyword rule enforcement). Sections 3, 4, 5, 6 will be added soon.
            </span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 1. BUSINESS STUDIES SECTIONS FIRST (FLAT LINES)            */}
        {/* ========================================================= */}
        <div className="mb-14">
          <div className="border-b-2 border-[#0F2042] dark:border-[#38BDF8] pb-2.5 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8]">
                Module 01
              </span>
              <span className="text-[#D6D3D1] dark:text-[#334155]">/</span>
              <h2 className="font-academic-serif text-xl sm:text-2xl font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                Business Studies Sections (CIE 0264 / 0450)
              </h2>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              6 Sections · Hover/Tap for Chapters
            </span>
          </div>

          {/* Flat lines list for the 6 Business Sections */}
          <div className="divide-y divide-[#E7E5E4] dark:divide-[#1E293B] border-b border-[#E7E5E4] dark:border-[#1E293B]">
            {SYLLABUS_SECTIONS.map((sec) => {
              const isOpen = activeBusinessCode === sec.code;
              const hasDatabase = sec.code === "1" || sec.code === "2";

              return (
                <div
                  key={sec.code}
                  onMouseEnter={() => setHoveredBusinessSection(sec.code)}
                  onMouseLeave={() => setHoveredBusinessSection(null)}
                  className={`transition-colors ${
                    isOpen
                      ? "bg-white/80 dark:bg-[#162032]/80 shadow-xs"
                      : "hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/40"
                  }`}
                >
                  {/* Section Main Row (Always visible flat line) */}
                  <div
                    onClick={() => handleToggleBusinessSection(sec.code)}
                    className="py-4 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <span className="px-2.5 py-1 rounded bg-[#0F2042] text-white dark:bg-[#38BDF8] dark:text-[#0C1322] font-mono font-bold text-xs shrink-0">
                        Section {sec.code}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-academic-serif text-base sm:text-lg font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                            {sec.title}
                          </h3>
                          {hasDatabase ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono font-bold text-[10px] uppercase">
                              Database Active · 20 Sets
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                              Chapters Available
                            </span>
                          )}
                          {sec.code === "5" && onOpenFinanceExam && (
                            <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[10px]">
                              Finance Exam Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5 max-w-2xl">
                          {sec.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
                      <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                        {sec.topics.length} Chapters
                      </span>
                      <span className="text-xs font-bold text-[#0F2042] dark:text-[#38BDF8] flex items-center gap-1">
                        <span>{isOpen ? "Collapse ▲" : "View Chapters ▼"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Expanded Specific Chapters Drawer (Revealed on Desktop Hover or Mobile Click) */}
                  {isOpen && (
                    <div className="px-3 sm:px-6 pb-5 pt-1 space-y-3 bg-[#F8FAFC]/50 dark:bg-[#0F172A]/50 border-t border-slate-200/60 dark:border-slate-800/60">
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8]">
                          Specific Chapters Under Section {sec.code}:
                        </span>
                        <div className="flex items-center gap-2">
                          {sec.consolidationDocUrl && (
                            <a
                              href={sec.consolidationDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <span>📄 Google Docs Consolidation ↗</span>
                            </a>
                          )}
                          {sec.code === "5" && onOpenFinanceExam && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenFinanceExam();
                              }}
                              className="px-2.5 py-1 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors shadow-xs"
                            >
                              Open Finance Exam (5.1 & 5.2) 📝
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Chapters Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {sec.topics.map((topic: SyllabusTopic) => (
                          <div
                            key={topic.code}
                            onClick={() => {
                              if (onSelectBusinessSection) {
                                onSelectBusinessSection(sec.code, topic.code);
                              } else {
                                onSelectBusiness();
                              }
                            }}
                            className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#162032] hover:border-[#0F2042] dark:hover:border-[#38BDF8] transition-all cursor-pointer group flex flex-col justify-between shadow-xs"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[#0F2042]/10 dark:bg-[#38BDF8]/10 text-[#0F2042] dark:text-[#38BDF8]">
                                  Chapter {topic.code}
                                </span>
                                <span className="text-[10px] font-bold text-[#0F2042] dark:text-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity">
                                  Practice Chapter →
                                </span>
                              </div>
                              <h4 className="font-academic-serif text-sm font-bold text-[#0F2042] dark:text-[#F1F5F9] group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                                {topic.title}
                              </h4>
                              <p className="text-[11px] text-[#78716C] dark:text-[#94A3B8] mt-1 line-clamp-2">
                                {topic.keyConcepts.join(" · ")}
                              </p>
                            </div>

                            <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-[#78716C] dark:text-[#94A3B8]">
                              <span>Command: {topic.commandWordEmphasis.slice(0, 3).join(", ")}</span>
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                {hasDatabase ? "2m 4m 6m 8m Prompts" : `${topic.sampleQuestionsCount} Questions`}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[11px] text-[#78716C] dark:text-[#94A3B8] italic">
                          Click any chapter card above to start practice directly on that topic.
                        </span>
                        <button
                          onClick={() => {
                            if (onSelectBusinessSection) {
                              onSelectBusinessSection(sec.code);
                            } else {
                              onSelectBusiness();
                            }
                          }}
                          className="px-4 py-2 bg-[#0F2042] hover:bg-[#1E3A8A] text-white dark:bg-[#38BDF8] dark:text-[#0C1322] font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer"
                        >
                          Practice All Section {sec.code} Questions →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Flat line: Official Cambridge Past Papers Archive (Separate from topical database) */}
          <div className="mt-4 pt-4 border-t border-dashed border-[#D6D3D1] dark:border-[#334155] divide-y divide-[#E7E5E4] dark:divide-[#1E293B]">
            <div className="py-3 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/60 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-mono font-bold text-[10px] uppercase">
                    Official Past Papers Archive
                  </span>
                  <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                    189 Verified Past Questions
                  </span>
                </div>
                <h4 className="font-academic-serif text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                  Official Cambridge Exam Question Bank (0450 / 0264)
                </h4>
                <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">
                  Authentic past paper questions from actual Cambridge exam series (2017–2025). Filter by paper code, unit, and mark values (2, 4, 6, 8 marks).
                </p>
              </div>
              <button
                onClick={onSelectOfficialPastPapers || onSelectBusiness}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:text-white font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 self-start md:self-auto cursor-pointer"
              >
                Open Past Papers Archive →
              </button>
            </div>

            {/* Flat line: 0264 Complete Syllabus Glossary */}
            <div className="py-3 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/60 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[10px] uppercase">
                    Terminology Mastery
                  </span>
                  <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                    110+ Official Definitions
                  </span>
                </div>
                <h4 className="font-academic-serif text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                  0264 Syllabus Glossary & Quizlet Sync
                </h4>
                <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">
                  Master definition accuracy for 2-mark Part (a) questions. Includes offline flashcards and Quizlet folder integration.
                </p>
              </div>
              <button
                onClick={onOpenBusinessGlossary}
                className="px-4 py-2 border border-[#D6D3D1] dark:border-[#334155] bg-white dark:bg-[#162032] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 self-start md:self-auto cursor-pointer"
              >
                Open Glossary →
              </button>
            </div>

            {/* Flat line: Paper 2 Specimen Insert */}
            <div className="py-3 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/60 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-mono font-bold text-[10px] uppercase">
                    Paper 2 Case Studies
                  </span>
                  <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                    Multi-Part Case Studies (12 Marks)
                  </span>
                </div>
                <h4 className="font-academic-serif text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                  Cambridge Paper 2 Specimen Insert & In-Depth Scenarios
                </h4>
                <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">
                  Practice comprehensive, multi-page business scenarios with in-depth evaluation criteria.
                </p>
              </div>
              <button
                onClick={onSelectPaper2 || onSelectBusiness}
                className="px-4 py-2 border border-[#D6D3D1] dark:border-[#334155] bg-white dark:bg-[#162032] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 self-start md:self-auto cursor-pointer"
              >
                View Paper 2 Insert →
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. ECONOMICS SECTIONS (FLAT LINES, EXACT SAME PATTERN)    */}
        {/* ========================================================= */}
        <div>
          <div className="border-b-2 border-emerald-600 dark:border-emerald-400 pb-2.5 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Module 02
              </span>
              <span className="text-[#D6D3D1] dark:text-[#334155]">/</span>
              <h2 className="font-academic-serif text-xl sm:text-2xl font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                Economics Sections (CIE 0455 / 2281)
              </h2>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              6 Units · Hover/Tap for Chapters
            </span>
          </div>

          {/* Flat lines list for the 6 Economics Units */}
          <div className="divide-y divide-[#E7E5E4] dark:divide-[#1E293B] border-b border-[#E7E5E4] dark:border-[#1E293B]">
            {ECONS_SECTIONS.map((unit) => {
              const isOpen = activeEconsCode === unit.code;

              return (
                <div
                  key={unit.code}
                  onMouseEnter={() => setHoveredEconsSection(unit.code)}
                  onMouseLeave={() => setHoveredEconsSection(null)}
                  className={`transition-colors ${
                    isOpen
                      ? "bg-white/80 dark:bg-[#162032]/80 shadow-xs"
                      : "hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/40"
                  }`}
                >
                  {/* Unit Main Row */}
                  <div
                    onClick={() => handleToggleEconsSection(unit.code)}
                    className="py-4 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <span className="px-2.5 py-1 rounded bg-emerald-700 text-white dark:bg-emerald-400 dark:text-[#0C1322] font-mono font-bold text-xs shrink-0">
                        Unit {unit.code}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-academic-serif text-base sm:text-lg font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                            {unit.title}
                          </h3>
                        </div>
                        <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5 max-w-2xl">
                          {unit.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
                      <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                        {unit.chapters.length} Chapters
                      </span>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <span>{isOpen ? "Collapse ▲" : "View Chapters ▼"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Expanded Specific Chapters Drawer for Economics */}
                  {isOpen && (
                    <div className="px-3 sm:px-6 pb-5 pt-1 space-y-3 bg-[#F8FAFC]/50 dark:bg-[#0F172A]/50 border-t border-slate-200/60 dark:border-slate-800/60">
                      <div className="pt-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                          Specific Chapters Under Unit {unit.code}:
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {unit.chapters.map((ch) => (
                          <div
                            key={ch.code}
                            onClick={() => {
                              if (onSelectEconsSection) {
                                onSelectEconsSection(unit.code, ch.code);
                              } else {
                                onSelectEcons();
                              }
                            }}
                            className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#162032] hover:border-emerald-600 dark:hover:border-emerald-400 transition-all cursor-pointer group flex flex-col justify-between shadow-xs"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                                  Chapter {ch.code}
                                </span>
                                {ch.diagram && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                                    📈 {ch.diagram}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-academic-serif text-sm font-bold text-[#0F2042] dark:text-[#F1F5F9] group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                                {ch.title}
                              </h4>
                              <p className="text-[11px] text-[#78716C] dark:text-[#94A3B8] mt-1 line-clamp-2">
                                {ch.keyConcepts.join(" · ")}
                              </p>
                            </div>

                            <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                              <span>Practice Chapter →</span>
                              <span>2m 4m 6m 8m Prompts</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[11px] text-[#78716C] dark:text-[#94A3B8] italic">
                          Click any chapter to launch targeted Economics practice.
                        </span>
                        <button
                          onClick={() => {
                            if (onSelectEconsSection) {
                              onSelectEconsSection(unit.code);
                            } else {
                              onSelectEcons();
                            }
                          }}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-emerald-400 dark:text-[#0C1322] font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer"
                        >
                          Practice Unit {unit.code} Questions →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Flat lines: Economics Tools */}
          <div className="mt-4 pt-4 border-t border-dashed border-[#D6D3D1] dark:border-[#334155] divide-y divide-[#E7E5E4] dark:divide-[#1E293B]">
            <div className="py-3 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/60 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono font-bold text-[10px] uppercase">
                    Visual Diagrams
                  </span>
                  <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                    Interactive Blueprints
                  </span>
                </div>
                <h4 className="font-academic-serif text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                  Interactive Economics Curves & Blueprints
                </h4>
                <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">
                  Manipulate PPC frontiers, supply/demand curve shifts, and negative externalities with real-time feedback.
                </p>
              </div>
              <button
                onClick={onSelectEconsDiagrams || onSelectEcons}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-emerald-400 dark:text-[#0C1322] font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 self-start md:self-auto cursor-pointer"
              >
                Launch Diagrams →
              </button>
            </div>

            <div className="py-3 px-2 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F4]/60 dark:hover:bg-[#162032]/60 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[10px] uppercase">
                    Economics Glossary
                  </span>
                  <span className="text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
                    Formulas & Key Terms
                  </span>
                </div>
                <h4 className="font-academic-serif text-sm sm:text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                  0455 Economics Terminology & PED/PES Formulas
                </h4>
                <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">
                  Master definition formulas, exam advice, and diagram linkage for Paper 1 and Paper 2 economics.
                </p>
              </div>
              <button
                onClick={onSelectEconsGlossary || onSelectEcons}
                className="px-4 py-2 border border-[#D6D3D1] dark:border-[#334155] bg-white dark:bg-[#162032] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 self-start md:self-auto cursor-pointer"
              >
                Open Econs Glossary →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
