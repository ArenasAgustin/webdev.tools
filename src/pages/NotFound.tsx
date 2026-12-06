import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getMissingPlaygroundMeta } from "@/utils/routeMeta";
import { Icon } from "@/components/common/Icon";

/**
 * Not-found page. Every URL is served the same SPA HTML with status 200, so this
 * page marks itself noindex (and drops the home canonical) instead of redirecting
 * home, which crawlers would index as a duplicate of the home page (soft 404).
 */
export function NotFound() {
  const { t } = useTranslation();

  useDocumentMeta(getMissingPlaygroundMeta((key, options) => t(key, options)));

  return (
    <div className="flex min-h-full items-center justify-center px-margin-mobile text-text sm:px-margin">
      <main className="max-w-md py-xl">
        <p className="font-mono text-label text-text-subtle">404</p>
        <h1 className="mt-md font-serif text-title text-text">
          {t("notFound.title")}
          <span className="italic text-primary" aria-hidden="true">
            .
          </span>
        </h1>
        <p className="mt-md font-sans text-body text-text-muted">{t("notFound.message")}</p>
        <Link
          to="/"
          className="mt-lg inline-flex min-h-target items-center gap-2 rounded border border-line-strong px-4 font-sans text-action text-text transition-colors hover:bg-surface"
        >
          <Icon name="arrow-left" />
          {t("notFound.backHome")}
        </Link>
      </main>
    </div>
  );
}
