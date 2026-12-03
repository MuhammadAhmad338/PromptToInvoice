import type { Metadata } from "next";
import InvoiceGenerator from "@/components/InvoiceGenerator";

export const metadata: Metadata = {
  title: "Create invoice — PromptToInvoice",
};

export default function CreatePage() {
  return <InvoiceGenerator />;
}
