import type { PlaygroundConfig } from "@/types/playground";

/** Signed with a throwaway secret; it expires in 2100, so the example always shows as valid. */
const EXAMPLE_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFuYSBQw6lyZXoiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6NDEwMjQ0NDgwMH0.bD9qd3y4KdCT_nn8519qdQchWpqs90kTKh21WOBsWPA";

export const jwtConfig: PlaygroundConfig = {
  id: "jwt",
  name: { es: "JWT Decoder", en: "JWT Decoder" },
  icon: "asterisk",
  description: {
    es: "Decodificar tokens JWT: header, payload, fechas y vencimiento, sin que salgan de tu equipo",
    en: "Decode JWT tokens: header, payload, dates and expiration, without leaving your device",
  },
  language: "text",
  example: EXAMPLE_TOKEN,
  keywords: ["jwt", "jwt decoder", "json web token", "decode jwt", "bearer token", "jwt expiration"],
};
