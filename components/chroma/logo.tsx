/** Counterchange mark: a circle that swaps its two colors at the split. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path fill="var(--background)" d="M0 0h32v32H0z" />
      <path fill="var(--foreground)" d="M0 0h16v32H0z" />
      <path fill="var(--background)" d="M16 6a10 10 0 0 0 0 20z" />
      <path fill="var(--foreground)" d="M16 6a10 10 0 0 1 0 20z" />
    </svg>
  )
}
