// Clerk publishable keys are public by design and are embedded in the browser
// bundle. This fallback keeps sign-in working on deployments where the
// VITE_CLERK_PUBLISHABLE_KEY environment variable has not been configured.
const FALLBACK_CLERK_PUBLISHABLE_KEY =
  "pk_test_bWFnaWNhbC1ib2FyLTM2NzguY2xlcmsuYWNjb3VudHMuZGV2JA";

export const CLERK_PUBLISHABLE_KEY =
  (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  FALLBACK_CLERK_PUBLISHABLE_KEY;
