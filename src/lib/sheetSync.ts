/**
 * Google Sheets progress sync.
 *
 * The school forbids external databases, so every piece of student progress is
 * mirrored into the `Progress` tab of the Google Sheet through the Apps Script
 * Web App in `apps-script/Code.gs`.
 *
 * Design notes:
 * - One row per student, keyed by the 6-digit student number (`access_code`).
 * - Requests carry the signed session token, so a row can only be read or
 *   written by the student who owns it.
 * - The whole `ecbiz_*` localStorage surface is snapshotted as JSON into
 *   `progress_json`, so components keep reading localStorage as before and do
 *   not need to know a Sheet exists.
 * - Writes are debounced and flushed when the tab is hidden.
 */

import { APPS_SCRIPT_URL, postToScript, requestScript } from "./appsScript";
import { getSession } from "./auth";

const STORAGE_PREFIX = "ecbiz_";
const DEBOUNCE_MS = 4000;
const RELOAD_FLAG = "ecbiz_sheet_hydrated";

/** Keys that describe the session, not the student's progress. */
const SESSION_KEYS = new Set([
  "ecbiz_student_code",
  "ecbiz_session_token",
  "ecbiz_student_name",
]);

/** Result of asking the Sheet for this student's row. */
export type PullResult = "changed" | "present" | "empty" | "error" | "skip";

let installed = false;
let hydrated = false;
let dirty = false;
let restoring = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let inFlight = false;

export function getStudentCode(): string | null {
  return getSession()?.code ?? null;
}

function collectSnapshot(): Record<string, string> {
  const snapshot: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      if (SESSION_KEYS.has(key)) continue;
      const value = localStorage.getItem(key);
      if (value !== null) snapshot[key] = value;
    }
  } catch {
    /* storage unavailable */
  }
  return snapshot;
}

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function readNumber(value: string | undefined, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function writeLocal(key: string, value: string) {
  restoring = true;
  try {
    localStorage.setItem(key, value);
  } finally {
    restoring = false;
  }
}

/** Push the current localStorage snapshot to the `Progress` tab. */
export async function pushProgress(): Promise<boolean> {
  const session = getSession();
  if (!session || !APPS_SCRIPT_URL || inFlight) return false;

  const snapshot = collectSnapshot();
  const payload = {
    action: "progress",
    token: session.token,
    coins: readNumber(snapshot["ecbiz_study_coins"]),
    streak: readNumber(snapshot["ecbiz_study_streak"]),
    unlocked_themes: parseJson<string[]>(
      snapshot["ecbiz_study_themes"] ?? null,
      ["default"]
    ),
    progress_json: JSON.stringify(snapshot),
  };

  inFlight = true;
  dirty = false;
  try {
    const res = await postToScript(payload);
    if (!res.success) {
      if (res.error === "unauthorized") {
        console.warn("[EcBiz] Session expired — progress is local only for now.");
        return false;
      }
      dirty = true;
      return false;
    }
    return true;
  } finally {
    inFlight = false;
    if (dirty) scheduleSave();
  }
}

/**
 * Pull the student's row and restore it into localStorage.
 *
 * "empty" means the Sheet answered successfully and there is genuinely no row
 * yet — only then is it safe to overwrite it with local data. A failed request
 * reports "error" so a network hiccup can never wipe a saved record.
 */
export async function pullProgress(): Promise<PullResult> {
  const session = getSession();
  if (!session || !APPS_SCRIPT_URL) return "skip";

  const url = `${APPS_SCRIPT_URL}?action=progress&token=${encodeURIComponent(session.token)}`;
  const json = await requestScript<{ progress_json?: unknown } | null>(url);

  if (!json.success) return "error";
  if (!json.data) return "empty";

  // Apps Script parses JSON columns, so this may already be an object; older
  // rows may still hold the raw string.
  const raw = json.data.progress_json;
  const remote =
    typeof raw === "string"
      ? parseJson<Record<string, string> | null>(raw, null)
      : (raw as Record<string, string> | null);

  if (!remote || typeof remote !== "object") return "empty";
  if (Object.keys(remote).length === 0) return "empty";

  let changed = false;
  for (const [key, value] of Object.entries(remote)) {
    if (!key.startsWith(STORAGE_PREFIX) || SESSION_KEYS.has(key)) continue;
    if (typeof value !== "string") continue;
    if (localStorage.getItem(key) !== value) {
      writeLocal(key, value);
      changed = true;
    }
  }

  return changed ? "changed" : "present";
}

function scheduleSave() {
  if (restoring) return;
  if (!hydrated) {
    dirty = true;
    return;
  }
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void pushProgress();
  }, DEBOUNCE_MS);
}

/** Force an immediate save (used when the tab is hidden or study ends). */
export function flushProgress() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  void pushProgress();
}

function patchStorage() {
  const originalSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key: string, value: string) {
    originalSetItem.call(this, key, value);
    if (
      this === window.localStorage &&
      key.startsWith(STORAGE_PREFIX) &&
      !SESSION_KEYS.has(key)
    ) {
      scheduleSave();
    }
  };

  const originalRemoveItem = Storage.prototype.removeItem;
  Storage.prototype.removeItem = function (key: string) {
    originalRemoveItem.call(this, key);
    if (
      this === window.localStorage &&
      key.startsWith(STORAGE_PREFIX) &&
      !SESSION_KEYS.has(key)
    ) {
      scheduleSave();
    }
  };
}

/**
 * Call once at startup. Restores the signed-in student's data, then keeps it
 * in sync. Does nothing when the visitor is signed out.
 */
export function startSheetSync() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  if (!APPS_SCRIPT_URL) {
    console.info(
      "[EcBiz] VITE_APPS_SCRIPT_URL is not set — progress stays in this browser only."
    );
    hydrated = true;
    return;
  }

  patchStorage();

  window.addEventListener("pagehide", () => flushProgress());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushProgress();
  });

  void (async () => {
    const result = await pullProgress();
    hydrated = true;

    if (result === "changed" && !sessionStorage.getItem(RELOAD_FLAG)) {
      // Components read localStorage during their first render, so refresh
      // once. The session flag guarantees at most one reload per tab.
      sessionStorage.setItem(RELOAD_FLAG, "1");
      window.location.reload();
      return;
    }

    // Only seed a row that genuinely does not exist yet.
    if (result === "empty") {
      await pushProgress();
    }

    if (dirty) scheduleSave();
  })();
}
