import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "payment-reminder-email-templates",
  title: "How to Write a Payment Reminder Email (5 Free Templates)",
  description:
    "Polite but effective payment reminder emails for every stage, from a friendly heads-up before the due date to a final notice. Copy and customize.",
  published: "2026-12-10",
  category: "Getting paid",
  keywords: [
    "payment reminder email",
    "overdue invoice email",
    "invoice reminder template",
    "polite payment reminder",
    "late payment email",
  ],
  readingMinutes: 6,
  toc: [
    "When to send payment reminders",
    "What every reminder should include",
    "5 payment reminder email templates",
    "Tips for reminders that get results",
  ],
};

function Template({ title, subject, body }: { title: string; subject: string; body: string }) {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-brand">{title}</div>
        <div className="mt-0.5 text-sm text-slate-700">
          <span className="text-slate-400">Subject:</span> {subject}
        </div>
      </div>
      <pre className="whitespace-pre-wrap px-4 py-4 font-sans text-[15px] leading-7 text-slate-700">{body}</pre>
    </div>
  );
}

export default function Content() {
  return (
    <>
      <Lead>
        Chasing payments feels awkward, but a well-written reminder is simply good business. Most late invoices
        are forgotten, not refused. Here’s when to send reminders, what to say, and five templates you can copy
        for every stage.
      </Lead>

      <H2>When to send payment reminders</H2>
      <p>A simple, consistent schedule works best:</p>
      <ol>
        <li>
          <strong>3–5 days before the due date:</strong> a friendly heads-up.
        </li>
        <li>
          <strong>On the due date:</strong> a short note that payment is due today.
        </li>
        <li>
          <strong>About 7 days overdue:</strong> a polite but direct reminder.
        </li>
        <li>
          <strong>About 14–21 days overdue:</strong> a firm reminder that mentions any agreed late fees.
        </li>
        <li>
          <strong>About 30 days overdue:</strong> a final notice with clear next steps.
        </li>
      </ol>

      <H2>What every reminder should include</H2>
      <ul>
        <li>The invoice number, amount and original due date</li>
        <li>The invoice itself, attached again (don’t make them search for it)</li>
        <li>How to pay: bank details or a payment link</li>
        <li>A clear, specific request (“Could you confirm when payment will be made?”)</li>
      </ul>

      <H2>5 payment reminder email templates</H2>
      <p>Replace the bracketed parts with your details.</p>
      <Template
        title="1 · Before the due date"
        subject="Friendly reminder: invoice [#] due [date]"
        body={`Hi [Name],

Hope you're well! Just a quick heads-up that invoice [#] for [amount] is due on [date]. I've attached it here for convenience.

You can pay by [payment method / link]. Let me know if you need anything from me.

Thanks,
[Your name]`}
      />
      <Template
        title="2 · On the due date"
        subject="Invoice [#] is due today"
        body={`Hi [Name],

A quick note that invoice [#] for [amount] is due today. The invoice is attached, and you can pay via [payment method / link].

If it's already on its way, thank you, and please ignore this email.

Best,
[Your name]`}
      />
      <Template
        title="3 · One week overdue"
        subject="Overdue: invoice [#] ([amount])"
        body={`Hi [Name],

I wanted to follow up on invoice [#] for [amount], which was due on [date]. I haven't received payment yet, so I've attached the invoice again.

Could you let me know when I can expect payment? If there's an issue with the invoice, I'm happy to sort it out.

Thanks,
[Your name]`}
      />
      <Template
        title="4 · Two to three weeks overdue"
        subject="Second reminder: invoice [#] is now [X] days overdue"
        body={`Hi [Name],

Invoice [#] for [amount] is now [X] days past its due date of [date]. As outlined in our agreement, a late fee of [fee] applies to overdue balances.

Please arrange payment by [new date] via [payment method / link], or reply to let me know the payment status.

Kind regards,
[Your name]`}
      />
      <Template
        title="5 · Final notice"
        subject="Final notice: invoice [#] overdue"
        body={`Hi [Name],

Despite previous reminders, invoice [#] for [amount], due on [date], remains unpaid. Please arrange payment in full by [date].

If I don't receive payment or hear from you by then, I'll need to pause any ongoing work and take further steps to recover the balance.

I'd much prefer to resolve this together, so please get in touch if there's anything we should discuss.

Regards,
[Your name]`}
      />

      <TryIt>
        Reminders work best when the invoice itself is clear. prompt2invoice drafts a professional, itemized
        invoice from one sentence, and the dashboard shows what’s outstanding and overdue.
      </TryIt>

      <H2>Tips for reminders that get results</H2>
      <ul>
        <li>
          <strong>Stay polite, even when firm.</strong> You want to get paid <em>and</em> keep the client.
        </li>
        <li>
          <strong>Keep it short.</strong> One request, the key details, and the invoice attached.
        </li>
        <li>
          <strong>Reply in the same thread</strong> so the full history is in one place.
        </li>
        <li>
          <strong>Pick up the phone</strong> if emails go unanswered; a quick call often resolves things fast.
        </li>
        <li>
          <strong>Prevent the next one.</strong> Deposits, shorter terms and clearer invoices reduce late
          payments in the first place. See{" "}
          <Link href="/blog/how-to-get-paid-faster">11 ways to get paid faster</Link>.
        </li>
      </ul>
      <Callout tone="warn">
        Only mention late fees that you agreed with the client in advance. If an unpaid invoice may need formal
        recovery, check your local rules or get professional advice first.
      </Callout>
    </>
  );
}
