/**
 * LocalStorage Service
 * Centralized service for persistent storage operations
 */

import type { JsonToolsConfig } from "@/types/json";
import type { JsToolsConfig } from "@/types/js";
import type { HtmlToolsConfig } from "@/types/html";
import type { PhpToolsConfig } from "@/types/php";
import type { CssToolsConfig } from "@/types/css";
import type { SqlToolsConfig } from "@/types/sql";
import { SASS_DIALECTS, type SassDialect, type SassToolsConfig } from "@/types/sass";

const getStorage = (): Storage | null => {
  if (typeof window !== "undefined" && window.localStorage) {
    const storage = window.localStorage;
    if (
      typeof storage.getItem === "function" &&
      typeof storage.setItem === "function" &&
      typeof storage.removeItem === "function" &&
      typeof storage.clear === "function"
    ) {
      return storage;
    }
  }

  return null;
};

/**
 * Storage keys constants
 */
export const STORAGE_KEYS = {
  JSON_TOOLS_CONFIG: "jsonToolsConfig",
  JS_TOOLS_CONFIG: "jsToolsConfig",
  HTML_TOOLS_CONFIG: "htmlToolsConfig",
  CSS_TOOLS_CONFIG: "cssToolsConfig",
  PHP_TOOLS_CONFIG: "phpToolsConfig",
  LAST_PHP: "lastPhp",
  LAST_JSON: "lastJson",
  LAST_JS: "lastJs",
  LAST_HTML: "lastHtml",
  LAST_CSS: "lastCss",
  JSONPATH_HISTORY: "jsonPathHistory",
  PWA_INSTALL_DISMISSED: "pwaInstallDismissed",
  LAST_SQL: "lastSql",
  SQL_TOOLS_CONFIG: "sqlToolsConfig",
  LAST_SCSS: "lastScss",
  LAST_SASS: "lastSass",
  LAST_LESS: "lastLess",
  SASS_DIALECT: "sassDialect",
  SASS_TOOLS_CONFIG: "sassToolsConfig",
  TIMESTAMP_INPUT: "timestampInput",
  TIMESTAMP_TIMEZONE: "timestampTimezone",
  COLORS_INPUT: "colorsInput",
  HASH_TEXT_INPUT: "hashTextInput",
  HASH_OUTPUT_CASE: "hashOutputCase",
  HASH_INPUT_MODE: "hashInputMode",
  PASSWORD_OPTIONS: "passwordOptions",
  BASE64_INPUT_MODE: "base64InputMode",
  BASE64_INPUT: "base64Input",
  BASE64_MODE: "base64Mode",
  BASE64_OPTIONS: "base64Options",
  URL_MODE: "urlMode",
  URL_VARIANT: "urlVariant",
  URL_INPUT: "urlInput",
  URL_OPTIONS: "urlOptions",
} as const;

/**
 * Generic localStorage getter with type safety and error handling
 */
export function getItem<T>(key: string, defaultValue?: T): T | null {
  try {
    const storage = getStorage();
    if (!storage) return defaultValue ?? null;

    const item = storage.getItem(key);
    if (item === null) {
      return defaultValue ?? null;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue ?? null;
  }
}

/**
 * Generic localStorage setter with error handling
 */
export function setItem<T>(key: string, value: T): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;

    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
    // The write failed (typically QuotaExceededError). Keep the previous value: the
    // quota is shared, so another tool's large input can make any key fail, and
    // deleting this one would silently lose data the user never asked to drop.
    // Callers report the failure (see usePersistedState) instead.
    return false;
  }
}

/**
 * Remove item from localStorage
 */
export function removeItem(key: string): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;

    storage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error);
    return false;
  }
}

/**
 * Clear all localStorage
 */
export function clearAll(): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;

    storage.clear();
    return true;
  } catch (error) {
    console.error("Error clearing localStorage:", error);
    return false;
  }
}

/** Whether `error` is the browser refusing a write because the storage quota is full. */
function isQuotaExceeded(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")
  );
}

/**
 * Check if localStorage is available. A full storage still counts as available:
 * it exists and works, it just cannot take more data right now.
 */
export function isAvailable(): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;

    const testKey = "__storage_test__";
    storage.setItem(testKey, "test");
    storage.removeItem(testKey);
    return true;
  } catch (error) {
    return isQuotaExceeded(error);
  }
}

// ============================================
// Specific storage functions for JSON Tools
// ============================================

/**
 * Load tools configuration from localStorage
 */
