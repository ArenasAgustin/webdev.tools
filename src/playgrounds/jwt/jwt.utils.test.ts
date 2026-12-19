import { describe, expect, it } from "vitest";
import { encodeText } from "@/playgrounds/base64/base64.utils";
import { jwtConfig } from "./jwt.config";
import { decodeJwt, getClaimDate, getJwtStatus, JwtError } from "./jwt.utils";

const encode = (text: string) =>
  encodeText(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const HEADER = encode('{"alg":"HS256"}');
const tokenWith = (payload: string, signature = "c2ln") => `${HEADER}.${encode(payload)}.${signature}`;
const errorOf = (input: string) => {
  try {
    decodeJwt(input);
  } catch (error) {
    return error instanceof JwtError ? error.code : error;
  }
  return null;
};

describe("decodeJwt", () => {
  it("decodes the example, accents included", () => {
    const { header, payload, signature } = decodeJwt(jwtConfig.example);
    expect(header.value).toEqual({ alg: "HS256", typ: "JWT" });
    expect(payload.value).toMatchObject({ sub: "1234567890", name: "Ana Pérez" });
    expect(payload.text).toContain('\n  "name": "Ana Pérez"');
    expect(signature).not.toBe("");
  });

  it.each([
    ["a Bearer prefix", (token: string) => `Bearer ${token}`],
    ["a whole Authorization header", (token: string) => `Authorization: Bearer ${token}`],
    ["surrounding spaces and line breaks", (token: string) => `  ${token.replace(".", ".\n")}\n`],
  ])("accepts %s", (_, wrap) => {
    expect(decodeJwt(wrap(tokenWith('{"a":1}'))).payload.value).toEqual({ a: 1 });
  });

  it("decodes base64url characters", () => {
    const token = tokenWith('{"a":"???>>>~~~"}');
    expect(token).toMatch(/[-_]/);
    expect(decodeJwt(token).payload.value).toEqual({ a: "???>>>~~~" });
  });

  it("accepts an unsigned token", () => {
    expect(decodeJwt(tokenWith("{}", "")).signature).toBe("");
  });

  it("keeps the original text when reformatting would change the data", () => {
    const source = '{"id":12345678901234567890}';
    expect(decodeJwt(tokenWith(source)).payload.text).toBe(source);
  });

  it.each([
    ["plain text", "hello", "format"],
    ["two segments", `${HEADER}.${HEADER}`, "format"],
    ["an invalid signature", tokenWith("{}", "a*b"), "format"],
    ["an encrypted token", "a.b.c.d.e", "encrypted"],
    ["a header that is not base64url", `a*b.${HEADER}.c2ln`, "header"],
    ["a header that is not JSON", `${encode("nope")}.${HEADER}.c2ln`, "header"],
    ["an empty payload", `${HEADER}..c2ln`, "payload"],
    ["a payload that is not JSON", tokenWith("nope"), "payload"],
    ["a payload that is not an object", tokenWith("[1]"), "payload"],
  ])("rejects %s", (_, input, code) => {
    expect(errorOf(input)).toBe(code);
  });
});

describe("getJwtStatus", () => {
  const now = 1_000_000;
  it.each([
    ["valid before exp", { exp: 1001 }, "valid"],
    ["expired at exp", { exp: 1000 }, "expired"],
    ["not valid before nbf", { nbf: 1001, exp: 2000 }, "notYetValid"],
    ["valid at nbf", { nbf: 1000, exp: 2000 }, "valid"],
    ["without exp", { iat: 1 }, "noExpiration"],
    ["with an exp that is not a number", { exp: "1001" }, "invalidDates"],
    ["with an nbf out of range", { nbf: 1e300 }, "invalidDates"],
  ])("%s", (_, payload, status) => {
    expect(getJwtStatus(payload, now)).toBe(status);
  });
});

describe("getClaimDate", () => {
  it("reads seconds since the epoch", () => {
    expect(getClaimDate({ exp: 4102444800 }, "exp")?.toISOString()).toBe("2100-01-01T00:00:00.000Z");
    expect(getClaimDate({}, "exp")).toBeNull();
  });
});
