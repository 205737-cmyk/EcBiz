import { useEffect } from "react";
import { SignIn, useAuth } from "@clerk/react";
import { AuthShell } from "../components/AuthShell";
import { studentAppearance } from "../lib/clerkAppearance";

export default function SignInPage() {
  const { isLoaded, isSignedIn } = useAuth();

  // If a student is already signed in, send them straight to the dashboard.
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      window.location.replace("/dashboard");
    }
  }, [isLoaded, isSignedIn]);

  return (
    <AuthShell
      title="EcBiz Student Sign In"
      subtitle="Sign in with your 6-digit student number and your EcBiz password."
    >
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/dashboard"
        appearance={studentAppearance}
      />
    </AuthShell>
  );
}
