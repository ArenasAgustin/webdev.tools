import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PlaygroundCard } from "@/components/layout/PlaygroundCard";
import {
  playgroundRegistry,
  preloadAllPlaygrounds,
  preloadPlaygroundById,
} from "@/playgrounds/registry";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getHomeMeta } from "@/utils/routeMeta";
import { useIdleCallback } from "@/hooks/useIdleCallback";

export function Home() {
  const { t } = useTranslation();

  useDocumentMeta(getHomeMeta((key, options) => t(key, options)));

  useIdleCallback(
    () => {
      void preloadAllPlaygrounds();
    },
    { timeout: 1500 },
  );

  const headline = t("home.headline");
  const headlineBody = headline.replace(/.$/, "");
  const hasPeriod = headlineBody !== headline;

  return (
    <div className="min-h-full text-text">
      <main className="mx-auto max-w-[1600px] px-margin-mobile py-lg sm:px-margin">
        {/* Bento layout: the intro fills a 2x2 tile, the tools fill the rest of the grid */}
        <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-4">
          <section
            aria-labelledby="home-headline"
            className="flex flex-col justify-between gap-lg py-lg sm:col-span-2 sm:row-span-2 sm:pr-xl"
          >
            <p className="font-mono text-label text-text-subtle">{t("home.tagline")}</p>
            <div>
              <h1 id="home-headline" className="font-serif text-display text-text">
                {headlineBody}
                <span className="italic text-primary" aria-hidden={hasPeriod ? "true" : undefined}>
                  .
                </span>
              </h1>
              <p className="mt-md max-w-xl font-sans text-body text-text-muted">
                {t("home.description")}
              </p>
            </div>
            <p className="font-mono text-label text-text-subtle">
              {t("home.offline")} · {t("home.privacy")}
            </p>
          </section>
          {/* sr-only is absolutely positioned, so it takes no grid cell */}
          <h2 className="sr-only">{t("home.toolsHeading")}</h2>
          {playgroundRegistry.map((playground) => (
            <Link
              key={playground.id}
              to={`/playground/${playground.id}`}
              viewTransition
              className="h-full"
              onMouseEnter={() => {
                void preloadPlaygroundById(playground.id);
              }}
              onFocus={() => {
                void preloadPlaygroundById(playground.id);
              }}
            >
              <PlaygroundCard playground={playground} />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
