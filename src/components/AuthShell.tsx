import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  mode = "sign-in",
  children,
}: {
  title: string;
  subtitle: string;
  mode?: "sign-in" | "sign-up";
  children: ReactNode;
}) {
  const isSignUp = mode === "sign-up";

  return (
    <div className="min-h-screen bg-[#f6f4ed] px-4 py-10 flex flex-col items-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8B1E1E]">
            Cambridge 0264 · Business Studies
          </p>
          <h1 className="font-academic-serif text-3xl font-bold text-[#0F2042] mt-2">
            {title}
          </h1>
          <p className="text-sm text-[#57534E] mt-2">{subtitle}</p>
        </div>

        <div
          role="note"
          className="mb-5 rounded-xl border-2 border-[#C2841B] bg-[#FFF7E6] p-4 text-[#5C3A0A]"
        >
          <p className="text-sm font-bold flex items-center gap-2">
            <span aria-hidden="true">⚠️</span>
            Your username is your 6-digit student number
          </p>
          <p className="text-sm mt-1 leading-relaxed">
            Type the 6 numbers sent to your email into the{" "}
            <strong>Username</strong> box.{" "}
            {isSignUp
              ? "Then choose your own EcBiz password."
              : "Then enter the EcBiz password you chose."}{" "}
            <strong>Never use your school email or school password.</strong>
          </p>
        </div>

        <div className="flex justify-center">{children}</div>

        <p className="text-xs text-center text-[#57534E] mt-6 leading-relaxed">
          {isSignUp
            ? "Use your own 6-digit student number. If it says the username is already taken, sign in instead or ask your teacher."
            : "Can't find your 6 numbers? Check your email inbox and spam folder, then ask your teacher to confirm your EcBiz username."}
        </p>

        <div className="mt-8 border-t border-[#d4d9cf] pt-5 text-center">
          <a
            href="/"
            aria-label="Skip signing in and go to the study app"
            className="inline-flex items-center gap-2 rounded-lg border border-[#d4d9cf] bg-[#fffefa] px-4 py-2 text-sm font-semibold text-[#57534E] hover:bg-[#f6f4ed] hover:text-[#8B1E1E]"
          >
            Skip all this and go to the app
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
