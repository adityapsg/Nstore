"use client";
import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { addReview, type ReviewState } from "@/app/products/[id]/actions";

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={pending}>{pending ? "Posting…" : "Post review"}</button>;
}

export default function ReviewForm({ productId }: { productId: string }) {
  const [state, action] = useFormState<ReviewState, FormData>(addReview, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);
  return (
    <form ref={form} action={action} className="form review-form">
      <h3>Write a review</h3>
      <input type="hidden" name="productId" value={productId} />
      <div className="fields">
        <label>Your name<input name="author" maxLength={40} autoComplete="name" required /></label>
        <label>Rating
          <select name="rating" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
          </select>
        </label>
        <label className="wide">Review<textarea name="comment" rows={3} maxLength={500} required /></label>
      </div>
      <Submit />
      {state.error && <p className="err" role="alert">{state.error}</p>}
      {state.ok && <p className="added" role="status">Thanks! Your review is live.</p>}
    </form>
  );
}
