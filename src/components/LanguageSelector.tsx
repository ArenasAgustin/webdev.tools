import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";
import { Icon } from "@/components/common/Icon";

const languages = [
  { code: "es", label: "ES" },
  { code: "en", label: "EN" },
] as const;

/**
 * Menu button (ARIA menu pattern): the trigger opens a menu of radio items,
 * focus moves to the checked one, ArrowUp/ArrowDown/Home/End move between
 * items and Escape closes the menu and returns focus to the trigger.
 */
export function LanguageSelector() {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  // resolvedLanguage is the translation in use: "en" for a regional en-US and for
  // an untranslated fr-FR (English fallback), where i18n.language keeps the raw tag.
  const currentLang =
    languages.find((lang) => lang.code === (i18n.resolvedLanguage ?? i18n.language)) ??
    languages[1];
  const currentIndex = languages.indexOf(currentLang);

  // Focus the checked item when the menu opens (a language change closes it).
  useEffect(() => {
    if (isOpen) itemsRef.current[currentIndex]?.focus();
  }, [isOpen, currentIndex]);

  const close = (returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const handleLanguageChange = (code: string) => {
    void i18n.changeLanguage(code);
    close(true);
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const focused = itemsRef.current.indexOf(document.activeElement as HTMLButtonElement);
    const last = languages.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowDown") next = focused >= last ? 0 : focused + 1;
    else if (event.key === "ArrowUp") next = focused <= 0 ? last : focused - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    } else if (event.key === "Tab") {
      close(false);
      return;
    }
    if (next !== null) {
      event.preventDefault();
      itemsRef.current[next]?.focus();
    }
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex min-h-target items-center gap-2 rounded border border-line-strong px-3 text-body",
          "text-text transition-colors hover:bg-surface",
        )}
        aria-label={t("language.select")}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={isOpen ? menuId : undefined}
      >
        <span className="font-mono text-label">{currentLang.label}</span>
        <Icon
          name="chevron-down"
          className={cn("text-label transition-transform", isOpen && "rotate-180")}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => close(false)} aria-hidden="true" />
          <ul
            id={menuId}
            role="menu"
            aria-label={t("language.select")}
            onKeyDown={handleMenuKeyDown}
            className={cn(
              "absolute right-0 top-full z-20 mt-2 w-full min-w-[140px] overflow-hidden rounded",
              "border border-line-strong bg-surface",
            )}
          >
            {languages.map((lang, index) => (
              <li key={lang.code} role="none">
                <button
                  ref={(element) => {
                    itemsRef.current[index] = element;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang.code === currentLang.code}
                  tabIndex={-1}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={cn(
                    "flex min-h-target w-full items-center gap-3 px-4 text-left text-body",
                    "transition-colors hover:bg-background focus:bg-background",
                    lang.code === currentLang.code ? "text-text font-bold" : "text-text-muted",
                  )}
                >
                  <span className="font-mono text-label">{lang.label}</span>
                  {lang.code === currentLang.code && (
                    <Icon name="check" className="ml-auto text-label text-primary" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
