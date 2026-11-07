"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  COMPARE_NOTES,
  COMPARE_SECTION_LABELS,
  CompareNote,
} from "../lib/data/compare-notes";
import { REVISION_SUMMARIES } from "../lib/data/revision-summaries";

const SECTIONS = ["1", "2", "3", "4", "5", "6"] as const;

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong
            key={index}
            className="font-semibold text-[#0F2042] dark:text-white"
          >
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function PointList({
  items,
  tone,
}: {
  items: string[];
  tone: "purpose" | "advantage" | "disadvantage";
}) {
  const dot =
    tone === "advantage"
      ? "bg-emerald-600"
      : tone === "disadvantage"
        ? "bg-rose-600"
        : "bg-sky-700";
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-sm leading-relaxed text-[#44403C] dark:text-neutral-300">
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
          <span>
            <RichText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function NoteCard({ note }: { note: CompareNote }) {
  return (
    <article className="rounded-2xl border border-[#E7E5E4] dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-xs overflow-hidden">
      <header className="px-4 py-3 border-b border-[#E7E5E4] dark:border-neutral-800 flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0F2042] text-white dark:bg-white dark:text-black">
          {note.topic}
        </span>
        <h3 className="font-academic-serif text-lg font-bold text-[#0F2042] dark:text-white">
          {note.name}
        </h3>
      </header>
      <div className="grid lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E7E5E4] dark:divide-neutral-800">
        <section className="p-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 mb-3">
            Purpose
          </h4>
          <PointList items={note.purpose} tone="purpose" />
        </section>
        <section className="p-4 bg-emerald-50/40 dark:bg-emerald-950/15">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-3">
            Advantages
          </h4>
          <PointList items={note.advantages} tone="advantage" />
        </section>
        <section className="p-4 bg-rose-50/40 dark:bg-rose-950/15">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-3">
            Disadvantages
          </h4>
          <PointList items={note.disadvantages} tone="disadvantage" />
        </section>
      </div>
      {note.uses && note.uses.length > 0 && (
        <details className="border-t border-[#E7E5E4] dark:border-neutral-800 bg-[#F8F7F4] dark:bg-neutral-900">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#0F2042] dark:text-white">
            How to recommend and justify
          </summary>
          <div className="px-4 pb-4">
            <PointList items={note.uses} tone="purpose" />
          </div>
        </details>
      )}
    </article>
  );
}

type Recall = "easy" | "medium" | "hard";

const RECALL_KEY = "ecbiz_recall_ratings";

const RECALL_COLUMNS: { id: Recall; label: string; hint: string; head: string; cell: string }[] = [
  {
    id: "easy",
    label: "Easy",
    hint: "I can recall this",
    head: "bg-emerald-700 text-white",
    cell: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    id: "medium",
    label: "Medium",
    hint: "I remember some of it",
    head: "bg-amber-600 text-white",
    cell: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    id: "hard",
    label: "Hard",
    hint: "I need to revise this",
    head: "bg-rose-700 text-white",
    cell: "bg-rose-50 dark:bg-rose-950/30",
  },
];

function loadRatings(): Record<string, Recall> {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(RECALL_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function shuffleNotes(notes: CompareNote[]): CompareNote[] {
  const copy = [...notes];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function RecallFlashcards({ section }: { section: CompareNote["section"] }) {
  const notes = useMemo(
    () => COMPARE_NOTES.filter((note) => note.section === section),
    [section],
  );
  const [order, setOrder] = useState<string[]>(() => shuffleNotes(notes).map((note) => note.id));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Recall>>(() => loadRatings());

  useEffect(() => {
    setOrder(shuffleNotes(notes).map((note) => note.id));
    setIndex(0);
    setFlipped(false);
  }, [notes]);

  const note = notes.find((item) => item.id === order[index]) ?? notes[0];

  const rate = (level: Recall) => {
    if (!note) return;
    const next = { ...ratings, [note.id]: level };
    setRatings(next);
    localStorage.setItem(RECALL_KEY, JSON.stringify(next));
    setFlipped(false);
    setIndex((current) => (current + 1) % Math.max(order.length, 1));
  };

  const openWord = (id: string) => {
    const position = order.indexOf(id);
    if (position >= 0) setIndex(position);
    setFlipped(true);
  };

  return (
    <div>
      {note && (
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-neutral-500 mb-3">
            <span>
              Card {index + 1} of {order.length}
            </span>
            <span>Topic {note.topic}</span>
          </div>
          <button
            type="button"
            onClick={() => setFlipped((open) => !open)}
            className="w-full text-left rounded-3xl border border-[#E7E5E4] dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm min-h-[280px] p-6 sm:p-8 cursor-pointer"
          >
            {!flipped ? (
              <div className="min-h-[220px] flex flex-col items-center justify-center text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B1E1E] dark:text-[#F87171]">
                  Recall this term
                </p>
                <h2 className="font-academic-serif text-3xl sm:text-4xl font-bold text-[#0F2042] dark:text-white mt-3">
                  {note.name}
                </h2>
                <p className="mt-4 text-sm text-[#78716C] dark:text-neutral-500">
                  Try to remember the purpose, advantages, and disadvantages. Tap the card to check.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="font-academic-serif text-2xl font-bold text-[#0F2042] dark:text-white">
                  {note.name}
                </h2>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 mb-2">
                    Purpose
                  </h3>
                  <PointList items={note.purpose} tone="purpose" />
                </div>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-2">
                    Advantages
                  </h3>
                  <PointList items={note.advantages} tone="advantage" />
                </div>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-2">
                    Disadvantages
                  </h3>
                  <PointList items={note.disadvantages} tone="disadvantage" />
                </div>
              </div>
            )}
          </button>
          <p className="mt-4 text-sm font-medium text-[#0F2042] dark:text-neutral-200">
            {flipped ? `How well do you remember ${note.name}?` : "Turn the card over, then rate how well you remembered it."}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RECALL_COLUMNS.map((column) => (
              <button
                key={column.id}
                type="button"
                onClick={() => rate(column.id)}
                disabled={!flipped}
                className={`px-2 py-3 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-default ${column.head}`}
              >
                {column.label}
                <span className="block text-[10px] font-normal opacity-90">{column.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {RECALL_COLUMNS.map((column) => (
                <th key={column.id} className={`px-3 py-2 text-left font-semibold ${column.head}`}>
                  {column.label}
                  <span className="block text-[10px] font-normal opacity-90">
                    {notes.filter((item) => ratings[item.id] === column.id).length} words
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="align-top">
              {RECALL_COLUMNS.map((column) => {
                const words = notes.filter((item) => ratings[item.id] === column.id);
                return (
                  <td key={column.id} className={`px-3 py-3 border border-[#E7E5E4] dark:border-neutral-800 ${column.cell}`}>
                    {words.length === 0 ? (
                      <p className="text-xs text-[#78716C] dark:text-neutral-500">None yet</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {words.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => openWord(item.id)}
                              className="text-left text-[#0F2042] dark:text-white hover:underline cursor-pointer"
                            >
                              {item.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface CompareNotesViewProps {
  section: string;
  onSectionChange: (section: string) => void;
}

export function CompareNotesView({ section, onSectionChange }: CompareNotesViewProps) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const [mode, setMode] = useState<"notes" | "cards">("notes");

  const activeSection = (SECTIONS as readonly string[]).includes(section) ? section : "1";

  useEffect(() => {
    setTopic("all");
  }, [activeSection]);

  const sectionNotes = useMemo(
    () => COMPARE_NOTES.filter((note) => note.section === activeSection),
    [activeSection],
  );

  const topics = useMemo(
    () => Array.from(new Set(sectionNotes.map((note) => note.topic))),
    [sectionNotes],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sectionNotes.filter((note) => {
      if (topic !== "all" && note.topic !== topic) return false;
      if (!q) return true;
      const haystack = [note.name, note.topic, ...note.purpose, ...note.advantages, ...note.disadvantages, ...(note.uses ?? [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sectionNotes, topic, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CompareNote[]>();
    for (const note of visible) {
      const list = map.get(note.topic) ?? [];
      list.push(note);
      map.set(note.topic, list);
    }
    return Array.from(map.entries());
  }, [visible]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8B1E1E] dark:text-[#F87171] mb-1">
          Cambridge 0264 revision
        </p>
        <h1 className="font-academic-serif text-3xl font-bold text-[#0F2042] dark:text-white">
          Advantages, disadvantages, and purpose
        </h1>
        <p className="mt-2 text-sm text-[#57534E] dark:text-neutral-400 max-w-3xl">
          Notes follow the Cambridge 0264 syllabus for 2027–2029. Key terms are in bold.
          Flashcards show one term at a time. Rate it Easy, Medium, or Hard, and the table keeps the words you need to revise.
        </p>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setMode("notes")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === "notes"
              ? "bg-[#0F2042] text-white dark:bg-white dark:text-black"
              : "bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-700"
          }`}
        >
          Notes
        </button>
        <button
          type="button"
          onClick={() => setMode("cards")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === "cards"
              ? "bg-[#0F2042] text-white dark:bg-white dark:text-black"
              : "bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-700"
          }`}
        >
          Flashcards
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {SECTIONS.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => {
              onSectionChange(code);
              setTopic("all");
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeSection === code
                ? "bg-[#0F2042] text-white dark:bg-white dark:text-black"
                : "bg-white dark:bg-neutral-900 border border-[#E7E5E4] dark:border-neutral-700 text-[#44403C] dark:text-neutral-200 hover:bg-[#F5F5F4] dark:hover:bg-neutral-800"
            }`}
          >
            Section {code}
          </button>
        ))}
      </div>

      <p className="text-sm font-medium text-[#0F2042] dark:text-neutral-200 mb-4">
        Section {activeSection}: {COMPARE_SECTION_LABELS[activeSection as CompareNote["section"]]}
      </p>

      {mode === "cards" && (
        <RecallFlashcards section={activeSection as CompareNote["section"]} />
      )}

      {mode === "notes" && (
      <>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a method, source of finance, or key term"
          className="flex-1 px-3 py-2 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-[#1C1917] dark:text-white"
        />
        <select
          value={topics.includes(topic) ? topic : "all"}
          onChange={(event) => setTopic(event.target.value)}
          className="px-3 py-2 rounded-lg border border-[#D6D3D1] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-[#1C1917] dark:text-white"
        >
          <option value="all">All topics in this section</option>
          {topics.map((code) => (
            <option key={code} value={code}>
              Topic {code}
            </option>
          ))}
        </select>
      </div>

      <p className="text-xs text-[#78716C] dark:text-neutral-500 mb-4">
        {visible.length} {visible.length === 1 ? "entry" : "entries"}
      </p>

      <div className="space-y-8">
        {grouped.map(([topicCode, notes]) => {
          const summary = REVISION_SUMMARIES.find(
            (item) => item.section === activeSection && item.topic === topicCode,
          );
          return (
          <section key={topicCode}>
            <h2 className="font-academic-serif text-xl font-bold text-[#0F2042] dark:text-white mb-3">
              Topic {topicCode}
              {summary ? `: ${summary.title}` : ""}
            </h2>
            {summary && (
              <details className="mb-4 rounded-2xl border border-[#E7E5E4] dark:border-neutral-800 bg-white dark:bg-neutral-950">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#0F2042] dark:text-white">
                  Revision summary
                </summary>
                <ul className="px-4 pb-4 space-y-2">
                  {summary.points.map((point) => (
                    <li key={point} className="flex gap-2 text-sm leading-relaxed text-[#44403C] dark:text-neutral-300">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2042] dark:bg-white" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <div className="space-y-4">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          </section>
          );
        })}
        {grouped.length === 0 && (
          <p className="text-sm text-[#57534E] dark:text-neutral-400">
            No entries match that search in this section.
          </p>
        )}
      </div>
      </>
      )}
    </div>
  );
}
