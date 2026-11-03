import React, { useState } from "react";
import {
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  BookOpen,
  HelpCircle,
  TrendingUp,
  Coins,
} from "lucide-react";
import { awardBonusStudyCoins } from "../lib/cookies";

interface RevisionNotesViewProps {
  onBackToSubjects: () => void;
  onGoToEconomics: () => void;
  onGoToPractice: () => void;
  onGoToChecklist?: () => void;
}

interface PracticeQuestion {
  question: string;
  answer: string;
}

interface TopicItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  bulletPoints?: string[];
  formulaKey?: string;
  practice: PracticeQuestion;
}

const TOPICS_DATA: TopicItem[] = [
  {
    id: "topic-1",
    number: "01",
    title: "Break-even",
    summary:
      "At break-even, total revenue equals total costs. Contribution per unit is selling price minus variable cost per unit.",
    bulletPoints: [
      "Break-even output = Fixed Costs ÷ Contribution per Unit",
      "Contribution per unit = Selling Price per Unit − Variable Cost per Unit",
      "Margin of Safety = Current Output − Break-even Output",
    ],
    formulaKey: "Fixed Costs ÷ (Price − Variable Cost) = Break-even Output",
    practice: {
      question:
        "Fixed costs are $600. Each item sells for $8 and costs $5 in variable costs. Find break-even output.",
      answer:
        "Contribution is $3 per item ($8 − $5). Break-even output is $600 ÷ $3 = 200 items.",
    },
  },
  {
    id: "topic-2",
    number: "02",
    title: "Market research",
    summary:
      "Primary research gathers new data for a specific decision. Secondary research uses data that already exists.",
    bulletPoints: [
      "Primary (Field): Surveys, questionnaires, focus groups, observations. Tailored and up-to-date, but expensive and time-consuming.",
      "Secondary (Desk): Government census, competitor reports, trade journals, websites. Fast and low-cost, but may be outdated or unspecific.",
      "Quantitative data gives numerical statistics; Qualitative data gives in-depth opinions and motivations.",
    ],
    formulaKey: "Primary = First-hand & bespoke · Secondary = Pre-existing & rapid",
    practice: {
      question:
        "A bakery surveys students about preferred snacks. What type of research is this?",
      answer:
        "Primary research, because the bakery collects new, first-hand responses specifically for its own product launch decision.",
    },
  },
  {
    id: "topic-3",
    number: "03",
    title: "Cash flow",
    summary:
      "Net cash flow is inflows minus outflows. A business can run short of cash when customers pay after expenses are due.",
    bulletPoints: [
      "Net Cash Flow = Total Cash Inflows − Total Cash Outflows",
      "Closing Cash Balance = Opening Cash Balance + Net Cash Flow",
      "Insolvency occurs when a business cannot settle short-term liabilities as they fall due, even if profitable.",
    ],
    formulaKey: "Closing Balance = Opening Balance + (Inflows − Outflows)",
    practice: {
      question:
        "A shop opens the month with $300, receives $900 and pays $1,000. Find its closing cash balance.",
      answer:
        "Net cash flow is $900 − $1,000 = −$100. Closing balance is $300 + (−$100) = $200.",
    },
  },
  {
    id: "topic-4",
    number: "04",
    title: "Economies of scale",
    summary:
      "As a business expands output in the long run, average costs per unit fall due to internal economies of scale.",
    bulletPoints: [
      "Purchasing economies: Bulk-buying discounts reduce variable unit costs.",
      "Technical economies: Larger, specialized capital equipment operates with higher efficiency.",
      "Financial economies: Banks charge lower interest rates to larger, creditworthy firms.",
      "Diseconomies of scale: Occur when excessive size leads to poor communication, coordination breakdown, and low morale.",
    ],
    formulaKey: "Total Cost ÷ Output = Average Cost per Unit (falls as scale rises)",
    practice: {
      question:
        "A factory increases weekly production from 1,000 to 5,000 units, lowering average costs from $12 to $7. Name this concept.",
      answer:
        "Economies of scale, specifically technical and purchasing economies as unit costs decline with higher production volume.",
    },
  },
  {
    id: "topic-5",
    number: "05",
    title: "Marketing mix (The 4 Ps)",
    summary:
      "The marketing mix combines Product, Price, Place, and Promotion to satisfy target customer needs profitably.",
    bulletPoints: [
      "Product: Brand identity, quality, USP (Unique Selling Point), packaging, and product life cycle.",
      "Price: Cost-plus, skimming, penetration, competitive, and psychological pricing strategies.",
      "Place: Distribution channels (producer → wholesaler → retailer → consumer, or direct e-commerce).",
      "Promotion: Advertising, sales promotions, sponsorship, personal selling, and digital social media campaigns.",
    ],
    formulaKey: "Product · Price · Place · Promotion = Integrated Customer Value",
    practice: {
      question:
        "A company launching an innovative game console sets a high initial price to recoup heavy R&D costs. What pricing strategy is this?",
      answer:
        "Price skimming, where a premium price is charged while the product is new and faces limited direct competition.",
    },
  },
  {
    id: "topic-6",
    number: "06",
    title: "Sources of finance",
    summary:
      "Businesses select internal or external finance based on cost, risk, gearing implications, and repayment timeframe.",
    bulletPoints: [
      "Internal sources: Retained profits, sale of surplus non-current assets, reduction in working capital.",
      "Short-term external: Bank overdrafts, trade credit, factoring of debts.",
      "Long-term external: Bank loans, issue of shares (Ltd / Plc), debentures, venture capital, leasing.",
    ],
    formulaKey: "Short-term assets financed by short-term funds; Fixed capital by long-term funds",
    practice: {
      question:
        "Identify two disadvantages to a Private Limited Company (Ltd) of using a long-term bank loan instead of retained profits.",
      answer:
        "1. Interest must be paid regardless of profitability. 2. Collateral security (assets pledged) is required and loan increases financial gearing.",
    },
  },
];

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  onBackToSubjects,
  onGoToEconomics,
  onGoToPractice,
  onGoToChecklist,
}) => {
  const [revealedTopics, setRevealedTopics] = useState<Record<string, boolean>>({});
  const [coinsAwarded, setCoinsAwarded] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleToggleReveal = (topicId: string) => {
    setRevealedTopics((prev) => {
      const isNowOpen = !prev[topicId];
      if (isNowOpen && !coinsAwarded[topicId]) {
        // Award +5 Study Coins for practicing
        awardBonusStudyCoins(5);
        setCoinsAwarded((c) => ({ ...c, [topicId]: true }));
        setToastMessage("+5 Study Coins earned for completing quick practice! 🪙");
        setTimeout(() => setToastMessage(null), 3000);
      }
      return { ...prev, [topicId]: isNowOpen };
    });
  };

  const scrollToTopic = (topicId: string) => {
    const el = document.getElementById(topicId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0A0D12] text-[#1C1917] dark:text-[#E5E7EB] font-sans transition-colors">
      {/* Top Notification Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-[#1B3C29] text-white px-4 py-2.5 rounded-xl shadow-xl border border-emerald-500/40 text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Site Header: Study Commons Topbar */}
      <header className="border-b border-[#E7E5E4] dark:border-neutral-800 bg-[#FAF8F5]/90 dark:bg-[#0A0D12]/90 backdrop-blur-md sticky top-0 z-30">
        <nav
          className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between"
          aria-label="Main navigation"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToSubjects}
              className="flex items-center gap-2 font-serif text-lg sm:text-xl font-bold text-[#1C1917] dark:text-white hover:opacity-80 transition cursor-pointer"
            >
              <span className="text-amber-600 dark:text-amber-400 text-xl" aria-hidden="true">
                ✦
              </span>
              <span>Study Commons</span>
            </button>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#E8E4DA] dark:bg-neutral-800 text-[#57534E] dark:text-neutral-400 hidden sm:inline">
              Cambridge 0264
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onGoToPractice}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#1C1917] dark:text-neutral-200 hover:bg-[#F0ECE1] dark:hover:bg-neutral-800 transition cursor-pointer"
            >
              80 Case Studies Studio ↗
            </button>
            <button
              onClick={onBackToSubjects}
              className="text-xs font-semibold text-[#57534E] dark:text-neutral-300 hover:text-[#1C1917] dark:hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span>All subjects</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Main Wrap Container */}
      <main id="main" className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Navigation Breadcrumb Back Link */}
        <div className="mb-4">
          <button
            onClick={onBackToSubjects}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] dark:text-neutral-400 hover:text-[#1C1917] dark:hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← All subjects</span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* AUTHENTIC SUBJECT HERO: section.subject-hero.business        */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1C3829] via-[#142E1F] to-[#0E2116] border border-[#2A543B] dark:border-[#1E3F2D] text-white p-6 sm:p-8 md:p-10 mb-8 shadow-md">
          {/* Subtle archival corner glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
            <div className="max-w-xl">
              <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#E2C48E] mb-2 flex items-center gap-2">
                <span>Business &amp; economics · CAMBRIDGE 0264</span>
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-white mb-2 leading-tight">
                Business Studies
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/90 font-light leading-relaxed">
                Work through business decisions about people, markets and finance.
              </p>
            </div>

            {/* Emblem Symbol ◈ */}
            <div className="shrink-0 flex items-center justify-center">
              <span
                className="text-6xl sm:text-7xl font-serif text-[#E2C48E] opacity-90 select-none filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                aria-hidden="true"
              >
                ◈
              </span>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* STUDY LAYOUT: SIDEBAR ON THIS PAGE + MAIN REVISION NOTES     */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Sidebar: nav.contents ("ON THIS PAGE") */}
          <nav
            className="md:col-span-4 sticky top-20 bg-white dark:bg-[#12151D] border border-[#E7E5E4] dark:border-neutral-800 rounded-2xl p-5 shadow-xs"
            aria-label="On this page"
          >
            <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#8C6B3E] dark:text-[#E2C48E] mb-3">
              ON THIS PAGE
            </p>

            <ol className="space-y-1.5 text-xs text-[#57534E] dark:text-neutral-300">
              {TOPICS_DATA.map((t, idx) => (
                <li key={t.id}>
                  <button
                    onClick={() => scrollToTopic(t.id)}
                    className="w-full text-left py-1 px-2 rounded-lg hover:bg-[#F5F2EB] dark:hover:bg-neutral-800 hover:text-[#1C1917] dark:hover:text-white transition flex items-center gap-2 cursor-pointer group"
                  >
                    <span className="font-mono text-[#8C6B3E] dark:text-[#E2C48E] text-[10px] w-4 shrink-0 font-bold">
                      {idx + 1}.
                    </span>
                    <span className="font-medium group-hover:translate-x-0.5 transition-transform">
                      {t.title}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="mt-5 pt-4 border-t border-[#E7E5E4] dark:border-neutral-800 space-y-2">
              <a
                href="https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-upper-secondary/cambridge-igcse/subjects/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3829] dark:text-emerald-400 hover:underline"
              >
                <span>Find your syllabus</span>
                <span aria-hidden="true">↗</span>
              </a>

              {onGoToChecklist && (
                <button
                  onClick={onGoToChecklist}
                  className="w-full text-left text-xs font-medium text-[#57534E] dark:text-neutral-400 hover:text-[#1C1917] dark:hover:text-white transition block pt-1 cursor-pointer"
                >
                  ✓ 0264 Interactive Checklist
                </button>
              )}
            </div>
          </nav>

          {/* Section: section.study ("Revision notes") */}
          <section className="md:col-span-8 space-y-8" aria-labelledby="revision">
            <div className="border-b border-[#E7E5E4] dark:border-neutral-800 pb-4">
              <h2
                id="revision"
                className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917] dark:text-white mb-1.5"
              >
                Revision notes
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-neutral-400 leading-relaxed">
                Try each question before revealing the answer. Check your exam-year syllabus for the full topic list.
              </p>
            </div>

            {/* Topic Articles */}
            <div className="space-y-6">
              {TOPICS_DATA.map((topic) => {
                const isOpen = !!revealedTopics[topic.id];

                return (
                  <article
                    key={topic.id}
                    id={topic.id}
                    className="bg-white dark:bg-[#12151D] border border-[#E7E5E4] dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs transition hover:border-[#D6D3D1] dark:hover:border-neutral-700 scroll-mt-24"
                  >
                    {/* Eyebrow */}
                    <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#8C6B3E] dark:text-[#E2C48E] mb-1">
                      TOPIC {topic.number}
                    </p>

                    {/* Topic Heading */}
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-white mb-2.5">
                      {topic.title}
                    </h3>

                    {/* Summary Paragraph */}
                    <p className="text-xs sm:text-sm text-[#334155] dark:text-neutral-300 leading-relaxed mb-3">
                      {topic.summary}
                    </p>

                    {/* Bullet Points */}
                    {topic.bulletPoints && topic.bulletPoints.length > 0 && (
                      <ul className="mb-4 space-y-1.5 text-xs text-[#57534E] dark:text-neutral-300">
                        {topic.bulletPoints.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#1C3829] dark:text-emerald-400 font-bold shrink-0 mt-0.5">
                              •
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Key Formula Pill */}
                    {topic.formulaKey && (
                      <div className="mb-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF8F5] dark:bg-black border border-[#E7E5E4] dark:border-neutral-800 font-mono text-[11px] text-[#1C3829] dark:text-emerald-400">
                        <span className="font-bold uppercase tracking-wider text-[#8C6B3E] dark:text-[#E2C48E]">
                          Formula / Key Rule:
                        </span>
                        <span>{topic.formulaKey}</span>
                      </div>
                    )}

                    {/* Quick Practice Box (.practice) */}
                    <div className="bg-[#F5F2EB] dark:bg-[#1A1E27] border border-[#E5DFD3] dark:border-[#2C3342] rounded-xl p-4 sm:p-5 mt-4">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <strong className="text-xs sm:text-sm font-bold text-[#1C1917] dark:text-white flex items-center gap-1.5">
                          <span>⚡</span>
                          <span>Quick practice</span>
                        </strong>
                        <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-bold">
                          +5 Coins for Practicing
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#334155] dark:text-neutral-300 leading-relaxed mb-3">
                        {topic.practice.question}
                      </p>

                      {/* Reveal Answer Toggle */}
                      <details
                        open={isOpen}
                        onToggle={(e) => {
                          const target = e.currentTarget as HTMLDetailsElement;
                          setRevealedTopics((prev) => ({
                            ...prev,
                            [topic.id]: target.open,
                          }));
                          if (target.open && !coinsAwarded[topic.id]) {
                            awardBonusStudyCoins(5);
                            setCoinsAwarded((c) => ({ ...c, [topic.id]: true }));
                            setToastMessage("+5 Study Coins earned for completing quick practice! 🪙");
                            setTimeout(() => setToastMessage(null), 3000);
                          }
                        }}
                        className="group"
                      >
                        <summary className="text-xs font-semibold text-[#1C3829] dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer select-none inline-flex items-center gap-1 py-1">
                          <span>{isOpen ? "Hide answer" : "Reveal answer"}</span>
                          <span className="group-open:rotate-180 transition-transform text-[10px]">
                            ▾
                          </span>
                        </summary>

                        <div className="mt-3 pt-3 border-t border-[#E5DFD3] dark:border-neutral-700 bg-white/70 dark:bg-black/40 rounded-lg p-3 text-xs sm:text-sm text-[#1C1917] dark:text-neutral-100 leading-relaxed">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400 text-xs mb-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Scheme Answer:</span>
                          </div>
                          <p>{topic.practice.answer}</p>
                        </div>
                      </details>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Next subject Button & Action Bar */}
            <div className="pt-6 border-t border-[#E7E5E4] dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={onGoToPractice}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white dark:bg-neutral-900 border border-[#D6D3D1] dark:border-neutral-700 text-[#0F2042] dark:text-white text-xs font-bold hover:bg-[#F5F2EB] dark:hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Open 80 Case Studies Studio</span>
                <span>↗</span>
              </button>

              <button
                onClick={onGoToEconomics}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1C3829] hover:bg-[#152D21] text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm group"
              >
                <span>Next subject · Economics</span>
                <span className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Footer: wrap.footer */}
      <footer className="border-t border-[#E7E5E4] dark:border-neutral-800 py-6 px-4 sm:px-6 mt-16 bg-[#FAF8F5] dark:bg-[#0A0D12]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C] dark:text-neutral-400">
          <span>Study Commons · Independent IGCSE revision</span>
          <a
            href="https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-upper-secondary/cambridge-igcse/subjects/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1C1917] dark:hover:text-white transition-colors inline-flex items-center gap-1"
          >
            <span>Cambridge subject directory</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </footer>
    </div>
  );
};
