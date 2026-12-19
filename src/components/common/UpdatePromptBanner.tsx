import { useTranslation } from "react-i18next";
import { useServiceWorkerUpdate } from "@/hooks/useServiceWorkerUpdate";
import { Icon } from "@/components/common/Icon";

/**
 * Non-blocking "new version available" notice with a Reload button.
 * Rendered in normal flow at the bottom of the app shell, like the install banner,
 * so it never covers page controls. Shown only when the update cannot be applied on its
 * own without losing work (see useServiceWorkerUpdate).
 */
export function UpdatePromptBanner() {
  const { t } = useTranslation();
  const { updateReady, reload, dismiss } = useServiceWorkerUpdate();

  if (!updateReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="shrink-0 flex justify-center bg-background border-t border-line px-2 py-2 sm:px-4"
    >
      <div className="flex max-w-full items-center gap-3 bg-surface border border-line-strong rounded px-4 py-2 animate-fade-in">
        <Icon name="refresh" className="text-text-subtle" />
        <span className="text-body text-text">{t("update.message")}</span>
        <button
          type="button"
          onClick={reload}
          className="inline-flex min-h-target items-center px-md text-body rounded border border-line-strong text-text hover:bg-background transition-colors"
        >
          {t("update.reload")}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("update.dismiss")}
          className="inline-flex h-target w-target items-center justify-center text-text-muted hover:text-text transition-colors"
        >
          <Icon name="close" className="text-xs" />
        </button>
      </div>
    </div>
  );
}
