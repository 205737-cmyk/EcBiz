"use client";

import React, { useEffect, useState } from "react";
import { ONE_PAGE_SHEETS } from "../lib/data/one-page-sheets";

interface OnePageSheetsProps {
  initialSectionCode?: string;
  onBack: () => void;
}

export function OnePageSheets({ initialSectionCode = "1", onBack }: OnePageSheetsProps) {
  const [activeCode, setActiveCode] = useState(initialSectionCode);
  const [printScope, setPrintScope] = useState<"one" | "all">("one");

  useEffect(() => {
    setActiveCode(initialSectionCode);
  }, [initialSectionCode]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.printSheets = printScope;
    document.body.classList.add("printing-one-page-sheets");
    return () => {
      delete root.dataset.printSheets;
      document.body.classList.remove("printing-one-page-sheets");
    };
  }, [printScope]);

  const printSheets = (scope: "one" | "all") => {
    setPrintScope(scope);
    document.documentElement.dataset.printSheets = scope;
    window.setTimeout(() => window.print(), 40);
  };

  return (
    <div className="one-page-sheet-root max-w-[240mm] mx-auto px-4 py-8">
      <style>{`
        .sheet-page {
          width: 210mm;
          height: 297mm;
          box-sizing: border-box;
          overflow: hidden;
          color: #1C1917;
          background: #fff;
        }
        @media screen {
          .sheet-page { display: none; }
          .sheet-page.is-active { display: flex; }
        }
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body { background: white !important; margin: 0 !important; }
          body.printing-one-page-sheets header,
          body.printing-one-page-sheets footer,
          body.printing-one-page-sheets nav { display: none !important; }
          body.printing-one-page-sheets .min-h-screen { min-height: 0 !important; background: white !important; }
          .one-page-sheet-root { max-width: none !important; margin: 0 !important; padding: 0 !important; }
          .sheet-chrome { display: none !important; }
          .sheet-stage { padding: 0 !important; overflow: visible !important; }
          .sheet-page {
            display: flex !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            break-after: page;
            page-break-after: always;
          }
          html[data-print-sheets="one"] .sheet-page:not(.is-active) { display: none !important; }
          .sheet-page:last-child { break-after: auto; page-break-after: auto; }
        }
      `}</style>

      <div className="sheet-chrome mb-5 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F2042] dark:text-[#38BDF8] mb-1">
              Cambridge 0264 / 0450 · one page each
            </div>
            <h1 className="font-academic-serif text-2xl sm:text-3xl font-bold text-[#0F2042] dark:text-white">
              Section summary sheets
            </h1>
            <p className="text-sm text-[#57534E] dark:text-neutral-400 mt-1 max-w-xl">
              Six A4 sheets. Each one holds a whole section. Print the page you are on, or all six.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#57534E] dark:text-neutral-300"
            >
              Back to sections
            </button>
            <button
              type="button"
              onClick={() => printSheets("one")}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0F172A]"
            >
              Print this page
            </button>
            <button
              type="button"
              onClick={() => printSheets("all")}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#0F2042] dark:border-[#38BDF8] text-[#0F2042] dark:text-[#38BDF8] bg-white dark:bg-neutral-900"
            >
              Print all 6
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ONE_PAGE_SHEETS.map((sheet) => {
            const on = sheet.code === activeCode;
            return (
              <button
                key={sheet.code}
                type="button"
                onClick={() => setActiveCode(sheet.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  on
                    ? "bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0F172A]"
                    : "bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-700 text-[#57534E] dark:text-neutral-300"
                }`}
              >
                Section {sheet.code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="sheet-stage overflow-x-auto pb-8">
        {ONE_PAGE_SHEETS.map((sheet) => (
          <article
            key={sheet.code}
            className={`sheet-page mx-auto shadow-md border border-[#E7E5E4] flex-col ${
              sheet.code === activeCode ? "is-active" : ""
            }`}
          >
            <header className="px-[9mm] pt-[7mm] pb-[2.5mm] border-b-[2.5px] border-[#0F2042] flex items-end justify-between gap-4">
              <div>
                <div className="text-[9px] font-mono font-bold tracking-[0.14em] uppercase text-[#8B1E1E]">
                  Cambridge IGCSE Business 0264 / 0450
                </div>
                <h2 className="font-academic-serif text-[18px] leading-tight font-bold text-[#0F2042] mt-0.5">
                  {sheet.code}. {sheet.title}
                </h2>
                <p className="text-[9.5px] text-[#57534E] leading-snug mt-0.5">{sheet.strap}</p>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[22px] font-academic-serif font-bold leading-none text-[#0F2042]">
                  {sheet.code}/6
                </div>
                <div className="text-[8px] font-mono uppercase tracking-wider text-[#78716C] mt-0.5">
                  One-page sheet
                </div>
              </div>
            </header>

            <div className="flex-1 min-h-0 px-[8mm] py-[3mm] columns-2 gap-[5.5mm]">
              {sheet.blocks.map((block) => (
                <section key={block.code} className="mb-[2.6mm]">
                  <h3 className="text-[10.5px] font-bold text-[#0F2042] border-b border-[#E7E5E4] pb-px mb-px leading-tight">
                    <span className="font-mono text-[9px] text-[#8B1E1E] mr-1">{block.code}</span>
                    {block.title}
                  </h3>
                  <ul>
                    {block.lines.map((line) => (
                      <li
                        key={line}
                        className="text-[8.15px] leading-[1.26] pl-[7px] relative mb-[1px]"
                      >
                        <span className="absolute left-0 top-[0.42em] w-[3px] h-[3px] rounded-full bg-[#0F2042]" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <footer className="px-[9mm] py-[2.2mm] border-t border-[#E7E5E4] flex justify-between text-[8px] font-mono text-[#78716C]">
              <span>EcBiz · Section {sheet.code} summary · one A4 page</span>
              <span>Define · Explain · Calculate · Recommend</span>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
