import { useTranslation } from "react-i18next";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { Icon } from "@/components/common/Icon";

/**
 * Shows a banner at the top of the page when the user is offline.
 * Disappears automatically when connectivity is restored.
 */
export function OfflineBanner() {
  const { t } = useTranslation();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-[9999] bg-surface border-b border-line-strong text-danger text-body font-bold min-h-target py-2 px-4 flex items-center justify-center gap-2"
    >
      <Icon name="warning" />
      <span>{t("offline.message")}</span>
    </div>
  );
}
