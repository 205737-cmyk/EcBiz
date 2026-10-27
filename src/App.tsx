import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { SubjectSelectionStartPage } from "./components/SubjectSelectionStartPage";
import { PracticeStudio } from "./components/PracticeStudio";
import { GlossaryView } from "./components/GlossaryView";
import { DocumentArchive } from "./components/DocumentArchive";
import { EconomicsStudio } from "./components/EconomicsStudio";
import { EconomicsCoOp } from "./components/EconomicsCoOp";
import { ProgressDashboard } from "./components/ProgressDashboard";
import { FinanceExamStudio } from "./components/FinanceExamStudio";
import { GLOSSARY_TERMS } from "./lib/data/glossary";
import {
  loadBookmarkedQuestionIds,
  loadMasteredTerms,
  loadSubmissions,
  loadTheme,
  loadSelectedSubject,
  saveBookmarkedQuestionIds,
  saveMasteredTerms,
  saveSubmissions,
  saveTheme,
  saveSelectedSubject,
} from "./lib/cookies";
import { StudentSubmissionRecord } from "./lib/types";

export default function App() {
  const [selectedSubject, setSelectedSubject] = useState<"business" | "econs" | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Tab state within active subject
  // Business tabs: "practice" | "glossary" | "archive" | "progress"
  // Economics tabs: "econs-practice" | "econs-diagrams" | "econs-glossary" | "econs-branch"
  const [businessTab, setBusinessTab] = useState<"practice" | "finance-test" | "glossary" | "archive" | "progress">("practice");
  const [econsTab, setEconsTab] = useState<"econs-practice" | "econs-diagrams" | "econs-glossary" | "econs-branch">("econs-practice");

  // Persistent States via permanent cookies / localStorage
  const [submissions, setSubmissions] = useState<StudentSubmissionRecord[]>([]);
  const [masteredTerms, setMasteredTerms] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  // Load from cookies/storage on mount
  useEffect(() => {
    const savedSubject = loadSelectedSubject();
    const savedTheme = loadTheme();
    setSelectedSubject(savedSubject);
    setTheme(savedTheme);

    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    setSubmissions(loadSubmissions());
    setMasteredTerms(loadMasteredTerms());
    setBookmarkedIds(loadBookmarkedQuestionIds());
  }, []);

  const handleToggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    saveTheme(newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleSelectSubject = (subj: "business" | "econs") => {
    setSelectedSubject(subj);
    saveSelectedSubject(subj);
    if (subj === "business") setBusinessTab("practice");
    if (subj === "econs") setEconsTab("econs-practice");
  };

  const handleReturnToSubjectSelection = () => {
    setSelectedSubject(null);
    saveSelectedSubject(null);
  };

  const handleSaveSubmission = (record: StudentSubmissionRecord) => {
    const updated = [record, ...submissions];
    setSubmissions(updated);
    saveSubmissions(updated);
  };

  const handleToggleMastered = (id: string) => {
    let updated: string[];
    if (masteredTerms.includes(id)) {
      updated = masteredTerms.filter((item) => item !== id);
    } else {
      updated = [...masteredTerms, id];
    }
    setMasteredTerms(updated);
    saveMasteredTerms(updated);
  };

  const handleToggleBookmark = (id: string) => {
    let updated: string[];
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter((item) => item !== id);
    } else {
      updated = [...bookmarkedIds, id];
    }
    setBookmarkedIds(updated);
    saveBookmarkedQuestionIds(updated);
  };

  const handleClearSubmissions = () => {
    setSubmissions([]);
    saveSubmissions([]);
  };

  // If no subject selected yet, show dedicated Subject Selection Start Page
  if (!selectedSubject) {
    return (
      <div className={theme === "dark" ? "dark" : ""}>
        <SubjectSelectionStartPage
          onSelectBusiness={() => handleSelectSubject("business")}
          onSelectEcons={() => handleSelectSubject("econs")}
          onOpenBusinessGlossary={() => {
            handleSelectSubject("business");
            setBusinessTab("glossary");
          }}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col justify-between bg-[#FAF9F6] dark:bg-[#0C1322] text-[#1C1917] dark:text-[#E2E8F0] transition-colors ${theme === "dark" ? "dark" : ""}`}
    >
      <div>
        {/* Top Navigation Bar: SOLELY for the active subject */}
        <Header
          currentSubject={selectedSubject}
          activeTab={selectedSubject === "business" ? businessTab : econsTab}
          setActiveTab={(tab) => {
            if (selectedSubject === "business") {
              setBusinessTab(tab);
            } else {
              setEconsTab(tab);
            }
          }}
          onSwitchSubject={handleReturnToSubjectSelection}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          submissionCount={submissions.length}
        />

        {/* View Routing for Business Studies */}
        {selectedSubject === "business" && (
          <main>
            {businessTab === "practice" && (
              <PracticeStudio
                onSaveSubmission={handleSaveSubmission}
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={handleToggleBookmark}
                onOpenFinanceTest={() => setBusinessTab("finance-test")}
              />
            )}

            {businessTab === "finance-test" && (
              <FinanceExamStudio
                onSaveSubmission={handleSaveSubmission}
                onReturnToPractice={() => setBusinessTab("practice")}
              />
            )}

            {businessTab === "glossary" && (
              <GlossaryView
                masteredIds={masteredTerms}
                onToggleMastered={handleToggleMastered}
              />
            )}

            {businessTab === "archive" && <DocumentArchive />}

            {businessTab === "progress" && (
              <ProgressDashboard
                submissions={submissions}
                masteredTermsCount={masteredTerms.length}
                totalTermsCount={GLOSSARY_TERMS.length}
                onClearSubmissions={handleClearSubmissions}
                onSelectPractice={() => setBusinessTab("practice")}
              />
            )}
          </main>
        )}

        {/* View Routing for Economics */}
        {selectedSubject === "econs" && (
          <main>
            {(econsTab === "econs-practice" ||
              econsTab === "econs-diagrams" ||
              econsTab === "econs-glossary") && <EconomicsStudio />}

            {econsTab === "econs-branch" && <EconomicsCoOp />}
          </main>
        )}
      </div>

      {/* Quiet Scholastic Footer */}
      <footer className="border-t border-[#E7E5E4] dark:border-[#1E293B] py-8 px-6 lg:px-12 bg-white dark:bg-[#162032] mt-16 text-xs text-[#78716C] dark:text-[#94A3B8] transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-academic-serif font-bold text-[#0F2042] dark:text-[#38BDF8]">
              EcBiz Study
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {selectedSubject === "business"
                ? "Cambridge Business Studies (0264 / 0450) Studio"
                : "Cambridge Economics (0455 / 2281) Studio"}
            </span>
          </div>

          <div className="flex items-center gap-6 text-[#57534E] dark:text-[#94A3B8]">
            <button
              onClick={handleReturnToSubjectSelection}
              className="hover:text-[#0F2042] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Switch Subject
            </button>
            <a
              href="https://quizlet.com/user/Jayden_TAN53/folders/business-studies-0264"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F2042] dark:hover:text-[#38BDF8] transition-colors"
            >
              Quizlet Folders ↗
            </a>
            <button
              onClick={handleToggleTheme}
              className="hover:text-[#0F2042] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
