"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { GLOSSARY_TERMS } from "../lib/data/glossary";
import { DailyQuizQuestion } from "../lib/types";

interface DailyQuickQuizProps {
  onOpenFullGlossary?: () => void;
}

// Deterministic initial question set for consistent SSR and client hydration
function getInitialDailyQuestions(): DailyQuizQuestion[] {
  const indices = [0, 4, 8];
  return indices.map((idx, pos) => {
    const targetTerm = GLOSSARY_TERMS[idx % GLOSSARY_TERMS.length];
    const d1 = GLOSSARY_TERMS[(idx + 2) % GLOSSARY_TERMS.length].definition;
    const d2 = GLOSSARY_TERMS[(idx + 5) % GLOSSARY_TERMS.length].definition;
    const d3 = GLOSSARY_TERMS[(idx + 7) % GLOSSARY_TERMS.length].definition;
    const distractors = [d1, d2, d3];
    const allOptions = [...distractors];
    allOptions.splice(pos % 4, 0, targetTerm.definition);

    return {
      id: targetTerm.id,
      term: targetTerm.term,
      correctDefinition: targetTerm.definition,
      options: allOptions,
      unit: targetTerm.unit,
      examAdvice: targetTerm.examAdvice,
    };
  });
}

export function DailyQuickQuiz({ onOpenFullGlossary }: DailyQuickQuizProps) {
  const [questions, setQuestions] = useState<DailyQuizQuestion[]>(getInitialDailyQuestions);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [quizHistory, setQuizHistory] = useState<{ term: string; isCorrect: boolean }[]>([]);

  // Generate 3 randomized questions from GLOSSARY_TERMS on button click
  const generateQuiz = () => {
    const shuffled = [...GLOSSARY_TERMS].sort(() => 0.5 - Math.random());
    const picked = shuffled.slice(0, 3);

    const generatedQuestions: DailyQuizQuestion[] = picked.map((targetTerm) => {
      // Pick 3 distractor definitions from remaining terms
      const otherTerms = GLOSSARY_TERMS.filter((t) => t.id !== targetTerm.id);
      const shuffledOthers = [...otherTerms].sort(() => 0.5 - Math.random());
      const distractors = shuffledOthers.slice(0, 3).map((t) => t.definition);

      const allOptions = [targetTerm.definition, ...distractors].sort(
        () => 0.5 - Math.random()
      );

      return {
        id: targetTerm.id,
        term: targetTerm.term,
        correctDefinition: targetTerm.definition,
        options: allOptions,
        unit: targetTerm.unit,
        examAdvice: targetTerm.examAdvice,
      };
    });

    setQuestions(generatedQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setScore(0);
    setQuizCompleted(false);
    setQuizHistory([]);
  };

  const handleSelectOption = (option: string) => {
    if (hasAnswered) return;
    setSelectedOption(option);
    setHasAnswered(true);

    const currentQ = questions[currentIndex];
    const isCorrect = option === currentQ.correctDefinition;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setQuizHistory((prev) => [...prev, { term: currentQ.term, isCorrect }]);
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setQuizCompleted(true);
      if (score + (selectedOption === questions[currentIndex]?.correctDefinition ? 0 : 0) >= 2) {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.6 },
        });
      }
    }
  };

  if (questions.length === 0) {
    return null;
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="bg-white dark:bg-[#162032] border border-[#E7E5E4] dark:border-[#1E293B] rounded-2xl p-6 sm:p-7 shadow-sm transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#E7E5E4] dark:border-[#1E293B]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#8B1E1E] dark:bg-[#EF4444]"></span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8B1E1E] dark:text-[#F87171]">
            Daily Active Recall
          </span>
          <span className="text-xs text-[#78716C] dark:text-[#94A3B8]">·</span>
          <span className="text-xs text-[#57534E] dark:text-[#94A3B8]">
            3-Question Business Definitions Quiz
          </span>
        </div>

        {!quizCompleted && (
          <div className="flex items-center gap-2 text-xs font-mono text-[#78716C] dark:text-[#94A3B8]">
            <span>Question {currentIndex + 1} of 3</span>
            <span aria-hidden="true">·</span>
            <span>Score: <strong className="text-[#0F2042] dark:text-[#60A5FA]">{score}</strong></span>
          </div>
        )}
      </div>

      {!quizCompleted ? (
        <div>
          {/* Question Prompt */}
          <div className="mb-5">
            <span className="text-[11px] font-mono text-[#78716C] dark:text-[#94A3B8] block mb-1">
              {currentQ.unit}
            </span>
            <h3 className="font-academic-serif text-2xl font-bold text-[#0F2042] dark:text-[#F1F5F9]">
              Which is the correct Cambridge 0264 definition for:
            </h3>
            <div className="mt-2 inline-block px-3 py-1 bg-[#F5F5F4] dark:bg-[#1E293B] rounded-md border border-[#E7E5E4] dark:border-[#334155] font-academic-serif text-xl font-bold text-[#0F2042] dark:text-[#38BDF8]">
              "{currentQ.term}"
            </div>
          </div>

          {/* Options List */}
          <div className="space-y-3 mb-6">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQ.correctDefinition;

              let buttonStyle =
                "bg-[#FAF9F6] dark:bg-[#0F172A] border-[#D6D3D1] dark:border-[#334155] hover:border-[#0F2042] dark:hover:border-[#38BDF8] text-[#1C1917] dark:text-[#E2E8F0]";

              if (hasAnswered) {
                if (isCorrect) {
                  buttonStyle =
                    "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-medium";
                } else if (isSelected && !isCorrect) {
                  buttonStyle =
                    "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200 line-through";
                } else {
                  buttonStyle =
                    "opacity-50 bg-[#FAF9F6] dark:bg-[#0F172A] border-[#E7E5E4] dark:border-[#1E293B] text-[#78716C] dark:text-[#64748B]";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(option)}
                  className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm leading-relaxed transition-all flex items-start gap-3 ${buttonStyle}`}
                >
                  <span className="font-mono text-xs font-semibold shrink-0 mt-0.5 opacity-70">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback & Examiner Advice on Answer */}
          {hasAnswered && (
            <div className="p-4 bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#1E293B] rounded-xl text-xs space-y-2 mb-5 animate-fade-in">
              <div className="flex items-center gap-2">
                {selectedOption === currentQ.correctDefinition ? (
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ✓ Correct Definition Credited!
                  </span>
                ) : (
                  <span className="font-bold text-rose-700 dark:text-rose-400">
                    ✗ Incorrect. Focus on formal terminology.
                  </span>
                )}
              </div>
              <p className="text-[#475569] dark:text-[#94A3B8] text-[11px] leading-relaxed">
                <strong>CIE Examiner Guidance: </strong>
                {currentQ.examAdvice}
              </p>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#78716C] dark:text-[#94A3B8]">
              {hasAnswered ? "Click below to proceed" : "Select one definition above"}
            </span>

            {hasAnswered && (
              <button
                onClick={handleNextQuestion}
                className="bg-[#0F2042] dark:bg-[#38BDF8] hover:bg-[#1E3A8A] dark:hover:bg-[#0284C7] text-white dark:text-[#0F172A] font-semibold text-xs py-2.5 px-6 rounded-lg transition-colors"
              >
                {currentIndex < questions.length - 1 ? "Next Question →" : "See Final Score →"}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Results Screen */
        <div className="text-center py-6">
          <span className="text-xs font-mono uppercase text-[#78716C] dark:text-[#94A3B8]">
            Daily Quiz Result
          </span>
          <h3 className="font-academic-serif text-3xl font-bold text-[#0F2042] dark:text-[#F1F5F9] my-2">
            You Scored {score} / 3
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#94A3B8] max-w-md mx-auto mb-6">
            {score === 3
              ? "Flawless active recall! Full syllabus precision demonstrated across all three business terms."
              : score === 2
              ? "Solid performance! 2 out of 3 definitions accurately identified. Review the remaining term in the glossary."
              : "Active recall takes regular practice. Keep reinforcing 2-mark definitions to secure easy marks in Paper 1."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={generateQuiz}
              className="bg-[#0F2042] dark:bg-[#38BDF8] hover:bg-[#1E3A8A] dark:hover:bg-[#0284C7] text-white dark:text-[#0F172A] font-semibold text-xs py-2.5 px-5 rounded-lg transition-colors"
            >
              Take Another 3 Questions ↺
            </button>
            {onOpenFullGlossary && (
              <button
                onClick={onOpenFullGlossary}
                className="bg-[#F5F5F4] dark:bg-[#1E293B] hover:bg-[#E7E5E4] dark:hover:bg-[#334155] text-[#1C1917] dark:text-[#F1F5F9] font-semibold text-xs py-2.5 px-5 rounded-lg transition-colors"
              >
                Open Full 0264 Glossary
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
