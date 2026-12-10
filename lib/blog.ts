import type { ComponentType } from "react";
import * as howToWriteAnInvoice from "@/content/blog/how-to-write-an-invoice";
import * as paymentTerms from "@/content/blog/invoice-payment-terms";
import * as getPaidFaster from "@/content/blog/how-to-get-paid-faster";
import * as reminderEmails from "@/content/blog/payment-reminder-email-templates";
import * as invoiceVsReceipt from "@/content/blog/invoice-vs-receipt";
import * as euVat from "@/content/blog/eu-vat-invoice-requirements";

export type PostMeta = {
  slug: string;
  title: string;
  /** Meta description: under ~155 characters, used in search results. */
  description: string;
  /** ISO date (YYYY-MM-DD). */
  published: string;
  updated?: string;
  category: "Invoicing basics" | "Getting paid" | "Tax & compliance";
  keywords: string[];
  readingMinutes: number;
  /** Section headings, in order, for the table of contents. */
  toc: string[];
};

export type Post = PostMeta & { Content: ComponentType };

type PostModule = { meta: PostMeta; default: ComponentType };

const modules: PostModule[] = [
  howToWriteAnInvoice,
  paymentTerms,
  getPaidFaster,
  reminderEmails,
  invoiceVsReceipt,
  euVat,
];

/** All posts, newest first. */
export const POSTS: Post[] = modules
  .map((m) => ({ ...m.meta, Content: m.default }))
  .sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

/** Other posts, same category first. */
export function relatedPosts(post: PostMeta, count = 3) {
  return POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, count);
}

export function formatPostDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
