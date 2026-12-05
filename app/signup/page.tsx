import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create account — PromptToInvoice" };

/** Only same-site paths are allowed as the post-login destination. */
function safeNext(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <Suspense fallback={<AuthForm mode="signup" next="/dashboard" />}>
        <WithParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function WithParams({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { next, error, notice } = await searchParams;
  const message = typeof error === "string" ? error : typeof notice === "string" ? notice : undefined;
  return <AuthForm mode="signup" next={safeNext(next)} message={message} />;
}
