
"use client";

import { useState } from "react";

export default function LiveAvatarWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const openAvatar = async () => {
    setIsOpen(true);

    if (embedUrl || isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/liveavatar/embed", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to start LiveAvatar."
        );
      }

      setEmbedUrl(result.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const closeAvatar = () => {
    setIsOpen(false);
    setEmbedUrl(null);
    setError("");
  };

  return (
    <>
      {/* Floating LiveAvatar launcher */}
      <button
        type="button"
        onClick={isOpen ? closeAvatar : openAvatar}
        aria-label={isOpen ? "Close LiveAvatar" : "Talk to LiveAvatar"}
        aria-expanded={isOpen}
        style={{
          position: "fixed",
          bottom: "24px",
          left: "24px",
          zIndex: 9998,
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.3)",
          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
          color: "white",
          fontSize: "26px",
          cursor: "pointer",
          boxShadow: "0 6px 24px rgba(79,70,229,0.4)",
        }}
      >
        {isOpen ? "×" : "🤖"}
      </button>

      {/* Floating LiveAvatar panel */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "100px",
            left: "24px",
            zIndex: 9997,
            width: "min(400px, calc(100vw - 32px))",
            height: "min(560px, calc(100vh - 130px))",
            background: "#111827",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow: "0 12px 45px rgba(0,0,0,0.35)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div
            style={{
              height: "52px",
              minHeight: "52px",
              padding: "0 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "#1f2937",
              color: "white",
              fontWeight: 600,
            }}
          >
            <span>LiveAvatar Assistant</span>

            <button
              type="button"
              onClick={closeAvatar}
              aria-label="Close assistant"
              style={{
                border: "none",
                background: "transparent",
                color: "white",
                fontSize: "25px",
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          {/* Avatar content */}
          <div
            style={{
              flex: 1,
              position: "relative",
              background: "#000",
              minHeight: 0,
            }}
          >
            {isLoading && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  padding: "20px",
                  textAlign: "center",
                }}
              >
                Connecting to your LiveAvatar...
              </div>
            )}

            {error && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "16px",
                  padding: "24px",
                  color: "white",
                  textAlign: "center",
                }}
              >
                <p>{error}</p>

                <button
                  type="button"
                  onClick={openAvatar}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#7c3aed",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  Try again
                </button>
              </div>
            )}

            {embedUrl && (
              <iframe
                key={embedUrl}
                src={embedUrl}
                title="NStore LiveAvatar Assistant"
                allow="microphone; autoplay"
                allowFullScreen
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  display: "block",
                  background: "#000",
                }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
