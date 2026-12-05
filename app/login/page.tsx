import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in — PromptToInvoice" };

/** Only same-site paths are allowed as the post-login destination. */
function safeNext(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <Suspense fallback={<AuthForm mode="login" next="/dashboard" />}>
        <WithParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function WithParams({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next, error, notice } = await searchParams;
  const message = typeof error === "string" ? error : typeof notice === "string" ? notice : undefined;
  return <AuthForm mode="login" next={safeNext(next)} message={message} />;
}
