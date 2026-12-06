import { useTranslation } from "react-i18next";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";

interface OutputActionsProps {
  onCopyOutput: () => void;
  onDownloadOutput: () => void;
  onExpand: () => void;
  onUseOutputAsInput?: () => void;
}

export function OutputActions({
  onCopyOutput,
  onDownloadOutput,
  onExpand,
  onUseOutputAsInput,
}: OutputActionsProps) {
  const { t } = useTranslation();
  return (
    <>
      <Button
        variant="link"
        onClick={onCopyOutput}
        aria-label={t("actions.copyResult")}
        title={t("common.copy")}
      >
        <Icon name="copy" />
      </Button>
      <Button
        variant="link"
        onClick={onDownloadOutput}
        aria-label={t("actions.downloadResult")}
        title={t("common.download")}
      >
        <Icon name="download" />
      </Button>
      {onUseOutputAsInput && (
        <Button
          variant="link"
          onClick={onUseOutputAsInput}
          aria-label={t("actions.useOutputAsInput")}
          title={t("actions.useOutputAsInput")}
        >
          <Icon name="arrow-left" />
        </Button>
      )}
      <Button
        variant="link"
        onClick={onExpand}
        aria-label={t("actions.expandEditor")}
        title={t("actions.expandEditor")}
      >
        <Icon name="expand" />
      </Button>
    </>
  );
}
