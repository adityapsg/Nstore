
"use client";

import { useEffect } from "react";

export default function ElevenLabsWidget() {
  useEffect(() => {
    const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

    if (!agentId) {
      console.error("ElevenLabs Agent ID is missing.");
      return;
    }

    if (!document.querySelector("elevenlabs-convai")) {
      const widget = document.createElement("elevenlabs-convai");
      widget.setAttribute("agent-id", agentId);
      document.body.appendChild(widget);
    }

    if (!document.querySelector("[data-elevenlabs-widget]")) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
      script.async = true;
      script.setAttribute("data-elevenlabs-widget", "true");
      document.body.appendChild(script);
    }
  }, []);

  return null;
}
