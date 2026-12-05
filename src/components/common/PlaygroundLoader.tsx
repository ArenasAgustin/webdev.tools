import { useTranslation } from "react-i18next";

export function PlaygroundLoader({ name }: { name: string }) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center space-y-4">
        <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="space-y-2">
          <div className="text-text text-lg font-semibold">{t("loader.loading", { name })}</div>
          <div className="text-text-subtle text-sm">{t("loader.preparing")}</div>
        </div>
      </div>
    </div>
  );
}
