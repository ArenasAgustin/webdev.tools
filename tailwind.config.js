import plugin from "tailwindcss/plugin";

/**
 * Forest design tokens (see DESIGN.md). This file is the single declared source of the
 * palette; Monaco/canvas constants (forestTheme.ts, ogImage.ts) mirror it and are checked
 * by src/__tests__/theme/tokens.sync.test.ts.
 */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    // Radius is replaced (not extended): only none, sm, DEFAULT (4px) and full exist.
    borderRadius: {
      none: "0px",
      sm: "4px",
      DEFAULT: "4px",
      full: "9999px",
    },
    extend: {
      colors: {
        primary: "#d7f36b",
        "on-primary": "#12261e",
        background: "#12261e",
        surface: "#1a3329",
        "surface-sunken": "#0d1d17",
        line: "#2c4a3d",
        "line-strong": "#4a6b5c",
        text: "#e9f0e4",
        "text-muted": "#b9c9bd",
        "text-subtle": "#8fa898",
        code: "#d3ddd5",
        "code-key": "#d7f36b",
        "code-literal": "#f3b36b",
        success: "#9ee6d0",
        danger: "#ff8f80",
        focus: "#7fd4ff",
        overlay: "#06100c",
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Newsreader", "Georgia", "serif"],
        mono: ['"Red Hat Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        display: [
          "clamp(2.25rem, 8vw, 5.5rem)",
          { lineHeight: "0.9", letterSpacing: "-0.03em", fontWeight: "400" },
        ],
        title: ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "400" }],
        heading: ["1.25rem", { lineHeight: "1.3", fontWeight: "700" }],
        action: ["1rem", { lineHeight: "1.2" }],
        body: ["0.9375rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.4" }],
        // Named "mono" so it does not collide with the "code" color in text-code.
        mono: ["0.8125rem", { lineHeight: "1.7" }],
        quote: ["1.0625rem", { lineHeight: "1.4" }],
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "14px",
        lg: "22px",
        xl: "36px",
        gutter: "24px",
        margin: "48px",
        "margin-mobile": "16px",
        row: "52px",
        target: "44px",
      },
      transitionDuration: {
        DEFAULT: "150ms",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.15s ease-in",
      },
    },
  },
  plugins: [
    plugin(function ({ addComponents, theme }) {
      addComponents({
        ".fade-in": {
          animation: "fadeIn 0.15s ease-in",
        },
        ".scrollbar-thin": {
          "scrollbar-width": "thin",
          "scrollbar-color": `${theme("colors.line-strong")} transparent`,
          "&::-webkit-scrollbar": { width: "6px" },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            "background-color": theme("colors.line-strong"),
            "border-radius": "3px",
            border: "2px solid transparent",
            "background-clip": "content-box",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            "background-color": theme("colors.text-subtle"),
            "background-clip": "content-box",
          },
        },
      });
    }),
  ],
};
