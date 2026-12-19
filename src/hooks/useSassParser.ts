import { useAsyncValidator, type ValidationState } from "@/hooks/useAsyncValidator";
import { translate } from "@/i18n/translate";
import { compileSassAsync } from "@/services/sass/worker";
import { SASS_DIALECT_LABELS, type SassDialect } from "@/types/sass";

// Compiling is the only check that finds undefined variables and mixins.
const validate = (dialect: SassDialect) => async (source: string) => {
  const result = await compileSassAsync(source, dialect);
  return result.ok ? { ok: true } : { ok: false, error: result.error.message };
};

const VALIDATORS = {
  scss: validate("scss"),
  sass: validate("sass"),
  less: validate("less"),
} satisfies Record<SassDialect, ReturnType<typeof validate>>;

export function useSassParser(input: string, dialect: SassDialect): ValidationState {
  return useAsyncValidator(
    input,
    VALIDATORS[dialect],
    translate("editor.invalidLabel", { language: SASS_DIALECT_LABELS[dialect] }),
    { prefixed: true },
  );
}
