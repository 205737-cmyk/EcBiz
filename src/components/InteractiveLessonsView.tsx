"use client";

import React, { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Layers3,
  ListChecks,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import {
  ALL_LESSONS,
  LESSON_SECTIONS,
  TOTAL_LESSONS,
  getLessonById,
  getSectionByCode,
  type InteractiveLesson,
  type LessonSectionCode,
  type SelfAssessment,
} from "../lib/data/interactive-lessons";
import {
  clearLessonProgress,
  countCompletedLessons,
  getNextIncompleteLesson,
  getSectionCompletion,
  loadActiveLessonId,
  loadHintReveals,
  loadLessonProgress,
  saveActiveLessonId,
  saveHintReveals,
  saveLessonProgress,
  type LessonProgressMap,
} from "../lib/lessons-progress";
import { awardBonusStudyCoins } from "../lib/cookies";
import { InteractiveLessonCard } from "./InteractiveLessonCard";

interface InteractiveLessonsViewProps {
  onOpenPractice?: (sectionCode: string) => void;
  onOpenChecklist?: () => void;
}

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TOTAL_MINUTES = ALL_LESSONS.reduce((sum, lesson) => sum + lesson.minutes, 0);

function getFirstLessonInSection(
  sectionCode: LessonSectionCode,
  progress: LessonProgressMap,
): InteractiveLesson {
  const section = getSectionByCode(sectionCode);
  if (!section) return ALL_LESSONS[0];
  return section.lessons.find((lesson) => !progress[lesson.id]?.rating) ?? section.lessons[0];
}

function resolveInitialLesson(): InteractiveLesson {
  if (typeof window !== "undefined") {
    try {
      const params = new URLSearchParams(window.location.search);
      const lessonParam = params.get("lesson");
      const lessonFromQuery = lessonParam ? getLessonById(lessonParam) : undefined;
      if (lessonFromQuery) return lessonFromQuery;

      const sectionParam = params.get("section");
      if (sectionParam && ["1", "2", "3", "4", "5", "6"].includes(sectionParam)) {
        return getFirstLessonInSection(sectionParam as LessonSectionCode, loadLessonProgress());
      }
    } catch {
      // Ignore malformed URLs and fall back to saved progress.
    }

    const savedLessonId = loadActiveLessonId();
    if (savedLessonId) {
      const savedLesson = getLessonById(savedLessonId);
      if (savedLesson) return savedLesson;
    }
  }

  return getNextIncompleteLesson(loadLessonProgress());
}

function ProgressRing({ percentage }: { percentage: number }) {
  return (
    <div
      className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24"
      role="img"
      aria-label={`${percentage}% of lessons complete`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="8"
          className="stroke-[#e5e8de] dark:stroke-neutral-700"
        />
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - percentage / 100)}
          className="stroke-[#203e32] transition-[stroke-dashoffset] duration-700 ease-out dark:stroke-[#e4eeb2]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-academic-serif text-xl font-bold leading-none tabular-nums text-[var(--green,#203e32)] dark:text-white sm:text-2xl">
          {percentage}%
        </span>
        <span className="mt-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[var(--muted,#4b5c54)] dark:text-neutral-400">
          complete
        </span>
      </div>
    </div>
  );
}

