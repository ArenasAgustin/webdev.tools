/**
 * i18n key for the empty output panel hint, naming only the actions the
 * playground actually offers (format is always available).
 */
export function outputIdleKey({
  hasMinify,
  hasExecute,
  executeLabelKey,
}: {
  hasMinify: boolean;
  hasExecute: boolean;
  executeLabelKey?: string;
}): string {
  if (hasExecute && executeLabelKey === "actions.compile") return "editor.outputIdleCompile";
  if (hasMinify && hasExecute) return "editor.outputIdle";
  if (hasExecute) return "editor.outputIdleFormatRun";
  if (hasMinify) return "editor.outputIdleFormatMinify";
  return "editor.outputIdleFormat";
}
