"use client";

import { useEffect, useRef, useCallback } from "react";
import { useLanguage } from "@/providers/language-provider";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          size: "flexible";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          language?: string;
        },
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    onTurnstileLoad?: () => void;
  }
}

interface CloudflareTurnstileProps {
  siteKey: string;
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
  theme?: "light" | "dark" | "auto";
}

export function CloudflareTurnstile({
  siteKey,
  onVerify,
  onExpire,
  onError,
  theme = "auto",
}: CloudflareTurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const { lang } = useLanguage();

  const renderWidget = useCallback(() => {
    if (!containerRef.current || !window.turnstile || widgetIdRef.current) {
      return;
    }

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      size: "flexible",
      callback: onVerify,
      "expired-callback": onExpire,
      "error-callback": onError,
      theme,
      language: lang,
    });
  }, [siteKey, onVerify, onExpire, onError, theme, lang]);

  useEffect(() => {
    window.onTurnstileLoad = renderWidget;
    const existingScript = document.querySelector<HTMLScriptElement>('script[src*="turnstile"]');
    const script = existingScript ?? document.createElement("script");
    if (onError) script.addEventListener("error", onError);
    if (window.turnstile) {
      renderWidget();
    } else if (!existingScript) {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    return () => {
      if (onError) script.removeEventListener("error", onError);
      if (window.onTurnstileLoad === renderWidget) delete window.onTurnstileLoad;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
        onExpire?.();
      }
    };
  }, [renderWidget, onError, onExpire]);

  return (
    <div ref={containerRef} className="min-h-[65px] w-full" data-testid="turnstile-container" />
  );
}
