import { useCallback, useEffect, useState } from "react";
import { useUser } from "@clerk/react";

/**
 * Google Apps Script Web App URL.
 * In Vite, only variables prefixed with VITE_ are exposed to the browser.
 */
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL as
  | string
  | undefined;

export interface StudentRecord {
  access_code: string;
  student_id: string;
  name: string;
  coins: number;
  streak: number;
  time_spent_sec: number;
  mcq_completed: number;
  mcq_errors: unknown[];
  two_mark_scores: number[];
  four_mark_scores: number[];
  six_mark_scores: number[];
  eight_mark_scores: number[];
  twelve_mark_scores: number[];
  missed_marks_breakdown: unknown[];
  topical_log: Record<string, unknown>;
  recommended_focus: string;
  [key: string]: unknown;
}

function createInitialStudent(
  accessCode: string,
  name: string
): StudentRecord {
  return {
    access_code: accessCode,
    student_id: accessCode,
    name,
    coins: 0,
    streak: 0,
    time_spent_sec: 0,
    mcq_completed: 0,
    mcq_errors: [],
    two_mark_scores: [],
    four_mark_scores: [],
    six_mark_scores: [],
    eight_mark_scores: [],
    twelve_mark_scores: [],
    missed_marks_breakdown: [],
    topical_log: {},
    recommended_focus: "General Review",
  };
}

export function useStudentDatabase() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [studentData, setStudentData] = useState<StudentRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Prefer the Clerk username, but fall back to the primary email address so
  // students are not locked out if usernames are not enabled in Clerk.
  const username =
    user?.username || user?.primaryEmailAddress?.emailAddress || undefined;
  const fullName = user?.fullName || username || "Student";

  // 1. Fetch the student row from the Google Sheet on login
  const loadStudentData = useCallback(async () => {
    if (!username) return;

    setIsLoading(true);
    const fallback = createInitialStudent(username, fullName);

    if (!APPS_SCRIPT_URL) {
      console.warn(
        "VITE_APPS_SCRIPT_URL is not configured. Using local student data only."
      );
      setStudentData((current) => current ?? fallback);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${APPS_SCRIPT_URL}?access_code=${encodeURIComponent(username)}`
      );

      if (!res.ok) {
        throw new Error(`Google Sheet request failed (${res.status})`);
      }

      const result = await res.json();

      if (result.success && result.data) {
        setStudentData(result.data as StudentRecord);
      } else {
        // Initial state for a new student
        setStudentData(fallback);
      }
    } catch (err) {
      console.error("Error loading data from Google Sheet:", err);
      // Keep any optimistic local data, otherwise start from a clean record.
      setStudentData((current) => current ?? fallback);
    } finally {
      setIsLoading(false);
    }
  }, [username, fullName]);

  useEffect(() => {
    if (isLoaded && isSignedIn && username) {
      loadStudentData();
    }
  }, [isLoaded, isSignedIn, username, loadStudentData]);

  // 2. Save updated scores/progress to the Google Sheet
  const saveStudentProgress = useCallback(
    async (updatedFields: Partial<StudentRecord>) => {
      if (!username) return;

      const current =
        studentData ?? createInitialStudent(username, fullName);

      const fullPayload: StudentRecord = {
        ...current,
        ...updatedFields,
        access_code: username,
        student_id: username,
        name: fullName,
      };

      // Optimistic update so the UI responds immediately.
      setStudentData(fullPayload);

      if (!APPS_SCRIPT_URL) {
        console.warn(
          "VITE_APPS_SCRIPT_URL is not configured. Progress was not saved to Google Sheets."
        );
        return;
      }

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(fullPayload),
        });

        if (!res.ok) {
          throw new Error(`Google Sheet save failed (${res.status})`);
        }
      } catch (err) {
        console.error("Error saving data to Google Sheet:", err);
      }
    },
    [studentData, username, fullName]
  );

  return {
    isReady: isLoaded && isSignedIn && !!username,
    username,
    studentData,
    isLoading,
    saveStudentProgress,
    reloadStudentData: loadStudentData,
  };
}
