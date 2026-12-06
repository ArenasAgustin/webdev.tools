import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";

interface InputActionsProps {
  onClearInput: () => void;
  onLoadExample: () => void;
  onDownloadInput: () => void;
  onExpand: () => void;
  onUseInputAsOutput?: () => void;
  onImportFile?: (file: File) => void;
  acceptExtensions?: string;
}

export function InputActions({
  onClearInput,
  onLoadExample,
  onDownloadInput,
  onExpand,
  onUseInputAsOutput,
  onImportFile,
  acceptExtensions,
}: InputActionsProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button
        variant="danger"
        onClick={onClearInput}
        aria-label={t("actions.clearInput")}
        title={t("common.clear")}
      >
        <Icon name="trash" />
      </Button>
      <Button
        variant="secondary"
        onClick={onLoadExample}
        aria-label={t("actions.loadExample")}
        title={t("common.example")}
      >
        <Icon name="file-import" />
      </Button>
      {onImportFile && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptExtensions}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportFile(file);
              e.target.value = "";
            }}
          />
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            aria-label={t("actions.importFile")}
            title={t("common.open")}
          >
            <Icon name="folder-open" />
          </Button>
        </>
      )}
      <Button
        variant="secondary"
        onClick={onDownloadInput}
        aria-label={t("actions.downloadInput")}
        title={t("common.download")}
      >
        <Icon name="download" />
      </Button>
      {onUseInputAsOutput && (
        <Button
          variant="secondary"
          onClick={onUseInputAsOutput}
          aria-label={t("actions.useInputAsOutput")}
          title={t("actions.useInputAsOutput")}
        >
          <Icon name="arrow-right" />
        </Button>
      )}
      <Button
        variant="secondary"
        onClick={onExpand}
        aria-label={t("actions.expandEditor")}
        title={t("actions.expandEditor")}
      >
        <Icon name="expand" />
      </Button>
    </>
  );
}
