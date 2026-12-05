import { useTranslation } from "react-i18next";

/**
 * Loading fallback for CodeEditor
 * Shows a skeleton loader while Monaco Editor is being loaded
 */
export function CodeEditorLoader() {
  const { t } = useTranslation();

  return (
    <div className="w-full h-full min-h-[240px] sm:min-h-[280px] lg:min-h-[320px] min-w-0 rounded overflow-hidden border border-line bg-surface-sunken flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="text-text-subtle text-sm">{t("editor.loading")}</div>
      </div>
    </div>
  );
}
