import type { Grade as G } from "@/lib/types";

/** A letter grade drawn like a red marker circle on paper. */
export function Grade({ g, size = "md" }: { g: G; size?: "sm" | "md" | "lg" | "xl" }) {
  return (
    <span className={`grade grade-${g} grade-${size}`} aria-label={`Grade ${g}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 8 C78 6 94 26 92 52 C90 78 70 94 46 92 C20 90 6 70 9 46 C12 22 30 9 55 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <b>{g}</b>
    </span>
  );
}
