import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ToggleButtonGroup } from "@/components/common/ToggleButtonGroup";
import { loadSassDialect, saveSassDialect } from "@/services/storage";
import { SASS_DIALECT_LABELS, SASS_DIALECTS, type SassDialect } from "@/types/sass";
import { GenericPlayground } from "../GenericPlayground";
import { sassEngines } from "../engines/sass.engine";

const DIALECT_OPTIONS = SASS_DIALECTS.map((value) => ({
  value,
  label: SASS_DIALECT_LABELS[value],
}));

/**
 * Sass / Less Playground. Each dialect is its own engine (editor language, example, saved
 * input), so switching remounts the playground; the selector stays outside to keep focus.
 */
export function SassPlayground() {
  const { t } = useTranslation();
  const [dialect, setDialect] = useState<SassDialect>(loadSassDialect);

  const handleDialectChange = (next: SassDialect) => {
    setDialect(next);
    saveSassDialect(next);
  };

  return (
    <>
      <ToggleButtonGroup
        variant="segmented"
        options={DIALECT_OPTIONS}
        value={dialect}
        onChange={handleDialectChange}
        ariaLabel={t("sass.dialect")}
      />
      <GenericPlayground key={dialect} engine={sassEngines[dialect]} />
    </>
  );
}
