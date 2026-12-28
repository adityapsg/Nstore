"use client";
import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { sendMessage, type ContactState } from "@/app/contact/actions";

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>;
}

export default function ContactForm() {
  const [state, action] = useFormState<ContactState, FormData>(sendMessage, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);
  return (
    <form ref={form} action={action} className="form">
      <div className="fields">
        <label>Name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label className="wide">How can we help?<textarea name="message" rows={5} required /></label>
      </div>
      <Submit />
      {state.error && <p className="err" role="alert">{state.error}</p>}
      {state.ok && <p className="added" role="status">Message received. We'll reply by email.</p>}
    </form>
  );
}
