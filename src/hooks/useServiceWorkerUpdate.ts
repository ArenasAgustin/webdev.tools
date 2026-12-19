import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Event the inline bootstrap script in index.html dispatches when a new service
 * worker replaces the one that controlled the page (a new deploy). It also sets
 * `window.__swUpdateReady`, in case that happens before React mounts.
 */
export const SW_UPDATE_EVENT = "sw-update-ready";

interface UpdateFlagWindow {
  __swUpdateReady?: boolean;
}

interface UseServiceWorkerUpdateReturn {
  updateReady: boolean;
  reload: () => void;
  dismiss: () => void;
}

const isUpdateReady = () => (window as UpdateFlagWindow).__swUpdateReady === true;

const LAST_AUTO_RELOAD_KEY = "__sw_auto_reload_at";
const MIN_AUTO_RELOAD_INTERVAL_MS = 60_000;

/** What counts as using the page: anything that may have left work a reload would lose. */
const INTERACTION_EVENTS = ["pointerdown", "keydown", "drop"] as const;

/**
 * Reload without asking, at most once a minute so a misbehaving update can never loop.
 * Returns false when it did not reload.
 */
function autoReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(LAST_AUTO_RELOAD_KEY));
    if (Date.now() - last < MIN_AUTO_RELOAD_INTERVAL_MS) return false;
    sessionStorage.setItem(LAST_AUTO_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/**
 * Applies a new version when nothing can be lost: while the current tool is untouched,
 * or as soon as the user switches to another one (its output is discarded anyway).
 * Otherwise a reload would lose unsaved input, the SQL database or run output, so
 * `updateReady` asks for a notice and the user reloads when ready.
 */
export function useServiceWorkerUpdate(): UseServiceWorkerUpdateReturn {
  const { pathname } = useLocation();
  const [updateReady, setUpdateReady] = useState(isUpdateReady);
  const touchedRef = useRef(false);

  useEffect(() => {
    const onInteraction = () => {
      touchedRef.current = true;
    };
    const onUpdate = () => {
      if (touchedRef.current || !autoReload()) setUpdateReady(true);
    };
    // Capture: an editor or dialog may stop the event before it reaches the window.
    INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, onInteraction, true));
    window.addEventListener(SW_UPDATE_EVENT, onUpdate);
    return () => {
      INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, onInteraction, true));
      window.removeEventListener(SW_UPDATE_EVENT, onUpdate);
    };
  }, []);

  // On mount and on every switch of tool, the page is untouched again.
  useEffect(() => {
    touchedRef.current = false;
    if (isUpdateReady()) autoReload();
  }, [pathname]);

  const reload = useCallback(() => window.location.reload(), []);
  const dismiss = useCallback(() => setUpdateReady(false), []);

  return { updateReady, reload, dismiss };
}
