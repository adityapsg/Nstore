export default function Stars({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "lg" }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span className={`stars ${size}`} role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <span className="stars-track" aria-hidden><span className="stars-fill" style={{ width: `${pct}%` }}>★★★★★</span>★★★★★</span>
      <span className="stars-num">{rating.toFixed(1)}{count !== undefined && <span className="muted"> ({count})</span>}</span>
    </span>
  );
}
