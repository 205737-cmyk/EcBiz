"use client";

import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import {
  Blueprint,
  DynamicScenario,
  EvaluationResult,
  MarkTier,
  PaperNumber,
  QuestionRubric,
  StudentSubmissionRecord,
} from "../lib/types";
import { BLUEPRINTS, generateScenario } from "../lib/data/blueprints";
import { VERIFIED_QUESTIONS, VerifiedQuestion } from "../lib/data/verified-questions";
import { evaluateStudentEssay } from "../lib/engine/evaluator";
import { checkWebGPUSupport, initializeWebLLM, WebLLMStatus } from "../lib/engine/webllm";
import { formatTime, getGradeFromPercentage } from "../lib/utils";

interface PracticeStudioProps {
  onSaveSubmission: (record: StudentSubmissionRecord) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

export function PracticeStudio({
  onSaveSubmission,
  bookmarkedIds,
  onToggleBookmark,
}: PracticeStudioProps) {
  // Filter States
  const [selectedMarkTier, setSelectedMarkTier] = useState<MarkTier>(8);
  const [selectedPaper, setSelectedPaper] = useState<PaperNumber>(1);
  const [selectedUnit, setSelectedUnit] = useState<string>("all");
  const [mode, setMode] = useState<"blueprint" | "verified">("blueprint");

  // Current Question State
  const [currentDynamicScenario, setCurrentDynamicScenario] = useState<DynamicScenario | null>(null);
  const [currentVerifiedIndex, setCurrentVerifiedIndex] = useState<number>(0);
  const [filteredVerifiedList, setFilteredVerifiedList] = useState<VerifiedQuestion[]>([]);

  // Student Input State
  const [studentAnswer, setStudentAnswer] = useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [showRubric, setShowRubric] = useState<boolean>(false);

  // Timer State
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // WebLLM State
  const [aiEngineType, setAiEngineType] = useState<"instant" | "webllm">("instant");
  const [webllmStatus, setWebllmStatus] = useState<WebLLMStatus>({
    isSupported: false,
    isLoading: false,
    isReady: false,
    progressText: "",
    progressPercent: 0,
    error: null,
  });
  const [webllmEngine, setWebllmEngine] = useState<any>(null);

  // Recommended time calculation: 1.5 min per mark
  const recommendedMinutes = Math.round(selectedMarkTier * 1.5);

  // Initialize WebGPU detection
  useEffect(() => {
    checkWebGPUSupport().then((supported) => {
      setWebllmStatus((prev) => ({ ...prev, isSupported: supported }));
    });
  }, []);

  // Timer interval
  useEffect(() => {
    let interval: any = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Load question when filters change
  useEffect(() => {
    if (mode === "blueprint") {
      handleGenerateNewBlueprint();
    } else {
      filterVerifiedQuestions();
    }
    // Reset answer and evaluation
    setStudentAnswer("");
    setEvaluationResult(null);
    setTimerSeconds(0);
    setTimerRunning(false);
  }, [selectedMarkTier, selectedPaper, selectedUnit, mode]);

  // Filter verified questions
  const filterVerifiedQuestions = () => {
    const list = VERIFIED_QUESTIONS.filter((q) => {
      const matchMark = q.marks === selectedMarkTier;
      const matchPaper = q.paper === selectedPaper;
      const matchUnit = selectedUnit === "all" ? true : q.unit === selectedUnit;
      return matchMark && matchPaper && matchUnit;
    });
    setFilteredVerifiedList(list);
    setCurrentVerifiedIndex(0);
  };

  // Pass 1: Generate dynamic blueprint scenario
  const handleGenerateNewBlueprint = () => {
    const scenario = generateScenario(undefined, selectedMarkTier, selectedPaper);
    setCurrentDynamicScenario(scenario);
    setStudentAnswer("");
    setEvaluationResult(null);
    setTimerSeconds(0);
    setTimerRunning(false);
  };

  // Load WebLLM model
  const handleLoadWebLLM = async () => {
    const engine = await initializeWebLLM((status) => {
      setWebllmStatus(status);
    });
    if (engine) {
      setWebllmEngine(engine);
      setAiEngineType("webllm");
    }
  };

  // Pass 2: Submit and Evaluate
  const handleSubmitEvaluation = async () => {
    if (!studentAnswer.trim()) return;

    setIsEvaluating(true);
    setTimerRunning(false);

    try {
      let title = "";
      let prompt = "";
      let context = "";
      let rubric: QuestionRubric;
      let questionId = "";
      let unit = "";

      if (mode === "blueprint" && currentDynamicScenario) {
        title = currentDynamicScenario.title;
        prompt = currentDynamicScenario.questionPrompt;
        context = `${currentDynamicScenario.businessName} (${currentDynamicScenario.businessType}, ${currentDynamicScenario.industry}). ${currentDynamicScenario.scenarioContext}`;
        rubric = currentDynamicScenario.rubric;
        questionId = currentDynamicScenario.id;
        unit = currentDynamicScenario.unit;
      } else {
        const vq = filteredVerifiedList[currentVerifiedIndex] || VERIFIED_QUESTIONS[0];
        title = `${vq.syllabus} ${vq.paper_code} Q${vq.question} (${vq.marks} marks)`;
        prompt = vq.question_paraphrase;
        context = vq.case_context || "General Cambridge business scenario.";
        questionId = vq.id;
        unit = vq.unit;

        // Generate matching rubric for verified question
        const bp = BLUEPRINTS.find((b) => b.marks === vq.marks) || BLUEPRINTS[0];
        rubric = bp.rubric;
      }

      const result = await evaluateStudentEssay({
        questionTitle: title,
        questionPrompt: prompt,
        caseContext: context,
        marks: selectedMarkTier,
        rubric,
        studentAnswer,
        webllmEngine: aiEngineType === "webllm" ? webllmEngine : undefined,
      });

      setEvaluationResult(result);

      // Save submission to permanent cookies
      const record: StudentSubmissionRecord = {
        id: `sub-${Date.now()}`,
        questionId,
        questionTitle: title,
        marks: selectedMarkTier,
        paper: selectedPaper,
        syllabus: "0264",
        unit,
        studentAnswer,
        wordCount: studentAnswer.trim().split(/\s+/).length,
        timeSpentSeconds: timerSeconds,
        result,
        timestamp: new Date().toISOString(),
      };
      onSaveSubmission(record);

      // Confetti for grade A / A*
      if (result.percentage >= 70) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
    } catch (err) {
      console.error("Evaluation error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const wordCount = studentAnswer.trim() ? studentAnswer.trim().split(/\s+/).length : 0;
  const currentVerified = filteredVerifiedList[currentVerifiedIndex];
  const currentQuestionId =
    mode === "blueprint"
      ? currentDynamicScenario?.id || ""
      : currentVerified?.id || "";
  const isBookmarked = bookmarkedIds.includes(currentQuestionId);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 transition-colors">
      {/* Editorial Title & Controls Deck */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-academic-serif text-3xl font-bold text-[#0F2042] dark:text-[#F1F5F9]">
              CIE Practice Studio
            </h1>
            <p className="text-sm text-[#57534E] dark:text-[#94A3B8]">
              Cambridge 0264 / 0450 Two-Pass Generation & Essay Evaluation
            </p>
          </div>

          {/* Engine Selector */}
          <div className="flex items-center gap-2 bg-[#F5F5F4] dark:bg-[#1E293B] p-1.5 rounded-lg border border-[#E7E5E4] dark:border-[#334155] text-xs">
            <button
              onClick={() => setAiEngineType("instant")}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors whitespace-nowrap ${
                aiEngineType === "instant"
                  ? "bg-white dark:bg-[#0F172A] text-[#0F2042] dark:text-[#38BDF8] shadow-sm font-semibold"
                  : "text-[#57534E] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white"
              }`}
            >
              Instant CIE Examiner
            </button>
            <button
              onClick={() => {
                if (!webllmEngine && webllmStatus.isSupported) {
                  handleLoadWebLLM();
                } else if (webllmEngine) {
                  setAiEngineType("webllm");
                }
              }}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                aiEngineType === "webllm"
                  ? "bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] font-semibold"
                  : "text-[#57534E] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white"
              }`}
            >
              <span>Local WebLLM (Qwen 0.5B)</span>
              {webllmEngine && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              )}
            </button>
          </div>
        </div>

        {/* WebLLM Loading Progress Banner if active */}
        {webllmStatus.isLoading && (
          <div className="mb-6 p-4 bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#1E293B] rounded-lg text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8]">
                Caching Qwen 2.5 0.5B locally via WebGPU:
              </span>
              <span className="font-mono text-[#0F2042] dark:text-[#38BDF8]">
                {webllmStatus.progressPercent}%
              </span>
            </div>
            <div className="w-full bg-[#E2E8F0] dark:bg-[#1E293B] h-2 rounded-full overflow-hidden mb-1.5">
              <div
                className="bg-[#0F2042] dark:bg-[#38BDF8] h-full transition-all duration-200"
                style={{ width: `${webllmStatus.progressPercent}%` }}
              ></div>
            </div>
            <p className="text-[#64748B] dark:text-[#94A3B8] text-[11px] truncate">
              {webllmStatus.progressText}
            </p>
          </div>
        )}

        {/* Studio Filter Bar */}
        <div className="bg-white dark:bg-[#162032] p-5 rounded-xl border border-[#E7E5E4] dark:border-[#1E293B] shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Mark Tier Selection */}
          <div>
            <label className="block text-xs font-semibold text-[#44403C] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Mark Tier
            </label>
            <select
              value={selectedMarkTier}
              onChange={(e) => setSelectedMarkTier(Number(e.target.value) as MarkTier)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#D6D3D1] dark:border-[#334155] rounded-lg px-3 py-2 text-sm text-[#1C1917] dark:text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#0F2042] dark:focus:ring-[#38BDF8]"
            >
              <option value={2}>2 Marks (AO1 Definitions & Formulae)</option>
              <option value={4}>4 Marks (AO1/AO2 Outlines & Listing)</option>
              <option value={6}>6 Marks (AO1/AO2/AO3 Analysis)</option>
              <option value={8}>8 Marks (AO1-AO4 Evaluation / 4-Point)</option>
              <option value={12}>12 Marks (AO1-AO4 High-Stakes Essay)</option>
            </select>
          </div>

          {/* Paper Type */}
          <div>
            <label className="block text-xs font-semibold text-[#44403C] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Examination Paper
            </label>
            <select
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(Number(e.target.value) as PaperNumber)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#D6D3D1] dark:border-[#334155] rounded-lg px-3 py-2 text-sm text-[#1C1917] dark:text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#0F2042] dark:focus:ring-[#38BDF8]"
            >
              <option value={1}>Paper 1 (Short Answer & Data Response)</option>
              <option value={2}>Paper 2 (In-Depth Case Study / Insert)</option>
            </select>
          </div>

          {/* Topic / Unit Selection */}
          <div>
            <label className="block text-xs font-semibold text-[#44403C] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Syllabus Unit
            </label>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#D6D3D1] dark:border-[#334155] rounded-lg px-3 py-2 text-sm text-[#1C1917] dark:text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#0F2042] dark:focus:ring-[#38BDF8]"
            >
              <option value="all">All Syllabus Units</option>
              <option value="Unit 1: Understanding business activity">Unit 1: Business Activity</option>
              <option value="Unit 2: People in business">Unit 2: People in Business</option>
              <option value="Unit 3: Marketing">Unit 3: Marketing</option>
              <option value="Unit 4: Operations management">Unit 4: Operations Management</option>
              <option value="Unit 5: Financial information and decisions">Unit 5: Financial Decisions</option>
              <option value="Unit 6: External influences on business activity">Unit 6: External Influences</option>
            </select>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#44403C] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Question Source
            </label>
            <div className="grid grid-cols-2 gap-1 bg-[#FAF9F6] dark:bg-[#0F172A] p-1 border border-[#D6D3D1] dark:border-[#334155] rounded-lg">
              <button
                onClick={() => setMode("blueprint")}
                className={`text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                  mode === "blueprint"
                    ? "bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] font-semibold"
                    : "text-[#57534E] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white"
                }`}
              >
                Dynamic AI
              </button>
              <button
                onClick={() => setMode("verified")}
                className={`text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                  mode === "verified"
                    ? "bg-[#0F2042] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] font-semibold"
                    : "text-[#57534E] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white"
                }`}
              >
                Past Papers
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Examination Stage & Question Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Official CIE Question Paper Box (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-[#162032] border border-[#D6D3D1] dark:border-[#1E293B] rounded-xl p-6 sm:p-8 shadow-sm relative">
            {/* Paper Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E7E5E4] dark:border-[#1E293B] text-xs text-[#78716C] dark:text-[#94A3B8]">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">
                  {mode === "blueprint"
                    ? `CIE 0264/0${selectedPaper}`
                    : currentVerified?.paper_code || "0264/01"}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {mode === "blueprint"
                    ? "Specimen Blueprint"
                    : `${currentVerified?.year || 2027} ${currentVerified?.series || "Specimen"}`}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onToggleBookmark(currentQuestionId)}
                  className={`text-xs flex items-center gap-1 transition-colors ${
                    isBookmarked ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-[#78716C] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white"
                  }`}
                >
                  <span>{isBookmarked ? "★ Bookmarked" : "☆ Bookmark"}</span>
                </button>

                {mode === "blueprint" ? (
                  <button
                    onClick={handleGenerateNewBlueprint}
                    className="text-xs text-[#0F2042] dark:text-[#38BDF8] hover:underline font-semibold"
                  >
                    Regenerate Scenario ↺
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={currentVerifiedIndex <= 0}
                      onClick={() => setCurrentVerifiedIndex((prev) => Math.max(0, prev - 1))}
                      className="px-2 py-0.5 border border-[#D6D3D1] dark:border-[#334155] rounded text-[11px] disabled:opacity-30 text-[#1C1917] dark:text-[#E2E8F0]"
                    >
                      ←
                    </button>
                    <span className="font-mono text-[11px] text-[#78716C] dark:text-[#94A3B8]">
                      {filteredVerifiedList.length > 0 ? currentVerifiedIndex + 1 : 0} /{" "}
                      {filteredVerifiedList.length}
                    </span>
                    <button
                      disabled={currentVerifiedIndex >= filteredVerifiedList.length - 1}
                      onClick={() =>
                        setCurrentVerifiedIndex((prev) =>
                          Math.min(filteredVerifiedList.length - 1, prev + 1)
                        )
                      }
                      className="px-2 py-0.5 border border-[#D6D3D1] dark:border-[#334155] rounded text-[11px] disabled:opacity-30 text-[#1C1917] dark:text-[#E2E8F0]"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Case Study Context Box */}
            <div className="mb-6 p-4 bg-[#F8FAFC] dark:bg-[#0F172A] border-l-2 border-[#0F2042] dark:border-[#38BDF8] rounded-r-md">
              <div className="text-[11px] uppercase tracking-wider font-mono font-semibold text-[#0F2042] dark:text-[#38BDF8] mb-1">
                Examination Case Context
              </div>
              <p className="text-sm text-[#334155] dark:text-[#94A3B8] leading-relaxed">
                {mode === "blueprint"
                  ? currentDynamicScenario?.scenarioContext
                  : currentVerified?.case_context ||
                    "This question tests formal syllabus knowledge without additional case background."}
              </p>

              {/* Dynamic Metrics Badges if blueprint mode */}
              {mode === "blueprint" && currentDynamicScenario?.dataPoints && (
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(currentDynamicScenario.dataPoints).map(([key, val]) => (
                    <div key={key} className="text-xs">
                      <span className="text-[#64748B] dark:text-[#94A3B8] block text-[10px]">{key}</span>
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Question Prompt */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4">
                <p className="font-academic-serif text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F1F5F9] leading-snug">
                  {mode === "blueprint"
                    ? currentDynamicScenario?.questionPrompt
                    : currentVerified?.question_paraphrase}
                </p>
                <span className="shrink-0 font-mono text-sm font-bold text-[#0F2042] dark:text-[#38BDF8] bg-[#E2E8F0] dark:bg-[#1E293B] px-2.5 py-1 rounded">
                  [{selectedMarkTier} marks]
                </span>
              </div>
            </div>

            {/* Source Reference & Scheme Links */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E5E4] dark:border-[#1E293B] text-xs">
              <div className="text-[#78716C] dark:text-[#94A3B8]">
                <span>Recommended exam time: </span>
                <span className="font-mono font-semibold text-[#1C1917] dark:text-[#F1F5F9]">
                  ~{recommendedMinutes} minutes
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowRubric(!showRubric)}
                  className="text-xs font-semibold text-[#0F2042] dark:text-[#38BDF8] hover:underline"
                >
                  {showRubric ? "Hide Rubric Criteria ▲" : "View Mark Scheme Rubric ▼"}
                </button>

                {mode === "verified" && currentVerified?.question_pdf && (
                  <a
                    href={currentVerified.question_pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    Original Paper PDF ↗
                  </a>
                )}
              </div>
            </div>

            {/* Collapsible Rubric Matrix */}
            {showRubric && (
              <div className="mt-4 p-4 bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#E7E5E4] dark:border-[#1E293B] rounded-lg text-xs space-y-3">
                <div className="font-mono font-semibold uppercase text-[#0F2042] dark:text-[#38BDF8]">
                  Official CIE AO1–AO4 Mark Scheme Architecture
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2 bg-white dark:bg-[#162032] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                    <span className="font-semibold block text-[#0F2042] dark:text-[#38BDF8]">AO1 Knowledge</span>
                    <span className="text-[#57534E] dark:text-[#94A3B8]">Max {currentDynamicScenario?.rubric.ao1Max || (selectedMarkTier >= 8 ? 2 : 1)} marks</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-[#162032] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                    <span className="font-semibold block text-[#0F2042] dark:text-[#38BDF8]">AO2 Application</span>
                    <span className="text-[#57534E] dark:text-[#94A3B8]">Max {currentDynamicScenario?.rubric.ao2Max || (selectedMarkTier >= 8 ? 2 : 1)} marks</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-[#162032] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                    <span className="font-semibold block text-[#0F2042] dark:text-[#38BDF8]">AO3 Analysis</span>
                    <span className="text-[#57534E] dark:text-[#94A3B8]">Max {currentDynamicScenario?.rubric.ao3Max || (selectedMarkTier >= 8 ? 2 : 2)} marks</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-[#162032] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                    <span className="font-semibold block text-[#0F2042] dark:text-[#38BDF8]">AO4 Evaluation</span>
                    <span className="text-[#57534E] dark:text-[#94A3B8]">Max {currentDynamicScenario?.rubric.ao4Max || (selectedMarkTier >= 8 ? 2 : 0)} marks</span>
                  </div>
                </div>
                <p className="text-[#57534E] dark:text-[#94A3B8] text-[11px]">
                  <strong>Key Examiner Expectation:</strong>{" "}
                  {currentDynamicScenario?.rubric.sampleStrongPoint ||
                    "Demonstrate sustained analytical chains linking the action to business performance."}
                </p>
              </div>
            )}
          </div>

          {/* Student Essay Writing Area */}
          <div className="bg-white dark:bg-[#162032] border border-[#D6D3D1] dark:border-[#1E293B] rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E7E5E4] dark:border-[#1E293B] text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#44403C] dark:text-[#94A3B8]">
                Your Candidate Submission
              </span>

              {/* Live Status Indicators */}
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-[#78716C] dark:text-[#94A3B8]">
                  Words: <strong className="text-[#1C1917] dark:text-[#F1F5F9]">{wordCount}</strong>
                </span>
                <span className="text-[#78716C] dark:text-[#94A3B8]">
                  Timer:{" "}
                  <strong className="text-[#1C1917] dark:text-[#F1F5F9]">
                    {formatTime(timerSeconds)}
                  </strong>
                </span>
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className="px-2 py-0.5 border border-[#D6D3D1] dark:border-[#334155] rounded text-[11px] hover:bg-[#F5F5F4] dark:hover:bg-[#1E293B] text-[#1C1917] dark:text-[#E2E8F0]"
                >
                  {timerRunning ? "Pause" : "Start Timer"}
                </button>
              </div>
            </div>

            <textarea
              rows={selectedMarkTier >= 8 ? 12 : 7}
              value={studentAnswer}
              onChange={(e) => {
                setStudentAnswer(e.target.value);
                if (!timerRunning && e.target.value.length === 1) {
                  setTimerRunning(true);
                }
              }}
              placeholder={`Write your examination answer here for ${selectedMarkTier} marks... Ensure you address Knowledge (AO1), Application (AO2), Analysis (AO3), and Evaluation (AO4) as required by the mark tier.`}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#D6D3D1] dark:border-[#334155] rounded-lg p-4 text-sm text-[#1C1917] dark:text-[#E2E8F0] font-sans leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#0F2042] dark:focus:ring-[#38BDF8] resize-y"
            ></textarea>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-3 border-t border-[#E7E5E4] dark:border-[#1E293B]">
              <span className="text-xs text-[#78716C] dark:text-[#94A3B8]">
                Submission assessed strictly against Cambridge mark schemes.
              </span>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setStudentAnswer("")}
                  className="px-4 py-2 text-xs text-[#78716C] dark:text-[#94A3B8] hover:text-[#1C1917] dark:hover:text-white transition-colors"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={isEvaluating || !studentAnswer.trim()}
                  onClick={handleSubmitEvaluation}
                  className="flex-1 sm:flex-initial bg-[#0F2042] dark:bg-[#38BDF8] hover:bg-[#1E3A8A] dark:hover:bg-[#0284C7] text-white dark:text-[#0F172A] font-semibold text-xs py-2.5 px-6 rounded-lg transition-colors disabled:opacity-40"
                >
                  {isEvaluating ? "Evaluating Rubric..." : `Submit for ${selectedMarkTier}-Mark Evaluation`}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pass 2 Evaluation Results Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {evaluationResult ? (
            <div className="bg-white dark:bg-[#162032] border border-[#D6D3D1] dark:border-[#1E293B] rounded-xl p-6 shadow-sm animate-fade-in">
              {/* Score Header */}
              <div className="flex items-start justify-between pb-4 mb-4 border-b border-[#E7E5E4] dark:border-[#1E293B]">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-[#78716C] dark:text-[#94A3B8]">
                    Examiner Result
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-academic-serif text-4xl font-bold text-[#0F2042] dark:text-[#38BDF8] tabular-nums">
                      {evaluationResult.totalScore}
                    </span>
                    <span className="text-sm font-mono text-[#78716C] dark:text-[#94A3B8]">
                      / {evaluationResult.maxMarks} marks
                    </span>
                  </div>
                </div>

                {(() => {
                  const grade = getGradeFromPercentage(evaluationResult.percentage);
                  return (
                    <div
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold font-mono ${grade.color}`}
                    >
                      Grade {grade.grade} ({evaluationResult.percentage}%)
                    </div>
                  );
                })()}
              </div>

              {/* Examiner Summary Notes */}
              <div className="mb-5 p-3.5 bg-[#FAF9F6] dark:bg-[#0F172A] border border-[#E7E5E4] dark:border-[#1E293B] rounded-lg text-xs leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                <strong className="block text-[#0F2042] dark:text-[#38BDF8] font-semibold mb-1">
                  Examiner Commentary:
                </strong>
                {evaluationResult.examinerNotes}
              </div>

              {/* AO1–AO4 Breakdown Matrix */}
              <div className="space-y-3 mb-6">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#44403C] dark:text-[#94A3B8]">
                  Assessment Objective (AO) Breakdown
                </span>

                {/* AO1 */}
                {evaluationResult.aoBreakdown.ao1.max > 0 && (
                  <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded-lg border border-[#E7E5E4] dark:border-[#1E293B] text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8]">AO1 Knowledge</span>
                      <span className="font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">
                        {evaluationResult.aoBreakdown.ao1.score} / {evaluationResult.aoBreakdown.ao1.max}
                      </span>
                    </div>
                    <p className="text-[#57534E] dark:text-[#94A3B8] text-[11px]">
                      {evaluationResult.aoBreakdown.ao1.feedback}
                    </p>
                  </div>
                )}

                {/* AO2 */}
                {evaluationResult.aoBreakdown.ao2.max > 0 && (
                  <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded-lg border border-[#E7E5E4] dark:border-[#1E293B] text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8]">AO2 Application</span>
                      <span className="font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">
                        {evaluationResult.aoBreakdown.ao2.score} / {evaluationResult.aoBreakdown.ao2.max}
                      </span>
                    </div>
                    <p className="text-[#57534E] dark:text-[#94A3B8] text-[11px]">
                      {evaluationResult.aoBreakdown.ao2.feedback}
                    </p>
                  </div>
                )}

                {/* AO3 */}
                {evaluationResult.aoBreakdown.ao3.max > 0 && (
                  <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded-lg border border-[#E7E5E4] dark:border-[#1E293B] text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8]">AO3 Analysis</span>
                      <span className="font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">
                        {evaluationResult.aoBreakdown.ao3.score} / {evaluationResult.aoBreakdown.ao3.max}
                      </span>
                    </div>
                    <p className="text-[#57534E] dark:text-[#94A3B8] text-[11px]">
                      {evaluationResult.aoBreakdown.ao3.feedback}
                    </p>
                  </div>
                )}

                {/* AO4 */}
                {evaluationResult.aoBreakdown.ao4.max > 0 && (
                  <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded-lg border border-[#E7E5E4] dark:border-[#1E293B] text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8]">AO4 Evaluation</span>
                      <span className="font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">
                        {evaluationResult.aoBreakdown.ao4.score} / {evaluationResult.aoBreakdown.ao4.max}
                      </span>
                    </div>
                    <p className="text-[#57534E] dark:text-[#94A3B8] text-[11px]">
                      {evaluationResult.aoBreakdown.ao4.feedback}
                    </p>
                  </div>
                )}
              </div>

              {/* Strengths & Improvements */}
              <div className="grid grid-cols-1 gap-3 mb-5 text-xs">
                {evaluationResult.strengths.length > 0 && (
                  <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300 block mb-1">
                      Key Strengths Credited:
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-emerald-900 dark:text-emerald-200 text-[11px]">
                      {evaluationResult.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluationResult.improvements.length > 0 && (
                  <div className="p-3 bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <span className="font-semibold text-amber-800 dark:text-amber-300 block mb-1">
                      Targeted Improvement Points:
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-amber-900 dark:text-amber-200 text-[11px]">
                      {evaluationResult.improvements.map((imp, idx) => (
                        <li key={idx}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Model Point */}
              <div className="p-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] rounded-lg text-xs">
                <span className="font-semibold text-[#0F2042] dark:text-[#38BDF8] block mb-1">
                  Model Mark Scheme Benchmark:
                </span>
                <p className="text-[#475569] dark:text-[#94A3B8] text-[11px] italic">
                  "{evaluationResult.modelAnswerSnippet}"
                </p>
              </div>
            </div>
          ) : (
            /* Standby Guide Deck */
            <div className="bg-white dark:bg-[#162032] border border-[#D6D3D1] dark:border-[#1E293B] rounded-xl p-6 text-xs text-[#57534E] dark:text-[#94A3B8] shadow-sm space-y-5">
              <h3 className="font-academic-serif text-base font-bold text-[#0F2042] dark:text-[#F1F5F9]">
                CIE Marking Framework Guidance
              </h3>
              <p className="leading-relaxed">
                Cambridge examination papers grade answers across 4 distinct Assessment Objectives (AOs). Knowing which AO applies to your mark tier is essential:
              </p>

              <div className="space-y-3 pt-2">
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                  <strong className="text-[#0F2042] dark:text-[#38BDF8] block mb-0.5">2 Marks:</strong>
                  <span>Accurate textbook definition or formula calculation with units.</span>
                </div>
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                  <strong className="text-[#0F2042] dark:text-[#38BDF8] block mb-0.5">4 Marks:</strong>
                  <span>Two distinct points (AO1), each linked to the named business case (AO2).</span>
                </div>
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                  <strong className="text-[#0F2042] dark:text-[#38BDF8] block mb-0.5">6 Marks:</strong>
                  <span>Balanced pros & cons with multi-step causal reasoning (AO1 + AO2 + AO3).</span>
                </div>
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#0F172A] rounded border border-[#E7E5E4] dark:border-[#1E293B]">
                  <strong className="text-[#0F2042] dark:text-[#38BDF8] block mb-0.5">8 & 12 Marks:</strong>
                  <span>Full evaluation (AO4). Weigh trade-offs and reach a justified decision.</span>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-[#78716C] dark:text-[#64748B] border-t border-[#E7E5E4] dark:border-[#1E293B]">
                Permanent cookies store your submissions locally. All data remains private on your device with $0 server cost.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
