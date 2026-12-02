"use client";

import { useEffect, useRef } from "react";

type Handler = (e: KeyboardEvent) => void;

/** True while the user is typing, so single-key shortcuts never fire. */
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) ||
    el.getAttribute("role") === "textbox"
  );
}

/**
 * Register shortcuts. Keys are matched on `e.key` (lowercased).
 * Use "mod+enter" for ⌘/Ctrl+Enter. Plain keys are ignored while typing
 * and when any modifier is held.
 */
export function useHotkeys(map: Record<string, Handler>) {
  const ref = useRef(map);
  useEffect(() => {
    ref.current = map;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.metaKey || e.ctrlKey;
      const combo = mod ? `mod+${key}` : key;
      const handler = ref.current[combo];
      if (!handler) return;
      if (!mod && (isTyping(e.target) || e.altKey)) return;
      handler(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
