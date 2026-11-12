"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  GraduationCap,
  Layers3,
  Lightbulb,
  ListChecks,
  Target,
  XCircle,
} from "lucide-react";
import type {
  InteractiveLesson,
  LessonSection,
  SelfAssessment,
} from "../lib/data/interactive-lessons";
import { formatCompletedDate, type LessonProgressEntry } from "../lib/lessons-progress";
import { WordDropExercise } from "./WordDropExercise";

interface InteractiveLessonCardProps {
  lesson: InteractiveLesson;
  section: LessonSection;
  progressEntry?: LessonProgressEntry;
  hints: Record<string, number>;
  onHint: (conceptId: string, totalTerms: number) => void;
  onRate: (lessonId: string, rating: SelfAssessment) => void;
  onPrevious: () => void;
  onNext: () => void;
  previousLesson?: InteractiveLesson;
  nextLesson?: InteractiveLesson;
  onOpenPractice: (sectionCode: string) => void;
  onOpenChecklist: () => void;
  positionInSection: number;
  totalInSection: number;
}

type ConceptToken =
  | { kind: "text"; value: string }
  | { kind: "term"; value: string };

const RATING_OPTIONS: Array<{
  value: SelfAssessment;
  label: string;
  description: string;
  activeClass: string;
  dotClass: string;
}> = [
  {
    value: "easy",
    label: "Easy",
    description: "I can explain it",
    activeClass:
      "border-[#a9bb8b] bg-[#edf2e7] text-[#2c4a28] dark:border-[#617b4d] dark:bg-[#1c2b18] dark:text-[#dce9c8]",
    dotClass: "bg-[#6e8b58]",
  },
  {
    value: "medium",
    label: "Medium",
    description: "Mostly clear",
    activeClass:
      "border-[#d8bd80] bg-[#faf1d7] text-[#6e5017] dark:border-[#7e693b] dark:bg-[#2c2514] dark:text-[#f0dca8]",
    dotClass: "bg-[#c49a4a]",
  },
  {
    value: "hard",
    label: "Hard",
    description: "Needs review",
    activeClass:
      "border-[#d7a596] bg-[#f7e7e1] text-[#7b3b2b] dark:border-[#7d5145] dark:bg-[#2d1c18] dark:text-[#efc6b8]",
    dotClass: "bg-[#b46a55]",
  },
];

const RATING_LABELS: Record<SelfAssessment, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const COMMAND_WORD_GUIDANCE: Record<string, string> = {
  calculate:
    "Show the formula, substitute the figures, then state the unit or percentage.",
  explain: "Make a point, then develop it with a reason or consequence.",
  identify: "Name or state the correct answer — no development is needed.",
  recommend:
    "Make a decision and justify it with evidence from the scenario, weighing up the alternative.",
  evaluate:
    "Give both sides of the argument, then reach a supported judgement.",
  analyse: "Break the issue into parts and explain how they connect.",
  discuss: "Present both sides and support each with business reasoning.",
  justify: "Support your choice with evidence and compare it with the alternative.",
};

function splitConceptTokens(text: string): ConceptToken[] {
  const tokens: ConceptToken[] = [];
  const pattern = /\[\[([^\]]+)\]\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: "text", value: text.slice(lastIndex, match.index) });
    }
    tokens.push({ kind: "term", value: match[1] });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ kind: "text", value: text.slice(lastIndex) });
  }

  return tokens;
}

function hiddenTermDots(term: string): string {
  return "\u2022".repeat(Math.min(7, Math.max(3, Math.ceil(term.length / 2))));
}