export function InteractiveLessonsView({
  onOpenPractice,
  onOpenChecklist,
}: InteractiveLessonsViewProps) {
  const [progress, setProgress] = useState<LessonProgressMap>(() => loadLessonProgress());
  const [hints, setHints] = useState<Record<string, number>>(() => loadHintReveals());
  const [activeLesson, setActiveLesson] = useState<InteractiveLesson>(resolveInitialLesson);

  // Keep the last-read lesson available when the student returns to this tab.
  useEffect(() => {
    saveActiveLessonId(activeLesson.id);
  }, [activeLesson.id]);

  const activeSection = getSectionByCode(activeLesson.sectionCode) ?? LESSON_SECTIONS[0];
  const sectionLessons = activeSection.lessons;
  const sectionProgress = getSectionCompletion(activeSection.code, progress);
  const completedCount = countCompletedLessons(progress);
  const overallPercentage = Math.round((completedCount / TOTAL_LESSONS) * 100);
  const allComplete = completedCount === TOTAL_LESSONS;

  const nextIncomplete = useMemo(() => getNextIncompleteLesson(progress), [progress]);
  const activeIndex = ALL_LESSONS.findIndex((lesson) => lesson.id === activeLesson.id);
  const previousLesson = activeIndex > 0 ? ALL_LESSONS[activeIndex - 1] : undefined;
  const nextLesson =
    activeIndex >= 0 && activeIndex < ALL_LESSONS.length - 1
      ? ALL_LESSONS[activeIndex + 1]
      : undefined;
  const positionInSection = sectionLessons.findIndex((lesson) => lesson.id === activeLesson.id) + 1;

  const confidenceCounts = useMemo(() => {
    const counts: Record<SelfAssessment, number> = { easy: 0, medium: 0, hard: 0 };
    Object.values(progress).forEach((entry) => {
      if (entry?.rating && entry.rating in counts) {
        counts[entry.rating] += 1;
      }
    });
    return counts;
  }, [progress]);

  const selectLesson = (lesson: InteractiveLesson, scrollToReader = false) => {
    setActiveLesson(lesson);
    saveActiveLessonId(lesson.id);

    // Keep the address bar shareable and make remounts resolve to this lesson.
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", "lessons");
        url.searchParams.set("lesson", lesson.id);
        url.searchParams.delete("section");
        url.searchParams.delete("open");
        window.history.replaceState(null, "", url.toString());
      } catch {
        // History updates are a convenience; selection still works without them.
      }
    }

    if (scrollToReader) {
      window.requestAnimationFrame(() => {
        document
          .getElementById("lesson-reader")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const handleSelectSection = (sectionCode: LessonSectionCode) => {
    selectLesson(getFirstLessonInSection(sectionCode, progress));
  };

  const handleHint = (conceptId: string, totalTerms: number) => {
    if (totalTerms <= 0) return;
    setHints((current) => {
      const revealed = Math.min(totalTerms, Math.max(0, current[conceptId] ?? 0));
      if (revealed >= totalTerms) return current;
      const step = Math.max(1, Math.ceil(totalTerms * 0.25));
      const next = { ...current, [conceptId]: Math.min(totalTerms, revealed + step) };
      saveHintReveals(next);
      return next;
    });
  };

  const handleRateLesson = (lessonId: string, rating: SelfAssessment) => {
    const existing = progress[lessonId];
    if (existing?.rating === rating) return;

    const next: LessonProgressMap = {
      ...progress,
      [lessonId]: {
        rating,
        completedAt: new Date().toISOString(),
      },
    };
    setProgress(next);
    saveLessonProgress(next);

    if (!existing?.rating) {
      awardBonusStudyCoins(15);
      confetti({
        particleCount: 70,
        spread: 62,
        origin: { y: 0.78 },
        colors: ["#203e32", "#e4eeb2", "#f6bb83", "#97532b"],
      });
    }
  };

  const handleResetProgress = () => {
    const confirmed = window.confirm(
      "Reset every confidence rating, completed lesson and hint reveal? This cannot be undone.",
    );
    if (!confirmed) return;
    clearLessonProgress();
    setProgress({});
    setHints({});
    selectLesson(ALL_LESSONS[0]);
  };

  return (
    <div className="min-h-screen bg-[var(--paper,#f6f4ed)] pb-16 text-[var(--ink,#192e28)] transition-colors dark:bg-[#0d1613] dark:text-white">
      {/* Deep green page header with section navigation */}
      <header className="relative overflow-hidden bg-[var(--green,#203e32)] text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#e4eeb2]/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#97532b]/15 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e4eeb2] sm:text-[11px]">
              <span className="font-academic-serif text-lg font-bold normal-case tracking-normal text-white sm:text-xl">
                EcBiz
              </span>
              <span className="h-4 w-px bg-white/25" />
              <span>Interactive Lessons</span>
            </div>

            <span className="sticker-badge hidden items-center gap-1.5 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider sm:inline-flex">
              <GraduationCap className="h-3.5 w-3.5" />
              Cambridge IGCSE · 0264
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-academic-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]">
                Build business judgement,
                <span className="block text-[#e4eeb2]">one lesson at a time.</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                Twenty-four guided lessons map the 0264 syllabus to clear explanations,
                hidden-term hints and exam-style practice — with your confidence saved as
                you go.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-white/85 sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#e4eeb2]" />
                {TOTAL_LESSONS} lessons
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5">
                <Layers3 className="h-3.5 w-3.5 text-[#e4eeb2]" />
                6 sections
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5">
                <Clock3 className="h-3.5 w-3.5 text-[#e4eeb2]" />
                ~{Math.round(TOTAL_MINUTES / 60)} hours
              </span>
            </div>
          </div>

          <nav
            aria-label="Syllabus section navigation"
            className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {LESSON_SECTIONS.map((section) => {
              const completion = getSectionCompletion(section.code, progress);
              const isActive = section.code === activeLesson.sectionCode;
              return (
                <button
                  key={section.code}
                  type="button"
                  onClick={() => handleSelectSection(section.code)}
                  aria-current={isActive ? "page" : undefined}
                  title={`${section.title} — ${completion.completed} of ${completion.total} lessons complete`}
                  className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                    isActive
                      ? "border-[#e4eeb2] bg-[#e4eeb2] text-[#213b30] shadow-sm"
                      : "border-white/15 bg-white/5 text-white/90 hover:border-white/30 hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${
                      isActive
                        ? "bg-[#213b30] text-[#e4eeb2]"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    {section.code}
                  </span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-[11px] font-bold leading-tight">
                      {section.shortTitle}
                    </span>
                    <span
                      className={`mt-0.5 block whitespace-nowrap font-mono text-[9px] ${
                        isActive ? "text-[#213b30]/70" : "text-white/55"
                      }`}
                    >
                      {completion.completed}/{completion.total} done
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Overall progress tracker */}
      <section
        aria-label="Overall lesson progress"
        className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:-mt-10 sm:px-6"
      >
        <div className="rounded-3xl border border-[var(--line,#d4d9cf)] bg-[var(--white,#fffefa)] p-4 shadow-[0_20px_60px_-35px_rgba(25,46,40,0.55)] dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-stretch">
            <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
              <ProgressRing percentage={overallPercentage} />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h2 className="font-academic-serif text-lg font-bold text-[var(--green,#203e32)] dark:text-white sm:text-xl">
                    Your course progress
                  </h2>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                    {completedCount} of {TOTAL_LESSONS} lessons
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                  {allComplete
                    ? "Every lesson is complete. Keep the momentum going with a practice paper."
                    : completedCount === 0
                      ? "Rate a lesson to start tracking your progress. Ratings and hints are saved automatically."
                      : `${TOTAL_LESSONS - completedCount} lesson${TOTAL_LESSONS - completedCount === 1 ? "" : "s"} left. Your ratings and hint reveals are saved automatically.`}
                </p>

                <div
                  role="progressbar"
                  aria-label="Overall lesson completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={overallPercentage}
                  className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[#e9ece3] dark:bg-neutral-800"
                >
                  <div
                    className="h-full rounded-full bg-[var(--green,#203e32)] transition-[width] duration-500 ease-out dark:bg-[#e4eeb2]"
                    style={{ width: `${overallPercentage}%` }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {LESSON_SECTIONS.map((section) => {
                    const completion = getSectionCompletion(section.code, progress);
                    const isActive = section.code === activeLesson.sectionCode;
                    const isComplete = completion.completed === completion.total;
                    return (
                      <button
                        key={section.code}
                        type="button"
                        onClick={() => handleSelectSection(section.code)}
                        title={`${section.title} — ${completion.completed} of ${completion.total} lessons complete`}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                          isActive
                            ? "border-[#b9c9a5] bg-[#edf2e7] text-[#31502f] dark:border-[#4e6740] dark:bg-[#1a2915] dark:text-[#d4e6bd]"
                            : "border-[var(--line,#d4d9cf)] bg-white text-[var(--muted,#4b5c54)] hover:border-[#aab7a3] hover:bg-[#f6f7f1] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isComplete
                              ? "bg-[#6e8b58]"
                              : completion.completed > 0
                                ? "bg-[#c49a4a]"
                                : "bg-[#b9c2b5] dark:bg-neutral-600"
                          }`}
                        />
                        <span>S{section.code}</span>
                        <span className="opacity-70">
                          {completion.completed}/{completion.total}
                        </span>
                      </button>
                    );
                  })}

                  {completedCount > 0 && (
                    <span className="ml-auto hidden items-center gap-2 text-[10px] text-[var(--muted,#4b5c54)] dark:text-neutral-400 sm:flex">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#6e8b58]" />
                        {confidenceCounts.easy} easy
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#c49a4a]" />
                        {confidenceCounts.medium} medium
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#b46a55]" />
                        {confidenceCounts.hard} hard
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#d6e0c8] bg-[#f4f8ec] p-4 dark:border-[#31432c] dark:bg-[#172417] xl:w-72">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#657f4f] dark:text-[#bdd5a5]">
                  {allComplete ? (
                    <Trophy className="h-3.5 w-3.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {allComplete ? "Course complete" : "Next up"}
                </div>
                {allComplete ? (
                  <p className="mt-1 text-sm font-semibold leading-snug text-[var(--ink,#192e28)] dark:text-white">
                    All {TOTAL_LESSONS} lessons rated. Time to test yourself under exam
                    conditions.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-sm font-semibold leading-snug text-[var(--ink,#192e28)] dark:text-white">
                      <span className="font-mono text-[10px] font-semibold text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                        Lesson {nextIncomplete.id}
                      </span>
                      <span className="mt-0.5 block">{nextIncomplete.title}</span>
                    </p>
                    <p className="mt-1 text-[10px] text-[var(--muted,#4b5c54)] dark:text-neutral-400">
                      {nextIncomplete.minutes} min · Section {nextIncomplete.sectionCode}
                    </p>
                  </>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    allComplete
                      ? onOpenPractice?.(activeSection.code)
                      : selectLesson(nextIncomplete, true)
                  }
                  className="btn-primary inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs"
                >
                  {allComplete ? "Open Practice Studio" : "Continue learning"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md py-1 text-[10px] font-semibold text-[#6b7c72] transition-colors hover:bg-white/60 hover:text-[#8b3e2f] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-[#efc6b8]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset lesson progress
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lesson picker + reader */}
      <main className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:mt-7">
        <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[var(--line,#d4d9cf)] bg-[var(--white,#fffefa)] p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#6b7c72] dark:text-neutral-400">
                    Section {activeSection.code} · {positionInSection} of {sectionLessons.length}
                  </p>
                  <h2 className="mt-0.5 font-academic-serif text-lg font-bold leading-tight text-[var(--green,#203e32)] dark:text-white">
                    {activeSection.title}
                  </h2>
                </div>
                <span className="shrink-0 rounded-full border border-[#cbd6c2] bg-[#edf2e7] px-2 py-1 font-mono text-[10px] font-bold text-[#35512e] dark:border-[#3d5137] dark:bg-[#1a2915] dark:text-[#cfe0b6]">
                  {sectionProgress.completed}/{sectionProgress.total}
                </span>
              </div>

              <p className="mt-2 hidden text-xs leading-relaxed text-[var(--muted,#4b5c54)] dark:text-neutral-400 lg:block">
                {activeSection.description}
              </p>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e9ece3] dark:bg-neutral-800 lg:mt-4">
                <div
                  className="h-full rounded-full bg-[var(--green,#203e32)] transition-[width] duration-500 dark:bg-[#e4eeb2]"
                  style={{ width: `${sectionProgress.percentage}%` }}
                />
              </div>

              <div className="lg:hidden">
                <label
                  htmlFor="lesson-picker"
                  className="mt-4 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#6b7c72] dark:text-neutral-400"
                >
                  Jump to a lesson
                </label>
                <select
                  id="lesson-picker"
                  value={activeLesson.id}
                  onChange={(event) => {
                    const next = getLessonById(event.target.value);
                    if (next) selectLesson(next, true);
                  }}
                  className="mt-1.5 w-full cursor-pointer rounded-lg border border-[var(--line,#d4d9cf)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink,#192e28)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  {sectionLessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.id} — {lesson.title}
                      {progress[lesson.id]?.rating ? " ✓" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 hidden space-y-1.5 lg:block">
                {sectionLessons.map((lesson) => {
                  const isActive = lesson.id === activeLesson.id;
                  const entry = progress[lesson.id];
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => selectLesson(lesson, true)}
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? "border-[var(--green,#203e32)] bg-[var(--green,#203e32)] text-white shadow-sm"
                          : "border-transparent text-[var(--ink,#192e28)] hover:border-[var(--line,#d4d9cf)] hover:bg-[#f7f8f2] dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[10px] font-bold ${
                          isActive
                            ? "border-white/20 bg-[#e4eeb2] text-[#213b30]"
                            : "border-[var(--line,#d4d9cf)] bg-white text-[#5c6e63] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                        }`}
                      >
                        {lesson.id}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start gap-1.5">
                          <span className="line-clamp-2 text-xs font-semibold leading-snug">
                            {lesson.title}
                          </span>
                          {entry?.rating && (
                            <CheckCircle2
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-[#e4eeb2]" : "text-[#6e8b58]"
                              }`}
                            />
                          )}
                        </span>
                        <span
                          className={`mt-0.5 flex items-center gap-1.5 text-[10px] ${
                            isActive ? "text-white/65" : "text-[var(--muted,#4b5c54)] dark:text-neutral-400"
                          }`}
                        >
                          <span>{lesson.minutes} min</span>
                          {entry?.rating && (
                            <span className="capitalize">· {entry.rating}</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-[var(--line,#d4d9cf)] pt-4 dark:border-neutral-800">
                {onOpenPractice && (
                  <button
                    type="button"
                    onClick={() => onOpenPractice(activeSection.code)}
                    className="btn-primary flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <Target className="h-3.5 w-3.5" />
                      Practice Section {activeSection.code}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {onOpenChecklist && (
                  <button
                    type="button"
                    onClick={onOpenChecklist}
                    className="mt-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--line,#d4d9cf)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted,#4b5c54)] transition-colors hover:bg-[#f6f7f1] hover:text-[var(--ink,#192e28)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <ListChecks className="h-3.5 w-3.5" />
                      0264 Syllabus checklist
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </aside>

          <InteractiveLessonCard
            key={activeLesson.id}
            lesson={activeLesson}
            section={activeSection}
            progressEntry={progress[activeLesson.id]}
            hints={hints}
            onHint={handleHint}
            onRate={handleRateLesson}
            onPrevious={() => previousLesson && selectLesson(previousLesson, true)}
            onNext={() => nextLesson && selectLesson(nextLesson, true)}
            previousLesson={previousLesson}
            nextLesson={nextLesson}
            onOpenPractice={onOpenPractice ?? (() => {})}
            onOpenChecklist={onOpenChecklist ?? (() => {})}
            positionInSection={positionInSection}
            totalInSection={sectionLessons.length}
          />
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-[10px] leading-relaxed text-[var(--muted,#4b5c54)] dark:text-neutral-500">
          Lesson content follows the Cambridge IGCSE Business 0264 syllabus for examination
          in 2027–2029 and the Sixth Edition textbook. Progress, confidence ratings and hint
          reveals are stored locally in this browser.
        </p>
      </main>
    </div>
  );
}
