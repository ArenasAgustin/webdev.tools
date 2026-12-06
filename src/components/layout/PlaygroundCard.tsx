import { useTranslation } from "react-i18next";
import type { PlaygroundConfig } from "@/types/playground";
import { getLocalizedString } from "@/types/playground";
import { Icon } from "@/components/common/Icon";

interface PlaygroundCardProps {
  playground: PlaygroundConfig;
}

export function PlaygroundCard({ playground }: PlaygroundCardProps) {
  const { t } = useTranslation();
  const name = getLocalizedString(playground.name);
  const description = getLocalizedString(playground.description);

  return (
    <div className="group relative h-full overflow-hidden rounded border border-line bg-surface p-6 transition-colors hover:border-primary">
      <div className="relative">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded border border-line text-primary">
            <Icon name={playground.icon} className="text-xl" />
          </div>
          <div>
            <p className="font-mono text-label text-text-subtle">{t("card.playground")}</p>
            <h3 className="text-heading text-text">{name}</h3>
          </div>
        </div>
        <p className="mt-4 text-body text-text-muted">{description}</p>
        <div className="mt-6 flex items-center justify-between">
          <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-label text-text-muted">
            {playground.language}
          </span>
        </div>
      </div>
    </div>
  );
}
