import React from "react";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { ArrowRight } from "lucide-react";

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked: "An account with this email already exists with another sign-in method.",
  AccessDenied: "Access was denied. Please try again with an authorized Google account.",
  Configuration: "Authentication is temporarily misconfigured. Please contact support.",
  Default: "Unable to sign in right now. Please try again.",
};

function getSafeRedirectUrl(callbackUrl?: string): string {
  if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) {
    return callbackUrl;
  }
  return "/";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectUrl(params.callbackUrl);
  const session = await auth().catch(() => null);

  if (session?.user) {
    redirect(redirectTo);
  }

  const errorMessage = params.error
    ? ERROR_MESSAGES[params.error] ?? ERROR_MESSAGES.Default
    : null;

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-card border border-neutral-100">
        <div className="text-center">
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900">
            Spectrum Agency
          </h1>
          <p className="mt-4 text-sm text-neutral-600">
            Sign in with your Google account to continue to your Spectrum workspace.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-crimson/20 bg-crimson-light px-4 py-3 text-sm text-crimson text-center"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-8 space-y-6">
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2.5 px-4 py-3 border border-transparent rounded-full shadow-sm text-sm font-bold text-white bg-crimson hover:bg-crimson-hover transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-crimson"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continue with Google
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
