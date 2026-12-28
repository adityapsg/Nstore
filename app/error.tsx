"use client";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap section empty">
      <h1>Something went wrong</h1>
      <p>We couldn’t load this page. Check that the database is running, then try again.</p>
      {error.digest && <p className="muted small">Reference: {error.digest}</p>}
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
