import { useEffect } from "react";
import { SignUp, useAuth } from "@clerk/react";
import { AuthShell } from "../components/AuthShell";
import { studentAppearance } from "../lib/clerkAppearance";

export default function SignUpPage() {
  const { isLoaded, isSignedIn } = useAuth();

  // If a student is already signed in, send them straight to the dashboard.
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      window.location.replace("/dashboard");
    }
  }, [isLoaded, isSignedIn]);

  return (
    <AuthShell
      mode="sign-up"
      title="Create your EcBiz account"
      subtitle="Use your 6-digit student number and choose your own EcBiz password."
    >
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        forceRedirectUrl="/dashboard"
        appearance={studentAppearance}
      />
    </AuthShell>
  );
}
