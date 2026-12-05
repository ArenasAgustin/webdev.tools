import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { PlaygroundLoader } from "@/components/common/PlaygroundLoader";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { getPlaygroundById, type PlaygroundRegistryItem } from "@/playgrounds/registry";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getPlaygroundMeta } from "@/utils/routeMeta";
import { useIdleCallback } from "@/hooks/useIdleCallback";
import { getLocalizedString } from "@/types/playground";
import { NotFound } from "@/pages/NotFound";

export function PlaygroundPage() {
  const { playgroundId } = useParams();
  const playground = getPlaygroundById(playgroundId ?? "");

  // An unknown id gets a real not-found page (noindex) rather than a redirect home,
  // so crawlers do not index the URL as a copy of the home page.
  if (!playground) {
    return <NotFound />;
  }

  return <PlaygroundView playground={playground} />;
}

function PlaygroundView({ playground }: { playground: PlaygroundRegistryItem }) {
  const { t } = useTranslation();
  const playgroundId = playground.id;

  const name = getLocalizedString(playground.name);
  const description = getLocalizedString(playground.description);

  useIdleCallback(
    () => {
      void import("@monaco-editor/react");
    },
    { timeout: 1200 },
  );

  const translateMeta = (key: string, options?: Record<string, unknown>) => t(key, options);
  useDocumentMeta(
    getPlaygroundMeta(
      {
        id: playground.id,
        name,
        description,
        keywords: playground.keywords,
      },
      translateMeta,
    ),
  );

  const PlaygroundComponent = playground.component;

  return (
    <div className="flex h-full flex-col overflow-hidden text-text">
      <div className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col gap-md px-margin-mobile py-sm sm:px-margin sm:py-md">
        <div className="flex flex-wrap items-baseline gap-x-md gap-y-xs">
          <p className="sr-only">{t("page.playground")}</p>
          <h1 className="flex items-center gap-3 font-serif text-title text-text">
            <i
              className={`${playground.icon} text-heading text-text-subtle`}
              aria-hidden="true"
            ></i>
            <span>
              {name}
              <span className="italic text-primary" aria-hidden="true">
                .
              </span>
            </span>
          </h1>
          <p className="hidden min-w-0 truncate font-sans text-body text-text-muted md:block">
            {description}
          </p>
        </div>

        <main key={playgroundId} className="fade-in flex min-h-0 flex-1 flex-col gap-md">
          <ErrorBoundary name={name ?? playground.id}>
            <Suspense fallback={<PlaygroundLoader name={name ?? playground.id} />}>
              <PlaygroundComponent />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
