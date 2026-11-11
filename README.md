# EcBiz

Cambridge 0264 Business Studies revision platform (Vite + React + Tailwind, with Supabase for the study-space access codes).

## Clerk student sign-in setup

Students sign in with their **6-digit student number as the Clerk username** and a password they choose themselves.

1. Create a Clerk application and copy the **Publishable key**.
2. Add it to `.env.local` (never commit this file):

   ```bash
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_your-publishable-key
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/your-deployment-id/exec
   ```

3. In the Clerk dashboard, open **Configure → User & Authentication**:
   - Enable **Username** and make it a sign-in identifier.
   - Enable **Password** so students can choose their own EcBiz password.
   - Leave **Email address** off unless you want email-based account recovery.
   - Under username restrictions, enforce exactly 6 digits with a pattern such as `^\d{6}$`.
   - Allow sign-ups so first-time students can claim their 6-digit username and choose a password. If you pre-create every account, you can restrict sign-ups.
4. Add `http://localhost:3000` and your production domain to the allowed origins.
5. For production, create a Clerk production instance and replace the test key with `pk_live_...`.

The sign-in and sign-up pages remind students to use their 6-digit username and never their school email or school password.

Routes:

- `/` — study app (unchanged, still uses the anonymous access-code system)
- `/sign-in` — student sign-in
- `/sign-up` — student account creation / password choice
- `/dashboard` — protected student dashboard that loads and saves progress

The dashboard lives in `src/pages/StudyDashboard.tsx` and the data hook in `src/hooks/useStudentDatabase.ts`.
