import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { ClerkProvider } from "@clerk/react";
import App from "./App.tsx";
import SignInPage from "./pages/SignInPage.tsx";
import SignUpPage from "./pages/SignUpPage.tsx";
import StudyDashboard from "./pages/StudyDashboard.tsx";
import "./index.css";

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  | string
  | undefined;

function currentPath() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function isSignInPath(path: string) {
  return path === "/sign-in" || path.startsWith("/sign-in/");
}

function isSignUpPath(path: string) {
  return path === "/sign-up" || path.startsWith("/sign-up/");
}

function isDashboardPath(path: string) {
  return path === "/dashboard" || path.startsWith("/dashboard/");
}

function MissingClerkKey() {
  return (
    <div className="min-h-screen bg-[#f6f4ed] flex items-center justify-center px-6">
      <div className="max-w-md rounded-xl border border-[#d4d9cf] bg-[#fffefa] p-6 text-[#192e28]">
        <h1 className="font-academic-serif text-2xl font-bold text-[#0F2042]">
          Clerk setup required
        </h1>
        <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
          Add your Clerk publishable key to a local{" "}
          <code className="font-mono text-xs">.env.local</code> file:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-[#f6f4ed] p-3 text-xs font-mono">
          VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
        </pre>
        <p className="text-sm text-[#57534E] mt-3">
          Then restart the dev server.
        </p>
        <a
          href="/"
          className="inline-block mt-4 text-sm font-semibold text-[#8B1E1E] hover:underline"
        >
          ← Back to EcBiz
        </a>
      </div>
    </div>
  );
}

function Root() {
  const path = currentPath();

  // Keep the main study app completely independent of Clerk.
  if (!isSignInPath(path) && !isSignUpPath(path) && !isDashboardPath(path)) {
    return <App />;
  }

  if (!clerkPublishableKey) {
    return <MissingClerkKey />;
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      {isSignInPath(path) ? (
        <SignInPage />
      ) : isSignUpPath(path) ? (
        <SignUpPage />
      ) : (
        <StudyDashboard />
      )}
    </ClerkProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
