import { useTranslation } from "react-i18next";
import { Modal } from "./Modal";
import { localizedShortcutKeys, type ShortcutId } from "@/utils/shortcuts";
import { Icon, type IconName } from "@/components/common/Icon";

interface ShortcutRowProps {
  keys: readonly string[];
  description: string;
}

function ShortcutRow({ keys, description }: ShortcutRowProps) {
  return (
    <div className="flex min-h-target items-center justify-between py-2 border-b border-line last:border-0">
      <span className="text-text-muted text-body">{description}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, i) => (
          <span key={key} className="flex items-center gap-1">
            {i > 0 && <span className="text-text-subtle text-label">+</span>}
            <kbd className="px-2 py-0.5 border border-line-strong rounded text-label text-text font-mono">
              {key}
            </kbd>
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: IconName; children: string }) {
  return (
    <h4 className="font-mono text-label text-text-subtle mb-3 flex items-center gap-2">
      <Icon name={icon} /> {children}
    </h4>
  );
}

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasClean?: boolean;
  hasExecute?: boolean;
  /** Names the execute action when the playground calls it something else (Compile). */
  executeLabel?: string;
}

export function ShortcutsModal({
  isOpen,
  onClose,
  hasClean = false,
  hasExecute = false,
  executeLabel,
}: ShortcutsModalProps) {
  const { t } = useTranslation();
  const row = (id: ShortcutId, label: string) => (
    <ShortcutRow keys={localizedShortcutKeys(id, t)} description={label} />
  );
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("shortcuts.title")}
      icon="keyboard"
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        <section>
          <SectionTitle icon="tools">{t("shortcuts.transform")}</SectionTitle>
          <div>
            {row("format", t("shortcuts.format"))}
            {row("minify", t("shortcuts.minify"))}
            {hasClean && row("clean", t("shortcuts.cleanEmpty"))}
          </div>
        </section>

        <section>
          <SectionTitle icon="terminal">{t("shortcuts.result")}</SectionTitle>
          <div>
            {hasExecute && row("execute", executeLabel ?? t("shortcuts.execute"))}
            {row("copyOutput", t("shortcuts.copyResult"))}
            {row("clearInput", t("shortcuts.clearInput"))}
          </div>
        </section>

        <section>
          <SectionTitle icon="sliders">{t("shortcuts.interface")}</SectionTitle>
          <div>
            {row("search", t("shortcuts.search"))}
            {row("openConfig", t("shortcuts.openConfig"))}
            {row("openShortcuts", t("shortcuts.viewShortcuts"))}
            {row("openDiff", t("shortcuts.viewDifferences"))}
          </div>
        </section>

        {/* Editor — Monaco's native tab-focus toggle, documented for keyboard users (WCAG 2.1.2) */}
        <section>
          <SectionTitle icon="code">{t("shortcuts.editor")}</SectionTitle>
          <div>
            <ShortcutRow keys={["Ctrl", "M"]} description={t("shortcuts.toggleTabFocus")} />
          </div>
        </section>
      </div>
    </Modal>
  );
}
