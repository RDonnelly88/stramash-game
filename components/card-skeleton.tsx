/** A game's card while the day arrives. */
export function CardSkeleton() {
  return (
    <div
      aria-busy
      className="h-96 animate-pulse overflow-hidden rounded-[20px] border-3 border-line bg-card shadow-[6px_7px_0_var(--line)] motion-reduce:animate-none"
    >
      <div className="h-60 bg-board" />
    </div>
  );
}
