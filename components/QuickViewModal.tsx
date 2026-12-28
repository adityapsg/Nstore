"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

// Native <dialog> gives focus trapping and an inert background. Closing = going back in history.
export default function QuickViewModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="quick"
      aria-label="Product quick view"
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); router.back(); } }}
      onCancel={(e) => { e.preventDefault(); router.back(); }}
      onClick={(e) => { if (e.target === e.currentTarget) router.back(); }}
    >
      <div className="quick-in">
        <button type="button" className="quick-x" aria-label="Close" onClick={() => router.back()}>✕</button>
        {children}
      </div>
    </dialog>
  );
}
