import { memo } from "react";
import { useTranslation } from "react-i18next";
import { formatBytes } from "@/utils/formatBytes";

interface StatsProps {
  lines: number;
  characters: number;
  bytes: number;
  comparisonBytes?: number;
  leadingSeparator?: boolean;
  "data-testid"?: string;
}

/**
 * Text statistics display with optional size comparison
 * Memoized to prevent unnecessary re-renders
 */
export const Stats = memo(function Stats({
  lines,
  characters,
  bytes,
  comparisonBytes,
  leadingSeparator = false,
  "data-testid": dataTestId = undefined,
}: StatsProps) {
  const { t, i18n } = useTranslation();
  const hasComparison = comparisonBytes !== undefined && comparisonBytes > 0;

  const percentage = hasComparison
    ? Math.round(((comparisonBytes - bytes) / comparisonBytes) * 100)
    : 0;

  const isSmaller = hasComparison && bytes < comparisonBytes;

  const percentageColor =
    percentage > 0 ? "text-success" : percentage < 0 ? "text-danger" : "text-text-subtle";

  const percentageLabel = isSmaller ? t("stats.smaller") : t("stats.larger");

  return (
    <span className="text-text-subtle" data-testid={dataTestId}>
      {leadingSeparator ? "· " : ""}
      {t("stats.summary", {
        lines: t("stats.lines", { count: lines }),
        characters: t("stats.characters", { count: characters, value: characters.toLocaleString(i18n.resolvedLanguage) }),
        bytes: formatBytes(bytes, i18n.resolvedLanguage),
      })}
      {/* A real space (not margin), so copied text and screen readers keep it */}
      {hasComparison && " "}
      {hasComparison && (
        <span className={percentageColor}>
          ({Math.abs(percentage)}% {percentageLabel})
        </span>
      )}
    </span>
  );
});
