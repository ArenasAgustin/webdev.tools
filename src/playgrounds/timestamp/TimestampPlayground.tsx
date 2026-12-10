import { useState, useCallback, useEffect, useMemo, useId } from "react";
import { useTranslation } from "react-i18next";
import { timestampConfig } from "./timestamp.config";
import {
  ambiguousDayMonth,
  convertTimestamp,
  getCurrentTimestamp,
  isSupportedTimezone,
  withUtc,
  browserTimezone,
  type TimestampResult,
  type UnixUnit,
} from "./timestamp.utils";
import { useToast } from "@/hooks/useToast";
import { useClipboardCopy } from "@/hooks/useClipboardCopy";
import { SearchableSelect } from "@/components/common/SearchableSelect";
import { usePersistedState } from "@/hooks/usePersistedState";
import { STORAGE_KEYS } from "@/services/storage";
import { Icon } from "@/components/common/Icon";
import { useRegisterCommands } from "@/hooks/useRegisterCommands";
import type { Command } from "@/types/command";

const ALL_TIMEZONES: string[] = withUtc(
  typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : [
        "UTC",
        "America/New_York",
        "America/Chicago",
        "America/Los_Angeles",
        "America/Argentina/Buenos_Aires",
        "Europe/London",
        "Europe/Paris",
        "Asia/Kolkata",
        "Asia/Singapore",
        "Asia/Shanghai",
        "Asia/Tokyo",
        "Australia/Sydney",
      ],
);

const UNIT_KEYS: Record<UnixUnit, string> = {
  seconds: "timestamp.unitSeconds",
  milliseconds: "timestamp.unitMilliseconds",
};

/** How often the relative time is refreshed while a result is shown, in ms. */
const RELATIVE_TICK_MS = 1000;

