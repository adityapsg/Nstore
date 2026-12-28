"use client";

import { useEffect, useState } from "react";
import { useCompare, type CompareItem } from "./CompareContext";

export default function CompareButton({ product }: { product: CompareItem }) {
  const { has, toggle, ready } = useCompare();
  const [message, setMessage] = useState("");
  const on = ready && has(product.id);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="compare-add">
      <button
        type="button"
        className={on ? "compare-btn on" : "compare-btn"}
        aria-pressed={on}
        aria-label={`Compare ${product.name}`}
        disabled={!ready}
        onClick={() => setMessage(toggle(product) ?? "")}
      >
        <span className="compare-check" aria-hidden>{on ? "✓" : "+"}</span>
        <span className="compare-long">{on ? "Added to compare" : "Add to compare"}</span>
        <span className="compare-short">Compare</span>
      </button>
      {message && <p className="compare-msg" role="alert">{message}</p>}
    </div>
  );
}
