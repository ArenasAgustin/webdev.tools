import { useEffect, useRef } from "react";

/**
 * Opens the tool search on Ctrl/Cmd+K from anywhere, Monaco and inputs included.
 * Registered on window in the capture phase (Monaco stops propagation on its own node)
 * and prevents the default so neither Monaco's chord prefix nor the browser's
 * search-bar shortcut fires.
 */
export function useToolSearchShortcut(onTrigger: () => void): void {
  const callbackRef = useRef(onTrigger);
  useEffect(() => {
    callbackRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
      if (event.code !== "KeyK" && event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      event.stopPropagation();
      callbackRef.current();
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, []);
}
