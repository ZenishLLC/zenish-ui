/** An open brush circle with one bright point where the stroke lands. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      <path d="M46.6 17.6A20 20 0 1 0 52 32" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" />
      <circle cx="51" cy="22.6" r="4.4" className="fill-brand" />
    </svg>
  );
}
