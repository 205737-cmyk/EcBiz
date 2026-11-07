"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  COMPARE_NOTES,
  COMPARE_SECTION_LABELS,
  CompareNote,
} from "../lib/data/compare-notes";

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
    </article>
  );
}

interface CompareNotesViewProps {
  section: string;
  onSectionChange: (section: string) => void;
}

export function CompareNotesView({ section, onSectionChange }: CompareNotesViewProps) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");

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
      const haystack = [note.name, note.topic, ...note.purpose, ...note.advantages, ...note.disadvantages]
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
          Original exam notes for Sections 1–6. Key terms are in bold. Use them for
          explain, analyse, and evaluate questions. These are study notes, not extracts from the textbook.
        </p>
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
        {grouped.map(([topicCode, notes]) => (
          <section key={topicCode}>
            <h2 className="font-academic-serif text-xl font-bold text-[#0F2042] dark:text-white mb-3">
              Topic {topicCode}
            </h2>
            <div className="space-y-4">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          </section>
        ))}
        {grouped.length === 0 && (
          <p className="text-sm text-[#57534E] dark:text-neutral-400">
            No entries match that search in this section.
          </p>
        )}
      </div>
    </div>
  );
}