export function TimestampPlayground() {
  const { t, i18n } = useTranslation();
  const timezoneLabelId = useId();
  // resolvedLanguage is the translation in use (en for en-US, and the English
  // fallback for fr-FR); the raw detected language would read those as Spanish.
  const lang = (i18n.resolvedLanguage ?? i18n.language) === "es" ? "es" : "en";
  const toast = useToast();
  const { copy } = useClipboardCopy();
  const [input, setInput] = usePersistedState(
    STORAGE_KEYS.TIMESTAMP_INPUT,
    timestampConfig.example,
  );
  // The input that was last converted; the result is derived from it so a timezone or
  // language change refreshes the shown formats without converting again.
  const [convertedInput, setConvertedInput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Until the user picks one, the zone is the browser's own, so the LOCAL row matches them.
  const [defaultTimezone] = useState(browserTimezone);
  const [savedTimezone, setTimezone] = usePersistedState(
    STORAGE_KEYS.TIMESTAMP_TIMEZONE,
    defaultTimezone,
  );
  // A saved zone this browser does not know (renamed, or saved by another engine)
  // would make every conversion throw a RangeError; use the default instead.
  const timezone = isSupportedTimezone(savedTimezone) ? savedTimezone : defaultTimezone;
  // The browser may report an alias missing from the canonical list; keep it pickable.
  const timezoneOptions = useMemo(
    () => (ALL_TIMEZONES.includes(timezone) ? ALL_TIMEZONES : [timezone, ...ALL_TIMEZONES]),
    [timezone],
  );

  // Reference clock for the relative time; refreshed every second while a result is
  // shown so "5 seconds ago" keeps moving instead of freezing at conversion time.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (convertedInput === null) return;
    const id = setInterval(() => setNow(Date.now()), RELATIVE_TICK_MS);
    return () => clearInterval(id);
  }, [convertedInput]);

  const result = useMemo<TimestampResult | null>(
    () => (convertedInput === null ? null : convertTimestamp(convertedInput, timezone, lang, now)),
    [convertedInput, timezone, lang, now],
  );

  const handleConvert = useCallback(() => {
    setError(null);

    if (!input.trim()) {
      setConvertedInput(null);
      return;
    }

    if (convertTimestamp(input, timezone, lang)) {
      setNow(Date.now());
      setConvertedInput(input);
    } else {
      const ambiguous = ambiguousDayMonth(input);
      setError(ambiguous ? t("timestamp.ambiguousDate", ambiguous) : t("timestamp.invalidInput"));
      setConvertedInput(null);
    }
  }, [input, timezone, lang, t]);

  const handleNow = useCallback(() => {
    const current = String(getCurrentTimestamp());
    setInput(current);
    setError(null);
    setNow(Date.now());
    setConvertedInput(current);
  }, [setInput]);

  const handleClear = useCallback(() => {
    setInput("");
    setConvertedInput(null);
    setError(null);
  }, [setInput]);

  // Same actions as the buttons below, published to the Ctrl K palette.
  const commands = useMemo<readonly Command[]>(
    () => [
      {
        id: "action:convert",
        group: "actions",
        label: t("timestamp.convert"),
        icon: "swap",
        run: handleConvert,
      },
      {
        id: "action:now",
        group: "actions",
        label: t("timestamp.now"),
        icon: "clock",
        run: handleNow,
      },
      {
        id: "action:clear-input",
        group: "actions",
        label: t("actions.clearInput"),
        icon: "trash",
        run: handleClear,
      },
    ],
    [t, handleConvert, handleNow, handleClear],
  );
  useRegisterCommands("timestamp", commands);

  const copyToClipboard = useCallback(
    async (value: string) => {
      if (await copy(value)) {
        toast.success(t("timestamp.copied"));
      } else {
        toast.error(t("timestamp.copyError"));
      }
    },
    [copy, toast, t],
  );

  const formatLabels: { key: keyof TimestampResult; label: string }[] = useMemo(
    () => [
      { key: "unixSeconds", label: t("timestamp.formats.unixSeconds") },
      { key: "unixMilliseconds", label: t("timestamp.formats.unixMilliseconds") },
      { key: "iso8601", label: t("timestamp.formats.iso8601") },
      { key: "rfc2822", label: t("timestamp.formats.rfc2822") },
      { key: "humanReadable", label: t("timestamp.formats.humanReadable") },
      { key: "relative", label: t("timestamp.formats.relative") },
    ],
    [t],
  );

  return (
    <div className="flex flex-1 min-h-0 overflow-y-auto flex-col gap-4">
      {/* Input Section */}
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleConvert()}
          placeholder={t("timestamp.placeholder")}
          aria-label={t("timestamp.inputLabel")}
          className="w-full bg-surface border border-line-strong rounded px-3 py-3 text-text font-mono"
          spellCheck={false}
        />

        {/* Timezone selector */}
        <div className="flex items-center gap-2">
          <span id={timezoneLabelId} className="text-text-muted text-sm">
            {t("timestamp.timezoneLabel")}:
          </span>
          <SearchableSelect
            labelId={timezoneLabelId}
            value={timezone}
            onChange={setTimezone}
            options={timezoneOptions}
            placeholder={t("timestamp.searchTimezone")}
            noResultsLabel={t("timestamp.noResults")}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleConvert}
            className="px-4 py-2 bg-primary text-on-primary hover:opacity-90 min-h-target rounded font-medium transition-colors"
          >
            <Icon name="swap" className="mr-2" />
            {t("timestamp.convert")}
          </button>
          <button
            type="button"
            onClick={handleNow}
            className="px-4 py-2 border border-line-strong hover:bg-surface text-text rounded font-medium transition-colors"
          >
            <Icon name="clock" className="mr-2" />
            {t("timestamp.now")}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 border border-line-strong hover:bg-surface text-text-muted rounded font-medium transition-colors"
          >
            <Icon name="trash" className="mr-2" />
            {t("common.clear")}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div role="alert" className="p-3 bg-surface border border-danger rounded text-danger">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="flex flex-col gap-2">
          {result.isFuture && (
            <div className="p-2 bg-surface border border-primary rounded text-primary text-sm">
              ⏱️ {t("timestamp.futureDate")}
            </div>
          )}

          {result.unit && (
            <p className="text-text-subtle text-sm">
              {t("timestamp.detectedUnit", { unit: t(UNIT_KEYS[result.unit]) })}
            </p>
          )}

          {formatLabels.map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between bg-surface rounded px-4 py-3"
            >
              <span className="text-xs font-mono text-text-subtle w-24">{label}</span>
              <code className="text-sm text-text font-mono flex-1 text-right select-all">
                {result[key]}
              </code>
              <button
                type="button"
                onClick={() => copyToClipboard(String(result[key]))}
                className="ml-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-text-subtle hover:text-text transition-colors"
                title={t("common.copy")}
                aria-label={`${t("common.copy")} ${label}`}
              >
                <Icon name="copy" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
