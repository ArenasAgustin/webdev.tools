import { useCallback, useState } from "react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ToolSearchDialog } from "@/components/common/ToolSearchDialog";
import { ToolNav } from "@/components/layout/ToolNav";
import { useToolSearchShortcut } from "@/hooks/useToolSearchShortcut";
import { playgroundRegistry } from "@/playgrounds/registry";
import { getLocalizedString } from "@/types/playground";

/**
 * Global header: brand, tool navigation (hidden below 640px), language toggle and the
 * Ctrl K tool search. Mounted once inside the router; it is the page's only banner.
 */
export function AppHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const match = useMatch("/playground/:playgroundId");
  const [searchOpen, setSearchOpen] = useState(false);

  useToolSearchShortcut(useCallback(() => setSearchOpen((open) => !open), []));

  // Names are localized on every render so a language switch is reflected immediately.
  const items = playgroundRegistry.map((playground) => ({
    id: playground.id,
    name: getLocalizedString(playground.name),
    keywords: playground.keywords,
    icon: playground.icon,
    href: `/playground/${playground.id}`,
  }));

  const handleSelect = (id: string) => {
    setSearchOpen(false);
    void navigate(`/playground/${id}`);
  };

  return (
    <>
      <header className="shrink-0 border-b border-line">
        <div className="mx-auto flex max-w-[1600px] items-center gap-md px-margin-mobile py-sm sm:px-margin">
          <Link
            to="/"
            aria-label={t("header.homeLink")}
            className="flex min-h-target shrink-0 flex-col justify-center"
          >
            <span className="font-serif text-heading leading-none text-text">
              webdev.tools
              <span className="italic text-primary">.</span>
            </span>
            <span className="hidden font-mono text-label text-text-subtle sm:block">
              {t("header.tagline")}
            </span>
          </Link>

          <ToolNav
            items={items}
            currentId={match?.params.playgroundId}
            ariaLabel={t("header.navLabel")}
            className="hidden min-w-0 flex-1 sm:block"
          />

          <div className="ml-auto flex shrink-0 items-center gap-sm">
            <LanguageSelector />
            <a
              href="https://github.com/ArenasAgustin/webdev.tools"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("sidebar.githubRepository")}
              className="inline-flex h-target w-target items-center justify-center text-text-muted transition-colors hover:text-text"
            >
              <i className="fab fa-github" aria-hidden="true"></i>
            </a>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search.openLabel")}
              aria-keyshortcuts="Control+K"
              aria-haspopup="dialog"
              className="inline-flex min-h-target items-center gap-2 rounded border border-line-strong px-3 font-sans text-action text-text transition-colors hover:bg-surface"
            >
              <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
              <span>{t("search.button")}</span>
              <kbd aria-hidden="true">Ctrl K</kbd>
            </button>
          </div>
        </div>
      </header>

      <ToolSearchDialog
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={items}
        onSelect={handleSelect}
      />
    </>
  );
}
