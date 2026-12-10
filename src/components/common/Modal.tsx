import { type ReactNode, useEffect, useId, useRef, memo } from "react";
import { useTranslation } from "react-i18next";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { Icon, type IconName } from "@/components/common/Icon";

interface ModalProps {
  isOpen: boolean;
  title: string;
  icon: IconName;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  maxWidth?: string;
}

export const Modal = memo(function Modal({
  isOpen,
  title,
  icon,
  children,
  footer,
  onClose,
  maxWidth = "max-w-2xl",
}: ModalProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const focusTrapRef = useFocusTrap(isOpen);

  // Return focus to the element that opened the modal when it closes
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (isOpen) {
      // Capture the opener only when modal opens (not on every effect re-run)
      openerRef.current = document.activeElement as HTMLElement | null;
    }
    // Cleanup always runs when isOpen becomes false or component unmounts
    return () => {
      openerRef.current?.focus();
    };
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  // Prevenir scroll del body cuando el modal está abierto
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-overlay/70 flex items-center justify-center z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        ref={focusTrapRef}
        className={`flex flex-col bg-surface border border-line-strong rounded ${maxWidth} w-full mx-4 max-h-[80vh] overflow-hidden fade-in`}
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between p-4 border-b border-line">
          <h3 id={titleId} className="font-sans text-heading text-text flex items-center gap-2">
            <Icon name={icon} className="text-text-subtle" />
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-target w-target items-center justify-center rounded transition-colors text-text-muted hover:text-text hover:bg-background"
            aria-label={t("modal.close")}
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Content: takes the space left by header and footer, so the footer is never clipped */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 scrollbar-thin">
          {children}
        </div>

        {/* Footer */}
        {footer != null ? <div className="shrink-0 p-4 border-t border-line">{footer}</div> : null}
      </div>
    </div>
  );
});
