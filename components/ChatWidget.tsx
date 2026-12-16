"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";

declare global {
  interface Window {
    CollectId?: string;
  }
}

/**
 * Dual Chat Integration:
 * 1. Collect.chat: Instant conversational lead chatbot loaded via collectcdn.com at bottom-right (bottom: 15px).
 * 2. Noupe AI Agent: https://www.noupe.com/embed/01a2176742c8700080d0971be96e80d23387.js stacked vertically above Collect.chat (bottom: 84px).
 */
export function ChatWidget() {
  // Client-side hydration and SPA navigation safeguard
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Ensure Collect.chat is initialized
    window.CollectId = site.collectChatId;
    if (!document.querySelector('script[src*="collectcdn.com"]')) {
      const head = document.head || document.getElementsByTagName("head")[0];
      const s = document.createElement("script");
      s.type = "text/javascript";
      s.async = true;
      s.src = site.collectChatScript;
      head.appendChild(s);
    }

    // 2. Ensure Noupe AI embed script is loaded
    if (!document.querySelector('script[src*="noupe.com/embed"]')) {
      const s = document.createElement("script");
      s.id = "noupe-chatbot-script";
      s.src = site.noupeScript;
      s.async = true;
      document.body.appendChild(s);
    }

    // Lock background scroll on mobile while Noupe panel is open
    const checkOpen = () => {
      const box = document.querySelector(".embedded-agent-container");
      if (box) {
        document.documentElement.classList.toggle("chat-open", box.classList.contains("opened"));
      }
    };
    const timer = window.setInterval(checkOpen, 400);
    return () => {
      window.clearInterval(timer);
      document.documentElement.classList.remove("chat-open");
    };
  }, []);

  return (
    <>
      {/* Collect.chat Widget */}
      <script
        id="collectchat-loader"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `(function(w,d){w.CollectId="${site.collectChatId}";var h=d.head||d.getElementsByTagName("head")[0];var s=d.createElement("script");s.setAttribute("type","text/javascript");s.async=true;s.setAttribute("src","${site.collectChatScript}");h.appendChild(s);})(window,document);`,
        }}
      />

      {/* Noupe AI Chat Script */}
      <script
        id="noupe-chatbot-script"
        src={site.noupeScript}
        async
      />
    </>
  );
}
