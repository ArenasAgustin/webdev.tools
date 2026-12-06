import { useState, useCallback, useMemo, useId } from "react";
import { useTranslation } from "react-i18next";
import {
  generatePasswordWithStrength,
  defaultPasswordOptions,
  calculateStrength,
  clampPasswordLength,
  hasCharset,
  PASSWORD_LENGTH_MIN,
  PASSWORD_LENGTH_MAX,
  type PasswordOptions,
} from "./password.utils";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useClipboardCopy } from "@/hooks/useClipboardCopy";
import { STORAGE_KEYS } from "@/services/storage";
import { Icon } from "@/components/common/Icon";

export function PasswordPlayground() {
  const { t } = useTranslation();
  const lengthId = useId();
  const [storedOptions, setOptions] = usePersistedState<PasswordOptions>(
    STORAGE_KEYS.PASSWORD_OPTIONS,
    defaultPasswordOptions,
  );
  const options = useMemo(() => {
    const merged = { ...defaultPasswordOptions, ...storedOptions };
    return { ...merged, length: clampPasswordLength(merged.length) };
  }, [storedOptions]);
  const canGenerate = hasCharset(options);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [history, setHistory] = useState<{ id: string; value: string }[]>([]);
  const { copy, copied, reset: resetCopied } = useClipboardCopy();

  const handleGenerate = useCallback(() => {
    if (!hasCharset(options)) return;
    const result = generatePasswordWithStrength(options);
    setPassword(result.password);
    resetCopied();

    // Add to history (keep last 5)
    setHistory((prev) => {
      const newHistory = [{ id: crypto.randomUUID(), value: result.password }, ...prev];
      return newHistory.slice(0, 5);
    });
  }, [options, resetCopied]);

  const handleCopy = useCallback(async () => {
    if (password) {
      await copy(password);
    }
  }, [password, copy]);

  const handleOptionChange = useCallback(
    (key: keyof PasswordOptions, value: boolean | number) => {
      setOptions((prev) => ({ ...prev, [key]: value }));
      // With no character set left nothing can be generated: drop the old
      // password (and with it its strength) instead of leaving it on screen.
      if (!hasCharset({ ...options, [key]: value })) {
        setPassword("");
        resetCopied();
      }
    },
    [options, resetCopied, setOptions],
  );

  const handleHistoryClick = useCallback(
    (pwd: string) => {
      setPassword(pwd);
      resetCopied();
    },
    [resetCopied],
  );

  const getStrengthColor = (strength: number): string => {
    if (strength < 40) return "bg-danger";
    if (strength < 60) return "bg-code-literal";
    if (strength < 80) return "bg-success";
    return "bg-primary";
  };

  const strengthResult = password ? calculateStrength(password) : null;

  return (
    <div className="flex flex-1 min-h-0 overflow-y-auto flex-col gap-6">
      {/* Password Output */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            readOnly
            placeholder={t("password.placeholder")}
            aria-label={t("password.outputLabel")}
            className="min-w-0 grow basis-full sm:basis-0 bg-surface border border-line-strong rounded px-3 py-3 text-text font-mono text-lg"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="shrink-0 p-3 border border-line-strong hover:bg-surface text-text-muted rounded transition-colors"
            aria-label={showPassword ? t("password.hidePassword") : t("password.showPassword")}
          >
            <Icon name={showPassword ? "eye-off" : "eye"} />
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="grow sm:grow-0 px-4 py-3 bg-primary text-on-primary hover:opacity-90 min-h-target rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="refresh" className="mr-2" />
            {t("password.generate")}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!password}
            className={`shrink-0 p-3 rounded transition-colors ${
              copied
                ? "bg-success text-on-primary"
                : "border border-line-strong hover:bg-surface text-text-muted"
            }`}
            aria-label={copied ? t("password.copied") : t("password.copyPassword")}
          >
            <Icon name={copied ? "check" : "copy"} />
          </button>
        </div>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-4">
        <h3 className="text-text font-medium">{t("password.options")}</h3>

        {/* Length Slider */}
        <div className="flex items-center gap-4">
          <label htmlFor={lengthId} className="text-text-muted w-24">
            {t("password.length")}
          </label>
          <input
            id={lengthId}
            type="range"
            min={PASSWORD_LENGTH_MIN}
            max={PASSWORD_LENGTH_MAX}
            value={options.length}
            onChange={(e) => handleOptionChange("length", parseInt(e.target.value))}
            className="flex-1 h-2 bg-surface rounded appearance-none cursor-pointer"
          />
          <span className="text-text font-mono w-12 text-right">{options.length}</span>
        </div>

        {/* Checkboxes */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2 text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeUppercase}
              onChange={(e) => handleOptionChange("includeUppercase", e.target.checked)}
              className="w-4 h-4 rounded bg-surface border-line-strong"
              aria-label={t("password.aria.uppercase")}
            />
            {t("password.charsetUppercase")}
          </label>
          <label className="flex items-center gap-2 text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeLowercase}
              onChange={(e) => handleOptionChange("includeLowercase", e.target.checked)}
              className="w-4 h-4 rounded bg-surface border-line-strong"
              aria-label={t("password.aria.lowercase")}
            />
            {t("password.charsetLowercase")}
          </label>
          <label className="flex items-center gap-2 text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeNumbers}
              onChange={(e) => handleOptionChange("includeNumbers", e.target.checked)}
              className="w-4 h-4 rounded bg-surface border-line-strong"
              aria-label={t("password.aria.numbers")}
            />
            {t("password.charsetNumbers")}
          </label>
          <label className="flex items-center gap-2 text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeSymbols}
              onChange={(e) => handleOptionChange("includeSymbols", e.target.checked)}
              className="w-4 h-4 rounded bg-surface border-line-strong"
              aria-label={t("password.aria.symbols")}
            />
            {t("password.charsetSymbols")}
          </label>
        </div>

        {!canGenerate && (
          <p role="alert" className="text-code-literal text-sm">
            {t("password.noCharset")}
          </p>
        )}
      </div>

      {/* Strength Indicator */}
      {password && strengthResult && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="text-text-muted">{t("password.strength")}</span>
            <div className="flex-1 h-2 bg-surface rounded overflow-hidden">
              <div
                className={`h-full ${getStrengthColor(strengthResult.strength)} transition-all`}
                style={{ width: `${strengthResult.strength}%` }}
              />
            </div>
            <span className="text-text font-medium">
              {t(`password.strengthLevels.${strengthResult.level}`)} ({strengthResult.strength}%)
            </span>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-text-muted text-sm">{t("password.history")}</h3>
          <div className="flex flex-wrap gap-2">
            {history.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleHistoryClick(entry.value)}
                // Masked chips all read "••••••••...": name them by position instead
                aria-label={
                  showPassword
                    ? undefined
                    : t("password.historyEntry", { position: index + 1, count: history.length })
                }
                className="px-3 py-1 border border-line-strong hover:bg-surface text-text-subtle text-sm font-mono rounded transition-colors truncate max-w-32"
                // The full value only goes in the tooltip while the password is shown
                title={showPassword ? entry.value : undefined}
              >
                {/* Masked like the field: the chip only shows a prefix while the password is shown */}
                {showPassword ? entry.value.slice(0, 8) : "••••••••"}...
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
