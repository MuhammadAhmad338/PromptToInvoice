/**
 * The prompt2invoice mark: an invoice page with an AI sparkle.
 * Vector so it stays crisp at every size; the same drawing is in public/brand/logo.svg.
 */
export const LOGO_VIEWBOX = "548 410 916 1110";

export function LogoMark({
  className = "h-8 w-auto",
  animated = false,
}: {
  className?: string;
  /** Gently twinkles the sparkle (respects reduced-motion). */
  animated?: boolean;
}) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label="prompt2invoice logo">
      <path
        fill="#4f46e5"
        d="M671 555H1007V750A120 120 0 0 0 1127 870H1321V1397A108 108 0 0 1 1213 1505H671A108 108 0 0 1 563 1397V663A108 108 0 0 1 671 555Z"
      />
      <path fill="#4f46e5" d="M1067 567L1309 809H1128A61 61 0 0 1 1067 748Z" />
      <rect x="704" y="1027" width="477" height="69" rx="34.5" fill="#fff" />
      <rect x="704" y="1220" width="477" height="69" rx="34.5" fill="#fff" />
      <path
        className={animated ? "logo-sparkle" : undefined}
        fill="#10b981"
        stroke="#10b981"
        strokeWidth="16"
        strokeLinejoin="round"
        d="M1308 426Q1335 538 1447 565Q1335 592 1308 703Q1281 592 1170 565Q1281 538 1308 426Z"
      />
    </svg>
  );
}

/** Mark + wordmark, as used in the header and footer. */
export function Logo({ size = "md", animated = false }: { size?: "sm" | "md"; animated?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <LogoMark className={size === "sm" ? "h-7 w-auto shrink-0" : "h-8 w-auto shrink-0"} animated={animated} />
      <span className="truncate font-semibold tracking-tight text-navy">
        prompt<span className="text-brand">2</span>invoice
      </span>
    </span>
  );
}

/** A small four-point sparkle in the logo's style; colour comes from currentColor. */
export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 1.5Q13.2 10.2 22.5 12Q13.2 13.8 12 22.5Q10.8 13.8 1.5 12Q10.8 10.2 12 1.5Z" />
    </svg>
  );
}
