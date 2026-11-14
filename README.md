# EcBiz — Cambridge IGCSE Business Studies (0264 / 0450) Practice & Revision Platform

> **Made by Jayden Tan.** Built because I watched classmates studying Business Studies
> scrape together scraps of practice — a few past-paper questions here, a teacher's
> worksheet there, a half-remembered definition from a textbook — and still walk into
> Paper 1 unsure whether they could actually recall the exact Cambridge mark-scheme
> wording. There was never *enough* structured, repeatable practice. EcBiz is my
> attempt to fix that: a free, browser-based revision platform that gives every
> student the same thing a well-resourced candidate gets — thousands of exam-style
> questions, instant feedback, and a teacher-visible progress trail.

---

## Table of contents

1. [Why I built this](#why-i-built-this)
2. [What the platform does](#what-the-platform-does)
3. [The hurdles I hit, and how I overcame them](#the-hurdles-i-hit-and-how-i-overcame-them)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Running locally](#running-locally)
7. [Google Sheet backend (brief)](#google-sheet-backend-brief)
8. [Data model — MCQ bank](#data-model--mcq-bank)
9. [Contributing / extending](#contributing--extending)
10. [License & credits](#license--credits)

---

## Why I built this

I'm a student doing Cambridge IGCSE Business Studies (0264 / 0450). The syllabus is
huge — 6 units, 25+ chapters, hundreds of definitions, formulas, and case-study skills
— and the exam rewards **exact** wording. A vague answer loses the mark. But most
revision resources I could find were either passive (read a textbook, watch a video)
or one-shot (a single worksheet you do once and throw away).

EcBiz actually started life as a **Social and Emotional Learning (SEL) wellbeing
activity** — a small "build something that helps your classmates" project. What began
as a handful of flashcards for a few friends grew, week by week, into a full
revision platform once I realised how many students were quietly struggling for
practice material. The moment a classmate told me "I finally feel ready for Paper 1"
was the moment I decided to take it seriously and ship it properly.

I wanted something a student could open every day, get a fresh set of questions, get
immediate "is this the Cambridge wording?" feedback, and have a teacher see how
they're doing without anyone having to email spreadsheets around. That became EcBiz.

The emotional part, honestly: it was exhausting. I built most of it late at night
after homework, debugging on a laptop that crashed more than once, learning React
and TypeScript as I went. There were weeks I wanted to abandon it. What kept me
going was a friend who said "if you finish this, I'll actually use it" — and then
did. Seeing someone's score go from 40% to 85% because they drilled definitions on
EcBiz is the reason this exists.

---

## What the platform does

- **MCQ drill bank — 6,000 questions** split across 6 units and ~25 sub-topics
  (e.g. `1.1 Business activity`, `2.3 Methods of communication`). Each question has
  4 options, the correct Cambridge answer, and an explanation of why the distractors
  are wrong.
- **Cascading filters** — choose a Section (1–6), then a Sub-topic, or just a
  Section, or "All". Plus a "Wrong Only" toggle that replays the questions you
  previously missed until you master them.
- **Daily & Weekly Timed Challenge** — a globally synchronised 60-second question
  (same question for every student that day/week) with bonus Study Coins.
- **Boss Battle Arena** — gamified attack mode where consecutive correct answers
  raise your damage multiplier.
- **One-page revision sheets**, glossary, AO (assessment objective) highlights,
  finance exam drills, and case-study practice.
- **Study Coins & Study Space** — earn coins for correct answers, spend them in a
  themed study space.
- **Teacher-visible progress** — everything is mirrored to a Google Sheet so a
  teacher can see per-student counts, wrong questions, and scores without any
  manual export.

---

## The hurdles I hit, and how I overcame them

### 0. "No database allowed" — the constraint that shaped everything

The school's IT policy forbids external databases. That single rule determined the
whole architecture: there is no Postgres, no Firebase, no Mongo. All progress lives
in the browser's `localStorage`, and the only "backend" is a Google Sheet accessed
through a Google Apps Script Web App. Every key is prefixed `ecbiz_` so the sync
layer can snapshot the entire surface into one JSON column (`progress_json`) without
knowing what any individual key means.

That constraint was frustrating at first — no real queries, no joins, no server-side
logic — but it turned out to be a gift. It forced me to keep all state client-side
and simple, which is exactly what makes the app fast and offline-capable. The Sheet
is just a mirror, not a dependency.

### 1. "The data is in the wrong shape" (the biggest one)

The first version of the bank was 129 hand-written questions in a custom `MCQItem`
shape (`chapter`, `questionNumber`, `correctAnswer`, `questionType`). The new
Cambridge-style bank arrived as 6 JSON files of 1,000 questions each, with a
completely different schema: `question_id`, `unit`, `sub_topic`, `question_text`,
`options: {A,B,C,D}`, `correct_option`, `explanation`. Every component in the app
read the old fields.

**How I overcame it:** I wrote a Node conversion script (`convert.js` / `split.js`)
that maps the new JSON onto the existing `MCQItem` interface while *also* adding
new fields (`section`, `unit`, `options`, `correctOption`, `explanation`). That kept
the UI working while exposing the richer data. I deliberately kept `correctAnswer`
as the option *text* (not just the letter) so the existing distractor generator —
which compares answer strings — kept working without a rewrite.

### 2. "One 6,000-item file is too big"

After conversion, `mcq-bank.ts` became ~6 MB and choked the editor and the build's
type-checker memory.

**How I overcame it:** I split it into `mcq-bank-section1.ts` … `section6.ts`
(1,000 questions each) and made `mcq-bank.ts` a thin aggregator that spreads them
into one `MCQ_BANK` array. Imports across the app didn't change at all, so nothing
else had to move.

### 3. "Filters assumed the old chapter format"

The drill screen filtered chapters with `/^\d+\s/` (e.g. `"1 Business activity"`).
New sub-topics look like `"1.1 Business activity"`, so every filter returned empty
and the dropdown was blank.

**How I overcame it:** I replaced the single chapter filter with two cascading
dropdowns — Section then Sub-topic — and changed the pool filter to match on
`section` and `chapter`. The "All Sections / All Sub-topics" options keep the old
"just give me everything" behaviour.

### 4. "Tracking what students get wrong across sessions"

There was no concept of "questions I've missed". A student who got Q42 wrong had
no way to come back to it.

**How I overcame it:** I added a `wrongIds` set persisted to `localStorage` under
`ecbiz_mcq_wrong`, updated on every answer (removed again once the student gets
it right, so the list shrinks as they improve), plus a "Wrong Only" toggle that
restricts the pool to those IDs. Because it lives under the `ecbiz_` prefix, the
existing Google Sheet sync snapshots it automatically.

### 5. "The Sheet only knew about `mcq_completed`, not the errors"

The student roster row had an `mcq_errors` column but the app never populated it,
and `mcq_completed` was never incremented anywhere.

**How I overcame it:** I increment `ecbiz_mcq_completed` on every answered
question and send `mcq_errors: parseJson(ecbiz_mcq_wrong)` in the student-row
payload inside `sheetSync.ts`. Now a teacher can see both the count and the exact
list of question IDs a student is struggling with.

### 6. "TypeScript strictness fought me at every step"

Renaming fields, changing filter logic, and adding new state broke type-checks in
`DailyQuickQuiz`, `DailyWeeklyChallenge`, and `BossBattleArena`.

**How I overcame it:** I ran `tsc --noEmit` after every change and fixed errors
one at a time instead of batching. The discipline of "green type-check before
moving on" saved me from shipping broken filters.

### 7. "Build size exploded"

Bundling 6,000 questions pushed the main chunk past 11 MB.

**How I overcame it:** For now I accepted it (Vite warns but builds). The next
step is dynamic `import()` per section so a student who only wants Section 3 never
downloads the other five. That's on the roadmap.

---

## Tech stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **Backend:** Google Apps Script Web App over a Google Sheet (no external DB —
  the school forbids them)
- **State:** `localStorage` (all keys prefixed `ecbiz_`), snapshotted to the Sheet
- **Other:** canvas-confetti, lucide-react, @google/genai (AI study-space features)

---

## Project structure

```
src/
  components/          # React UI (DailyQuickQuiz, BossBattleArena, ...)
  lib/
    data/
      mcq-bank.ts      # aggregator
      mcq-bank-section1.ts … section6.ts
    cookies.ts         # localStorage helpers
    sheetSync.ts       # Google Sheet sync
  main.tsx
apps-script/Code.gs    # Apps Script backend
```

---

## Running locally

```bash
npm install
npm run dev          # vite on :3000
npm run lint         # tsc --noEmit
npm run build        # production build
```

Copy `.env.example` to `.env.local` and set `VITE_APPS_SCRIPT_URL` if you want
Sheet sync; otherwise the app runs fully offline in the browser.

---

## Google Sheet backend (brief)

1. Create a Google Sheet; install `apps-script/Code.gs` via Extensions → Apps Script.
2. Deploy as a Web App (execute as you, anyone can access).
3. Put the deployed URL in `VITE_APPS_SCRIPT_URL`.
4. The script auto-creates the `Progress` and `Students` tabs with the right
   headers on first use.

Progress is debounced and flushed when the tab is hidden; a student row is seeded
automatically on first sign-in.

---

## Data model — MCQ bank

Each question conforms to:

```ts
interface MCQItem {
  id: string;            // e.g. "P1_U1_MCQ_001"
  section: string;       // "1".."6"
  unit: string;          // "Unit 1: Understanding Business Activity"
  chapter: string;       // sub-topic, e.g. "1.1 Business activity"
  questionNumber: string;
  question: string;
  options: Record<string, string>; // { A, B, C, D }
  correctOption: string;  // "B"
  correctAnswer: string;  // the option text
  questionType: string;   // "MCQ"
  explanation?: any;      // correct_reason + distractor_reasons
}
```

To add a new section, drop a `mcq-bank-sectionN.ts` file and spread it in
`mcq-bank.ts`.

---

## Contributing / extending

- Keep all localStorage keys prefixed `ecbiz_` so they sync to the Sheet.
- Run `tsc --noEmit` before committing.
- New question sources should be converted with the scripts in `scripts/`-style
  Node helpers rather than hand-edited, to avoid typos in 1,000-row files.

---

## License & credits

Built by **Jayden Tan** for Cambridge IGCSE Business Studies students who, like me,
just wanted enough practice to walk into the exam confident. If this helps you,
drill a section a day — and pass.

Cambridge syllabus content is referenced for educational purposes; this is a
student-built revision aid, not an official Cambridge resource.