export function loadJsonToolsConfig(): Partial<JsonToolsConfig> | null {
  return getItem<Partial<JsonToolsConfig>>(STORAGE_KEYS.JSON_TOOLS_CONFIG);
}

/**
 * Save tools configuration to localStorage
 */
export function saveJsonToolsConfig(config: Partial<JsonToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.JSON_TOOLS_CONFIG, config);
}

/**
 * Remove tools configuration from localStorage
 */
export function removeJsonToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.JSON_TOOLS_CONFIG);
}

/**
 * Load JS tools configuration from localStorage
 */
export function loadJsToolsConfig(): Partial<JsToolsConfig> | null {
  return getItem<Partial<JsToolsConfig>>(STORAGE_KEYS.JS_TOOLS_CONFIG);
}

/**
 * Save JS tools configuration to localStorage
 */
export function saveJsToolsConfig(config: Partial<JsToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.JS_TOOLS_CONFIG, config);
}

/**
 * Remove JS tools configuration from localStorage
 */
export function removeJsToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.JS_TOOLS_CONFIG);
}

/**
 * Load HTML tools configuration from localStorage
 */
export function loadHtmlToolsConfig(): Partial<HtmlToolsConfig> | null {
  return getItem<Partial<HtmlToolsConfig>>(STORAGE_KEYS.HTML_TOOLS_CONFIG);
}

/**
 * Save HTML tools configuration to localStorage
 */
export function saveHtmlToolsConfig(config: Partial<HtmlToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.HTML_TOOLS_CONFIG, config);
}

/**
 * Remove HTML tools configuration from localStorage
 */
export function removeHtmlToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.HTML_TOOLS_CONFIG);
}

/**
 * Load CSS tools configuration from localStorage
 */
export function loadCssToolsConfig(): Partial<CssToolsConfig> | null {
  return getItem<Partial<CssToolsConfig>>(STORAGE_KEYS.CSS_TOOLS_CONFIG);
}

/**
 * Save CSS tools configuration to localStorage
 */
export function saveCssToolsConfig(config: Partial<CssToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.CSS_TOOLS_CONFIG, config);
}

/**
 * Remove CSS tools configuration from localStorage
 */
export function removeCssToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.CSS_TOOLS_CONFIG);
}

// ============================================
// Generic Last Input functions (internal)
// ============================================

const loadLastInput = (key: string, errorName: string): string => {
  try {
    const storage = getStorage();
    if (!storage) return "";
    const item = storage.getItem(key);
    return item ?? "";
  } catch (error) {
    console.error(`Error loading last ${errorName}:`, error);
    return "";
  }
};

const saveLastInput = (key: string, errorName: string, value: string): boolean => {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch (error) {
    console.error(`Error saving last ${errorName}:`, error);
    return false;
  }
};

// ============================================
// Last Input functions for each playground
// ============================================

/** Load last JSON input from localStorage */
export const loadLastJson = () => loadLastInput(STORAGE_KEYS.LAST_JSON, "JSON");

/** Save last JSON input to localStorage */
export const saveLastJson = (value: string) => saveLastInput(STORAGE_KEYS.LAST_JSON, "JSON", value);

/** Remove last JSON from localStorage */
export const removeLastJson = () => removeItem(STORAGE_KEYS.LAST_JSON);

/** Load last JS input from localStorage */
export const loadLastJs = () => loadLastInput(STORAGE_KEYS.LAST_JS, "JS");

/** Save last JS input to localStorage */
export const saveLastJs = (value: string) => saveLastInput(STORAGE_KEYS.LAST_JS, "JS", value);

/** Remove last JS from localStorage */
export const removeLastJs = () => removeItem(STORAGE_KEYS.LAST_JS);

/** Load last HTML input from localStorage */
export const loadLastHtml = () => loadLastInput(STORAGE_KEYS.LAST_HTML, "HTML");

/** Save last HTML input to localStorage */
export const saveLastHtml = (value: string) => saveLastInput(STORAGE_KEYS.LAST_HTML, "HTML", value);

/** Remove last HTML from localStorage */
export const removeLastHtml = () => removeItem(STORAGE_KEYS.LAST_HTML);

/** Load last CSS input from localStorage */
export const loadLastCss = () => loadLastInput(STORAGE_KEYS.LAST_CSS, "CSS");

/** Save last CSS input to localStorage */
export const saveLastCss = (value: string) => saveLastInput(STORAGE_KEYS.LAST_CSS, "CSS", value);

