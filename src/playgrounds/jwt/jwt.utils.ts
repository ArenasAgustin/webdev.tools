import { decodeText } from "@/playgrounds/base64/base64.utils";
import { detectJsonLoss } from "@/services/json/lossDetection";

export type JwtErrorCode = "format" | "encrypted" | "header" | "payload";

export class JwtError extends Error {
  readonly code: JwtErrorCode;

  constructor(code: JwtErrorCode) {
    super(code);
    this.name = "JwtError";
    this.code = code;
  }
}

type JsonObject = Record<string, unknown>;

interface JwtSection {
  value: JsonObject;
  /** Indented JSON, or the original text when reformatting it would change the data. */
  text: string;
}

export interface DecodedJwt {
  header: JwtSection;
  payload: JwtSection;
  /** Base64url signature; empty in an unsigned token. */
  signature: string;
}

const BASE64URL = /^[\w-]+$/;

function decodeSection(segment: string, code: JwtErrorCode): JwtSection {
  if (!BASE64URL.test(segment)) throw new JwtError(code);
  let source: string;
  let value: unknown;
  try {
    source = decodeText(segment);
    value = JSON.parse(source);
  } catch {
    throw new JwtError(code);
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new JwtError(code);

  const { precisionLoss, duplicateKeys } = detectJsonLoss(source);
  return {
    value: value as JsonObject,
    text: precisionLoss || duplicateKeys ? source : JSON.stringify(value, null, 2),
  };
}

/**
 * Decode a signed (JWS) token. Accepts a pasted `Authorization` header value and line
 * breaks inside the token. The signature is never verified.
 */
export function decodeJwt(input: string): DecodedJwt {
  const token = input
    .trim()
    .replace(/^(?:Authorization:\s*)?Bearer\s+/i, "")
    .replace(/\s+/g, "");
  const segments = token.split(".");
  if (segments.length === 5) throw new JwtError("encrypted");
  if (segments.length !== 3) throw new JwtError("format");

  const [header, payload, signature] = segments;
  if (signature && !BASE64URL.test(signature)) throw new JwtError("format");
  return {
    header: decodeSection(header, "header"),
    payload: decodeSection(payload, "payload"),
    signature,
  };
}

export const TIME_CLAIMS = ["iat", "nbf", "exp", "auth_time"] as const;
export type TimeClaim = (typeof TIME_CLAIMS)[number];

/** The date of a time claim (seconds since the epoch), or null when missing or not a date. */
export function getClaimDate(payload: JsonObject, claim: TimeClaim): Date | null {
  const seconds = payload[claim];
  if (typeof seconds !== "number") return null;
  const date = new Date(seconds * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type JwtStatus = "expired" | "notYetValid" | "valid" | "noExpiration" | "invalidDates";

/** Validity according to the token's own dates (RFC 7519: `exp` itself is already expired). */
export function getJwtStatus(payload: JsonObject, now: number): JwtStatus {
  const exp = getClaimDate(payload, "exp");
  const nbf = getClaimDate(payload, "nbf");
  if ((payload.exp !== undefined && !exp) || (payload.nbf !== undefined && !nbf)) {
    return "invalidDates";
  }
  if (exp && now >= exp.getTime()) return "expired";
  if (nbf && now < nbf.getTime()) return "notYetValid";
  return exp ? "valid" : "noExpiration";
}
