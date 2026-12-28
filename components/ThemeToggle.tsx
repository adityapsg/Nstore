"use client";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const KEY = "nstore-theme";

// The <html data-theme> attribute is set before first paint by the inline script in layout.tsx,
// so the knob position and icons are driven purely by CSS and never flash. React state only
// keeps aria-checked and the label in sync after hydration.
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    // Follow the OS setting live, but only until the visitor makes an explicit choice.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = (e: MediaQueryListEvent) => {
      try { if (localStorage.getItem(KEY)) return; } catch { /* storage blocked */ }
      document.documentElement.dataset.theme = e.matches ? "dark" : "light";
      read();
    };
    // Keep multiple open tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      document.documentElement.dataset.theme = e.newValue === "dark" ? "dark" : "light";
      read();
    };
    mq.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
    return () => { mq.removeEventListener("change", onSystem); window.removeEventListener("storage", onStorage); };
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.add("theme-anim"); // smooth cross-fade for this switch only
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem(KEY, next); } catch { /* storage blocked */ }
    window.setTimeout(() => document.documentElement.classList.remove("theme-anim"), 450);
  };

  return (
    <button type="button" role="switch" aria-checked={theme === "dark"} aria-label="Dark mode" title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} className="theme-switch" onClick={toggle}>
      <span className="theme-track" aria-hidden>
        <svg className="ico sun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        <svg className="ico moon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        <span className="theme-knob" />
      </span>
    </button>
  );
}
