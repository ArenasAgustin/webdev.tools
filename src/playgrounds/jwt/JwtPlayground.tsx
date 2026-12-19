import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/common/Icon";
import { getRelativeTime } from "@/playgrounds/timestamp/timestamp.utils";
import { useClipboardCopy } from "@/hooks/useClipboardCopy";
import { useRegisterCommands } from "@/hooks/useRegisterCommands";
import { useToast } from "@/hooks/useToast";
import type { Command } from "@/types/command";
import { cn } from "@/utils/cn";
import { jwtConfig } from "./jwt.config";
import {
  decodeJwt,
  getClaimDate,
  getJwtStatus,
  JwtError,
  TIME_CLAIMS,
  type DecodedJwt,
  type JwtErrorCode,
  type JwtStatus,
} from "./jwt.utils";

type JwtResult = { ok: true; value: DecodedJwt | null } | { ok: false; code: JwtErrorCode };

const ERROR_KEYS: Record<JwtErrorCode, string> = {
  format: "jwt.errorFormat",
  encrypted: "jwt.errorEncrypted",
  header: "jwt.errorHeader",
  payload: "jwt.errorPayload",
};

const STATUS_KEYS: Record<JwtStatus, string> = {
  valid: "jwt.statusValid",
  expired: "jwt.statusExpired",
  notYetValid: "jwt.statusNotYetValid",
  noExpiration: "jwt.statusNoExpiration",
  invalidDates: "jwt.statusInvalidDates",
};

const CLAIM_KEYS: Record<(typeof TIME_CLAIMS)[number], string> = {
  iat: "jwt.claimIat",
  nbf: "jwt.claimNbf",
  exp: "jwt.claimExp",
  auth_time: "jwt.claimAuthTime",
};

const TEXTAREA_CLASS =
  "w-full bg-surface border border-line-strong rounded px-3 py-2 text-text font-mono resize-none";
const ACTION_BUTTON_CLASS =
  "px-3 py-1 border border-line-strong hover:bg-surface text-text-muted rounded text-sm transition-colors disabled:opacity-50";

/** How often the status and relative dates are refreshed, in ms. */
const TICK_MS = 1000;

export function JwtPlayground() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? i18n.language) === "es" ? "es" : "en";
  // A token is a credential: it is never persisted.
  const [input, setInput] = useState(jwtConfig.example);
  const deferredInput = useDeferredValue(input);
  const { copy } = useClipboardCopy();
  const toast = useToast();

  const result = useMemo<JwtResult>(() => {
    if (!deferredInput.trim()) return { ok: true, value: null };
    try {
      return { ok: true, value: decodeJwt(deferredInput) };
    } catch (error) {
      if (error instanceof JwtError) return { ok: false, code: error.code };
      throw error;
    }
  }, [deferredInput]);
  const token = result.ok ? result.value : null;
  const payload = token?.payload.value;

  const hasDates = payload !== undefined && TIME_CLAIMS.some((claim) => claim in payload);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!hasDates) return;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, [hasDates]);

  const copyText = useCallback(
    async (text: string) => {
      if (await copy(text)) toast.success(t("jwt.copied"));
      else toast.error(t("jwt.copyError"));
    },
    [copy, toast, t],
  );
  const payloadText = token?.payload.text;
  const handleClear = useCallback(() => setInput(""), []);

  const commands = useMemo<readonly Command[]>(
    () => [
      {
        id: "action:copy-output",
        group: "actions",
        label: t("jwt.copyPayload"),
        icon: "copy",
        disabled: !payloadText,
        run: () => void (payloadText && copyText(payloadText)),
      },
      {
        id: "action:clear-input",
        group: "actions",
        label: t("actions.clearInput"),
        icon: "clean",
        run: handleClear,
      },
    ],
    [t, payloadText, copyText, handleClear],
  );
  useRegisterCommands("jwt", commands);

  const status = payload ? getJwtStatus(payload, now) : null;
  const isRejected = status === "expired" || status === "notYetValid" || status === "invalidDates";
  const claims = payload
    ? TIME_CLAIMS.flatMap((claim) => {
        const date = getClaimDate(payload, claim);
        return date ? [{ claim, date }] : [];
      })
    : [];

  return (
    <div className="flex flex-1 min-h-0 overflow-y-auto flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="jwt-input" className="text-text-muted font-medium">
            {t("jwt.inputLabel")}
          </label>
          <button type="button" onClick={handleClear} className={ACTION_BUTTON_CLASS}>
            <Icon name="clean" className="mr-1" />
            {t("jwt.clear")}
          </button>
        </div>
        <textarea
          id="jwt-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t("jwt.inputPlaceholder")}
          aria-invalid={!result.ok}
          aria-describedby={result.ok ? "jwt-privacy" : "jwt-error jwt-privacy"}
          className={cn(TEXTAREA_CLASS, "h-32 break-all")}
          spellCheck={false}
          autoComplete="off"
        />
        <p id="jwt-privacy" className="text-sm text-text-subtle">
          {t("jwt.privacy")}
        </p>
      </div>

      {!result.ok && (
        <p id="jwt-error" role="alert" className="text-danger text-sm">
          {t(ERROR_KEYS[result.code])}
        </p>
      )}

      {token && status && (
        <>
          <div className="flex flex-col gap-1">
            <p role="status" className={cn("font-medium", isRejected ? "text-danger" : "text-text")}>
              <Icon name={isRejected ? "warning" : "check-circle"} className="mr-2" />
              {t(STATUS_KEYS[status])}
            </p>
            <p className="text-sm text-text-muted">
              {t(token.signature ? "jwt.signatureNotVerified" : "jwt.unsigned")}
            </p>
          </div>

          {claims.length > 0 && (
            <dl className="grid grid-cols-1 gap-x-lg gap-y-1 sm:grid-cols-[max-content_1fr]">
              {claims.map(({ claim, date }) => (
                <div key={claim} className="contents">
                  <dt className="text-text-muted">
                    {t(CLAIM_KEYS[claim])} <code className="text-text-subtle">{claim}</code>
                  </dt>
                  <dd className="text-text">
                    <time dateTime={date.toISOString()}>
                      {date.toLocaleString(lang === "en" ? "en-GB" : "es-ES", {
                        dateStyle: "medium",
                        timeStyle: "long",
                      })}
                    </time>{" "}
                    <span className="text-text-subtle">({getRelativeTime(date, lang, now)})</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {(["header", "payload"] as const).map((section) => (
              <div key={section} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted font-medium">{t(`jwt.${section}`)}</span>
                  <button
                    type="button"
                    onClick={() => void copyText(token[section].text)}
                    aria-label={t(section === "header" ? "jwt.copyHeader" : "jwt.copyPayload")}
                    className={ACTION_BUTTON_CLASS}
                  >
                    <Icon name="copy" className="mr-1" />
                    {t("jwt.copy")}
                  </button>
                </div>
                <textarea
                  value={token[section].text}
                  readOnly
                  aria-label={t(`jwt.${section}`)}
                  className={cn(TEXTAREA_CLASS, "h-64")}
                  spellCheck={false}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
