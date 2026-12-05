import { useTranslation } from "react-i18next";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

/**
 * Install prompt for PWA installation.
 * Appears when the browser fires beforeinstallprompt.
 * Rendered in normal flow at the bottom of the app shell (not as an overlay),
 * so the page above shrinks to fit and no interactive content is covered.
 */
export function InstallPromptBanner() {
  const { t } = useTranslation();
  const { canInstall, install, dismiss } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <div
      role="complementary"
      aria-label={t("install.title")}
      className="shrink-0 flex justify-center bg-background border-t border-line px-2 py-2 sm:px-4"
    >
      <div className="flex max-w-full items-center gap-3 bg-surface border border-line-strong rounded px-4 py-2 animate-fade-in">
        <i className="fas fa-download text-text-subtle" aria-hidden="true" />
        <span className="text-body text-text">{t("install.title")}</span>
        <button
          type="button"
          onClick={install}
          className="inline-flex min-h-target items-center px-md text-body rounded border border-line-strong text-text hover:bg-background transition-colors"
        >
          {t("install.action")}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("install.dismiss")}
          className="inline-flex h-target w-target items-center justify-center text-text-muted hover:text-text transition-colors"
        >
          <i className="fas fa-times text-xs" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
