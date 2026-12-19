import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "@/components/LanguageSelector";
import { CommandPalette } from "@/components/common/CommandPalette";
import { ToolNav } from "@/components/layout/ToolNav";
import { useRegisteredCommands } from "@/hooks/useRegisteredCommands";
import { useToolSearchShortcut } from "@/hooks/useToolSearchShortcut";
import { playgroundRegistry } from "@/playgrounds/registry";
import type { Command, CommandGroup } from "@/types/command";
import { getLocalizedString } from "@/types/playground";
import { Icon } from "@/components/common/Icon";

const GROUP_ORDER: readonly CommandGroup[] = ["tools", "app"];
const GROUP_ORDER_WITH_ACTIONS: readonly CommandGroup[] = ["actions", "tools", "app"];
const LANGUAGES = ["es", "en"] as const;
const LANGUAGE_KEYWORDS = ["idioma", "language", "lang"] as const;

/**
 * Global header: brand, tool navigation (hidden below 640px), language toggle and the
 * Ctrl K tool search. Mounted once inside the router; it is the page's only banner.
 */
export function AppHeader() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const match = useMatch("/playground/:playgroundId");
  const [searchOpen, setSearchOpen] = useState(false);
  const registered = useRegisteredCommands();
  const pendingRunRef = useRef<(() => void) | null>(null);

  useToolSearchShortcut(useCallback(() => setSearchOpen((open) => !open), []));

  // Names are localized on every render so a language switch is reflected immediately.
  const items = playgroundRegistry.map((playground) => ({
    id: playground.id,
    name: getLocalizedString(playground.name),
    keywords: playground.keywords,
    icon: playground.icon,
    href: `/playground/${playground.id}`,
  }));

  const toolCommands: Command[] = items.map((item) => ({
    id: `tool:${item.id}`,
    group: "tools",
    label: item.name,
    keywords: item.keywords,
    icon: item.icon,
    run: () => void navigate(item.href),
  }));

  // Language names are never translated; the active one is listed but disabled.
  const currentLanguage = i18n.resolvedLanguage ?? i18n.language;
  const languageCommands: Command[] = LANGUAGES.map((code) => ({
    id: `app:lang-${code}`,
    group: "app",
    label: t(`palette.language.${code}`),
    icon: "languages",
    keywords: LANGUAGE_KEYWORDS,
    disabled: code === currentLanguage,
    run: () => void i18n.changeLanguage(code),
  }));

  const commands = [...registered, ...toolCommands, ...languageCommands];
  const groupOrder = registered.some((command) => command.group === "actions")
    ? GROUP_ORDER_WITH_ACTIONS
    : GROUP_ORDER;

  // Close first, run after: the palette's modal cleanup restores focus to the opener in
  // the commit that closes it, then this effect runs the command. A command that opens
  // its own modal therefore captures the already-restored opener, and only one overlay
  // is ever active.
  const handleRun = (command: Command) => {
    pendingRunRef.current = command.run;
    setSearchOpen(false);
  };

  useEffect(() => {
    if (searchOpen) return;
    const run = pendingRunRef.current;
    pendingRunRef.current = null;
    run?.();
  }, [searchOpen]);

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
              <Icon name="github" />
            </a>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search.openLabel")}
              aria-keyshortcuts="Control+K"
              aria-haspopup="dialog"
              className="inline-flex min-h-target min-w-target items-center justify-center gap-2 rounded border border-line-strong px-3 font-sans text-action text-text transition-colors hover:bg-surface"
            >
              <Icon name="search" />
              <span className="hidden min-[380px]:inline">{t("search.button")}</span>
              <kbd aria-hidden="true" className="hidden sm:inline">
                Ctrl K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      <CommandPalette
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        commands={commands}
        groupOrder={groupOrder}
        onRun={handleRun}
      />
    </>
  );
}