export function InteractiveLessonCard({
  lesson,
  section,
  progressEntry,
  hints,
  onHint,
  onRate,
  onPrevious,
  onNext,
  previousLesson,
  nextLesson,
  onOpenPractice,
  onOpenChecklist,
  positionInSection,
  totalInSection,
}: InteractiveLessonCardProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const parsedConcepts = useMemo(
    () =>
      lesson.concepts.map((concept) => {
        const tokens = splitConceptTokens(concept.text);
        return {
          ...concept,
          tokens,
          termCount: tokens.filter((token) => token.kind === "term").length,
        };
      }),
    [lesson],
  );

  const totalTerms = parsedConcepts.reduce((sum, concept) => sum + concept.termCount, 0);
  const revealedTerms = parsedConcepts.reduce(
    (sum, concept) => sum + Math.min(concept.termCount, hints[concept.id] ?? 0),
    0,
  );
  const isCompleted = Boolean(progressEntry?.rating);
  const isCorrect = selectedOption === lesson.practice.correctIndex;
  const practiceHeadingId = `practice-heading-${lesson.id}`;
  const questionId = `practice-question-${lesson.id}`;

  return (
    <article
      id="lesson-reader"
      className="scroll-mt-24 overflow-clip rounded-3xl border border-[var(--line,#d4d9cf)] bg-[var(--white,#fffefa)] shadow-[0_20px_60px_-42px_rgba(25,46,40,0.65)] dark:border-neutral-800 dark:bg-neutral-900"
    >
      {/* Lesson heading and metadata */}
      <header className="border-b border-[var(--line,#d4d9cf)] p-5 dark:border-neutral-800 sm:p-7">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green,#203e32)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#e4eeb2]">
            <Layers3 className="h-3 w-3" />
            Section {section.code} · Lesson {lesson.id}
          </span>

          {lesson.syllabusCodes.map((code) => (
            <span
              key={code}
              className="rounded-full border border-[var(--line,#d4d9cf)] bg-[#f7f8f1] px-2 py-1 font-mono text-[10px] font-semibold text-[#506158] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
            >
              0264 {code}
            </span>
          ))}

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line,#d4d9cf)] bg-white px-2 py-1 text-[10px] font-semibold text-[var(--muted,#4b5c54)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
            <BookOpen className="h-3 w-3" />
            {lesson.chapter}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line,#d4d9cf)] bg-white px-2 py-1 text-[10px] font-semibold text-[var(--muted,#4b5c54)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
            <Clock3 className="h-3 w-3" />
            {lesson.minutes} min
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line,#d4d9cf)] bg-white px-2 py-1 font-mono text-[10px] font-semibold text-[var(--muted,#4b5c54)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
            {positionInSection}/{totalInSection} in section
          </span>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#bfd0ab] bg-[#edf2e7] px-2 py-1 text-[10px] font-bold text-[#38532f] dark:border-[#4e6740] dark:bg-[#1b2a17] dark:text-[#d4e6bd]">
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </span>
          )}
        </div>

        <h2
          id={`lesson-title-${lesson.id}`}
          className="mt-3 font-academic-serif text-2xl font-bold leading-tight text-[var(--green,#203e32)] dark:text-white sm:text-3xl"
        >
          {lesson.title}
        </h2>

        <p className="mt-2 max-w-3xl border-l-2 border-[#b9c9a5] pl-3 text-sm leading-relaxed text-[var(--muted,#4b5c54)] dark:border-[#4e6740] dark:text-neutral-300">
          <span className="font-semibold text-[var(--ink,#192e28)] dark:text-white">
            Learning objective:{" "}
          </span>
          {lesson.objective}
        </p>
      </header>

      {/* Concept explanation + interactive practice split */}
      <div className="grid divide-y divide-[var(--line,#d4d9cf)] dark:divide-neutral-800 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:divide-x lg:divide-y-0">
        <section className="p-5 sm:p-7" aria-labelledby={`concepts-${lesson.id}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#cbd6c2] bg-[#edf2e7] text-[var(--green,#203e32)] dark:border-[#3d5137] dark:bg-[#1a2915] dark:text-[#d4e6bd]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h3
                  id={`concepts-${lesson.id}`}
                  className="font-academic-serif text-lg font-bold text-[var(--ink,#192e28)] dark:text-white"
                >
                  Concept explanation
                </h3>
                <p className="text-[11px] text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                  Use Hint to reveal hidden terms, 25% at a time.
                </p>
              </div>
            </div>

            <span className="rounded-full border border-[var(--line,#d4d9cf)] bg-[#f8f8f2] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#647167] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              {revealedTerms}/{totalTerms} terms revealed
            </span>
          </div>

          <ol className="mt-5 space-y-5">
            {parsedConcepts.map((concept, conceptIndex) => {
              const revealed = Math.min(
                concept.termCount,
                Math.max(0, hints[concept.id] ?? 0),
              );
              const remaining = concept.termCount - revealed;
              const step = Math.max(1, Math.ceil(concept.termCount * 0.25));
              let termCursor = 0;

              return (
                <li key={concept.id} className="relative flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#cbd6c2] bg-[#f4f7ec] font-mono text-[10px] font-bold text-[#4f6944] dark:border-[#3d5137] dark:bg-[#1a2915] dark:text-[#c9dcb4]">
                    {conceptIndex + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                      <h4 className="font-academic-serif text-[15px] font-bold leading-snug text-[var(--ink,#192e28)] dark:text-white">
                        {concept.lead}
                      </h4>

                      {concept.termCount > 0 && (
                        <button
                          type="button"
                          onClick={() => onHint(concept.id, concept.termCount)}
                          disabled={remaining === 0}
                          title={
                            remaining === 0
                              ? "All hidden terms in this bullet are revealed"
                              : remaining > 0
                                ? `Reveal ${Math.min(step, remaining)} more hidden term${Math.min(step, remaining) === 1 ? "" : "s"}`
                                : undefined
                          }
                          className={`inline-flex min-h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition-colors disabled:cursor-default ${
                            remaining === 0
                              ? "border-[#cbd6c2] bg-[#f4f7ec] text-[#6d7f64] dark:border-[#3d5137] dark:bg-[#1a2915] dark:text-[#9eb28f]"
                              : "border-[#203e32] bg-white text-[#203e32] hover:bg-[#edf2e7] dark:border-[#b9d3a3] dark:bg-neutral-900 dark:text-[#d4e6bd] dark:hover:bg-[#1a2915]"
                          }`}
                          aria-label={
                            remaining === 0
                              ? "All hidden terms revealed"
                              : `Hint: reveal ${Math.min(step, remaining)} of ${remaining} hidden terms`
                          }
                        >
                          {remaining === 0 ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                          <span>{remaining === 0 ? "All terms shown" : "Hint"}</span>
                          <span className="font-mono text-[9px] opacity-70">
                            {revealed}/{concept.termCount}
                          </span>
                        </button>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm leading-7 text-[#33463d] dark:text-neutral-300">
                      {concept.tokens.map((token, tokenIndex) => {
                        if (token.kind === "text") {
                          return (
                            <React.Fragment key={`${concept.id}-text-${tokenIndex}`}>
                              {token.value}
                            </React.Fragment>
                          );
                        }

                        const isRevealed = termCursor < revealed;
                        termCursor += 1;

                        if (isRevealed) {
                          return (
                            <mark
                              key={`${concept.id}-term-${tokenIndex}`}
                              className="lesson-revealed-term mx-0.5 rounded bg-[#e4eeb2] px-1 py-0.5 font-semibold text-[#213b30] [box-decoration-break:clone]"
                            >
                              {token.value}
                            </mark>
                          );
                        }

                        return (
                          <span
                            key={`${concept.id}-term-${tokenIndex}`}
                            className="mx-0.5 inline-flex select-none items-center justify-center rounded border-b-2 border-dashed border-[#96a48f] bg-[#f0f2e9] px-1.5 align-baseline font-mono text-[11px] leading-5 tracking-[0.16em] text-[#879487] dark:border-[#5e7058] dark:bg-[#1e2922] dark:text-[#8fa18c]"
                            title="Hidden term — use the Hint button to reveal it"
                          >
                            <span aria-hidden="true">{hiddenTermDots(token.value)}</span>
                            <span className="sr-only">hidden term</span>
                          </span>
                        );
                      })}
                    </p>

                    {concept.note && (
                      <p className="mt-2 flex gap-2 text-xs leading-relaxed text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a3701f] dark:text-[#e1b969]" />
                        <span>{concept.note}</span>
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 rounded-xl border border-[#d7e2c9] bg-[#f6f9ef] p-4 dark:border-[#34452e] dark:bg-[#172217]">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5c7546] dark:text-[#bdd5a5]">
              <GraduationCap className="h-3.5 w-3.5" />
              Exam tip
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#344a32] dark:text-neutral-300">
              {lesson.examTip}
            </p>
          </div>
        </section>

        <section
          className="bg-[var(--practice,#edf2e7)] p-5 dark:bg-[#15221b] sm:p-7"
          aria-labelledby={practiceHeadingId}
        >
          <div className="lg:sticky lg:top-24">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c8d5bb] bg-white text-[#31502f] dark:border-[#3e5437] dark:bg-[#1c2b20] dark:text-[#d4e6bd]">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h3
                id={practiceHeadingId}
                className="font-academic-serif text-lg font-bold text-[var(--ink,#192e28)] dark:text-white"
              >
                Practice it now
              </h3>
              <p className="text-[11px] text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                Apply the concept to a business scenario.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#d4ddc9] bg-white p-4 shadow-[0_2px_0_rgba(32,62,50,0.03)] dark:border-neutral-700 dark:bg-neutral-900">
            <span className="inline-flex rounded-md bg-[#203e32] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#e4eeb2]">
              {lesson.practice.commandWord}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-[#33463d] dark:text-neutral-300">
              {lesson.practice.scenario}
            </p>
          </div>

          <h4
            id={questionId}
            className="mt-4 font-academic-serif text-base font-bold leading-snug text-[var(--ink,#192e28)] dark:text-white"
          >
            {lesson.practice.question}
          </h4>

          <div
            className="mt-3 space-y-2"
            role="group"
            aria-labelledby={questionId}
          >
            {lesson.practice.options.map((option, optionIndex) => {
              const isSelected = selectedOption === optionIndex;
              const isThisCorrect = optionIndex === lesson.practice.correctIndex;
              const optionState = !isSelected
                ? "border-[#d4ddc9] bg-white text-[#33463d] hover:border-[#203e32] hover:bg-[#f7faf1] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-[#b9d3a3] dark:hover:bg-[#1b281f]"
                : isThisCorrect
                  ? "border-[#7e9b67] bg-[#f3f8ec] text-[#2d4a26] ring-1 ring-[#a9bb8b] dark:border-[#7e9b67] dark:bg-[#1d2b18] dark:text-[#e0eccb]"
                  : "border-[#c58f80] bg-[#fdf1ed] text-[#74392b] ring-1 ring-[#d7a596] dark:border-[#8b5a4b] dark:bg-[#2b1b17] dark:text-[#f0c8ba]";

              return (
                <button
                  key={`${lesson.id}-option-${optionIndex}`}
                  type="button"
                  onClick={() => setSelectedOption(optionIndex)}
                  aria-pressed={isSelected}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left text-sm leading-snug transition-colors ${optionState}`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                      isSelected
                        ? isThisCorrect
                          ? "border-[#7e9b67] bg-[#203e32] text-[#e4eeb2]"
                          : "border-[#c58f80] bg-[#b46a55] text-white"
                        : "border-[#cbd6c2] bg-[#f7f8f1] text-[#5c6e63] dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                    }`}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="min-w-0 flex-1 pt-0.5">{option}</span>
                  {isSelected &&
                    (isThisCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5d7d48]" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#b46a55]" />
                    ))}
                </button>
              );
            })}
          </div>

          {selectedOption === null ? (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--muted,#4b5c54)] dark:text-neutral-400">
              <ListChecks className="h-3.5 w-3.5" />
              Choose an answer to check your reasoning.
            </p>
          ) : (
            <div
              className={`mt-3 rounded-xl border p-3.5 ${
                isCorrect
                  ? "border-[#b9cdab] bg-[#f4f9ee] dark:border-[#4e6740] dark:bg-[#1a2918]"
                  : "border-[#d9bcb3] bg-[#fcf2ee] dark:border-[#7d5145] dark:bg-[#2a1b17]"
              }`}
              role="status"
              aria-live="polite"
            >
              <div
                className={`flex items-center gap-1.5 text-xs font-bold ${
                  isCorrect
                    ? "text-[#35522d] dark:text-[#cfe2b8]"
                    : "text-[#7b3b2b] dark:text-[#efc6b8]"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {isCorrect ? "Correct — well reasoned." : "Not quite — check the explanation."}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3b4d42] dark:text-neutral-300">
                {lesson.practice.explanation}
              </p>

              <details className="group mt-3 rounded-lg border border-[#cdd9c1] bg-white/70 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900/70">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-bold text-[#415a34] dark:text-[#cfe2b8] [&::-webkit-details-marker]:hidden">
                  <span>View model answer</span>
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-[#3b4d42] dark:text-neutral-300">
                  {lesson.practice.modelAnswer}
                </p>
              </details>

              <button
                type="button"
                onClick={() => setSelectedOption(null)}
                className="mt-2.5 cursor-pointer text-[10px] font-semibold text-[var(--muted,#4b5c54)] underline decoration-dotted underline-offset-2 hover:text-[var(--ink,#192e28)] dark:text-neutral-400 dark:hover:text-white"
              >
                Clear answer and try again
              </button>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#cfdcc2] bg-white/65 p-3.5 dark:border-[#3e5437] dark:bg-[#1a271e]/80">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5c7546] dark:text-[#bdd5a5]">
              <GraduationCap className="h-3.5 w-3.5" />
              Command word coach
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3b4d42] dark:text-neutral-300">
              <span className="font-bold">{lesson.practice.commandWord}:</span>{" "}
              {COMMAND_WORD_GUIDANCE[lesson.practice.commandWord.toLowerCase()] ??
                "Read the command word carefully, then structure your answer to match what it asks you to do."}
            </p>
          </div>
          </div>
        </section>
      </div>

      {/* Drag-the-word gap fill with decoy words */}
      <WordDropExercise lesson={lesson} />

      {/* Confidence self-assessment */}
      <footer className="border-t border-[var(--line,#d4d9cf)] p-5 dark:border-neutral-800 sm:p-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#cbd6c2] bg-[#edf2e7] text-[#31502f] dark:border-[#3d5137] dark:bg-[#1a2915] dark:text-[#d4e6bd]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <h3 className="font-academic-serif text-lg font-bold text-[var(--ink,#192e28)] dark:text-white">
                How confident are you?
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted,#4b5c54)] dark:text-neutral-400">
              Rate this lesson to mark it complete. You can change your rating at any time.
            </p>
            {progressEntry && (
              <p className="mt-1 text-[11px] font-semibold text-[#557247] dark:text-[#bdd5a5]">
                Completed {formatCompletedDate(progressEntry.completedAt)} · rated{" "}
                {RATING_LABELS[progressEntry.rating]}
              </p>
            )}
          </div>

          <div
            className="grid w-full grid-cols-3 gap-2 xl:max-w-[430px]"
            role="group"
            aria-label="Lesson confidence rating"
          >
            {RATING_OPTIONS.map((option) => {
              const isActive = progressEntry?.rating === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onRate(lesson.id, option.value)}
                  aria-pressed={isActive}
                  className={`group flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border px-2 py-2.5 text-center transition-colors ${
                    isActive
                      ? option.activeClass
                      : "border-[var(--line,#d4d9cf)] bg-white text-[var(--muted,#4b5c54)] hover:border-[#aab7a3] hover:bg-[#f7f8f2] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:bg-neutral-800"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-bold">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${isActive ? option.dotClass : "bg-[#b9c2b5] dark:bg-neutral-600"}`}
                    />
                    {option.label}
                    {isActive && <Check className="h-3 h-3" />}
                  </span>
                  <span className="text-[10px] leading-tight opacity-80">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </footer>

      {/* Lesson navigation and cross-links */}
      <div className="flex flex-col gap-3 border-t border-[var(--line,#d4d9cf)] bg-[#faf9f4] p-4 dark:border-neutral-800 dark:bg-[#111a16] sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!previousLesson}
            title={previousLesson ? `Previous: ${previousLesson.id} ${previousLesson.title}` : undefined}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line,#d4d9cf)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink,#192e28)] transition-colors hover:bg-[#f4f6ee] disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!nextLesson}
            title={nextLesson ? `Next: ${nextLesson.id} ${nextLesson.title}` : undefined}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line,#d4d9cf)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink,#192e28)] transition-colors hover:bg-[#f4f6ee] disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenPractice(section.code)}
            className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs"
          >
            <Target className="h-3.5 w-3.5" />
            Practice Section {section.code}
          </button>
          <button
            type="button"
            onClick={onOpenChecklist}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line,#d4d9cf)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted,#4b5c54)] transition-colors hover:bg-[#f4f6ee] hover:text-[var(--ink,#192e28)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <ListChecks className="h-3.5 w-3.5" />
            Syllabus checklist
          </button>
        </div>
      </div>
    </article>
  );
}
