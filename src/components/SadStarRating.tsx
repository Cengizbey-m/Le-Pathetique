"use client";

const SAD = "🥲";
const NONE = "·";

export function SadStarRating({ rating }: { rating: number }) {
  const full = Math.round(Math.max(0, Math.min(5, rating)));
  const tone =
    rating >= 4
      ? "the critic, briefly, smiled."
      : rating >= 2.5
        ? "passable, in dim light."
        : rating >= 1
          ? "a violation against ingredients."
          : "an editorial 0/5.";

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-3xl tracking-widest" aria-label={`${full} of 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < full ? "" : "opacity-25 grayscale"}>
            {i < full ? SAD : NONE}
          </span>
        ))}
      </div>
      <p className="font-serif text-xs uppercase tracking-widest text-black/70">
        {full} / 5 — {tone}
      </p>
    </div>
  );
}
