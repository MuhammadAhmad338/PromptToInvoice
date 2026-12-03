import type { Metadata } from "next";
import { Suspense } from "react";
import InvoiceGenerator from "@/components/InvoiceGenerator";

export const metadata: Metadata = {
  title: "Create invoice — PromptToInvoice",
};

export default function CreatePage({ searchParams }: PageProps<"/create">) {
  return (
    <Suspense fallback={<InvoiceGenerator />}>
      <WithSavedInvoice searchParams={searchParams} />
    </Suspense>
  );
}

async function WithSavedInvoice({ searchParams }: { searchParams: PageProps<"/create">["searchParams"] }) {
  const { invoice } = await searchParams;
  return <InvoiceGenerator invoiceId={typeof invoice === "string" ? invoice : undefined} />;
}
