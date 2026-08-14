import { useEffect } from "react";

export const CLARITY_PROJECT_ID = "xyfc2zls3j";

declare global {
  interface Window {
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

/**
 * Loads the Microsoft Clarity tag once, client-side only.
 */
export function Clarity() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
    if (document.querySelector(`script[src="${src}"]`)) return;

    if (!window.clarity) {
      const shim = ((...args: unknown[]) => {
        (shim.q = shim.q || []).push(args);
      }) as NonNullable<Window["clarity"]>;
      window.clarity = shim;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }, []);

  return null;
}