/** Remove last CSS from localStorage */
export const removeLastCss = () => removeItem(STORAGE_KEYS.LAST_CSS);

/** Load PHP tools configuration from localStorage */
export function loadPhpToolsConfig(): Partial<PhpToolsConfig> | null {
  return getItem<Partial<PhpToolsConfig>>(STORAGE_KEYS.PHP_TOOLS_CONFIG);
}

/** Save PHP tools configuration to localStorage */
export function savePhpToolsConfig(config: Partial<PhpToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.PHP_TOOLS_CONFIG, config);
}

/** Remove PHP tools configuration from localStorage */
export function removePhpToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.PHP_TOOLS_CONFIG);
}

/** Load last PHP input from localStorage */
export const loadLastPhp = () => loadLastInput(STORAGE_KEYS.LAST_PHP, "PHP");

/** Save last PHP input to localStorage */
export const saveLastPhp = (value: string) => saveLastInput(STORAGE_KEYS.LAST_PHP, "PHP", value);

/** Remove last PHP from localStorage */
export const removeLastPhp = () => removeItem(STORAGE_KEYS.LAST_PHP);

// ============================================
// SQL Playground storage helpers
// ============================================

/** Maximum buffer size (1MB) before skipping localStorage write to avoid quota errors */
const SQL_BUFFER_CAP_BYTES = 1_048_576; // 1MB

/** Load last SQL input from localStorage */
export const loadLastSql = () => loadLastInput(STORAGE_KEYS.LAST_SQL, "SQL");

/** Save last SQL input to localStorage (capped at 1MB) */
export const saveLastSql = (value: string): boolean => {
  if (new TextEncoder().encode(value).length > SQL_BUFFER_CAP_BYTES) {
    return false;
  }
  return saveLastInput(STORAGE_KEYS.LAST_SQL, "SQL", value);
};

/** Remove last SQL from localStorage */
export const removeLastSql = () => removeItem(STORAGE_KEYS.LAST_SQL);

/** Load SQL tools configuration from localStorage */
export function loadSqlToolsConfig(): Partial<SqlToolsConfig> | null {
  return getItem<Partial<SqlToolsConfig>>(STORAGE_KEYS.SQL_TOOLS_CONFIG);
}

/** Save SQL tools configuration to localStorage */
export function saveSqlToolsConfig(config: Partial<SqlToolsConfig>): boolean {
  return setItem(STORAGE_KEYS.SQL_TOOLS_CONFIG, config);
}

/** Remove SQL tools configuration from localStorage */
export function removeSqlToolsConfig(): boolean {
  return removeItem(STORAGE_KEYS.SQL_TOOLS_CONFIG);
}

// ============================================
// Sass / Less Playground storage helpers
// ============================================

const LAST_SASS_KEYS: Record<SassDialect, string> = {
  scss: STORAGE_KEYS.LAST_SCSS,
  sass: STORAGE_KEYS.LAST_SASS,
  less: STORAGE_KEYS.LAST_LESS,
};

/** Load the last input of a dialect from localStorage */
export const loadLastSass = (dialect: SassDialect) =>
  loadLastInput(LAST_SASS_KEYS[dialect], dialect);

/** Save the last input of a dialect to localStorage */
export const saveLastSass = (dialect: SassDialect, value: string): boolean =>
  saveLastInput(LAST_SASS_KEYS[dialect], dialect, value);

/** Load the selected dialect; SCSS when nothing valid is stored */
export function loadSassDialect(): SassDialect {
  const saved = getItem<SassDialect>(STORAGE_KEYS.SASS_DIALECT);
  return saved && SASS_DIALECTS.includes(saved) ? saved : "scss";
}

/** Save the selected dialect to localStorage */
export const saveSassDialect = (dialect: SassDialect): boolean =>
  setItem(STORAGE_KEYS.SASS_DIALECT, dialect);

/** Load Sass / Less tools configuration from localStorage */
export const loadSassToolsConfig = () =>
  getItem<Partial<SassToolsConfig>>(STORAGE_KEYS.SASS_TOOLS_CONFIG);

/** Save Sass / Less tools configuration to localStorage */
export const saveSassToolsConfig = (config: Partial<SassToolsConfig>): boolean =>
  setItem(STORAGE_KEYS.SASS_TOOLS_CONFIG, config);

/** Remove Sass / Less tools configuration from localStorage */
export const removeSassToolsConfig = (): boolean => removeItem(STORAGE_KEYS.SASS_TOOLS_CONFIG);
