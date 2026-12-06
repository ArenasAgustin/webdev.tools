import { Modal } from "./Modal";
import { Card } from "./Card";
import { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { IconName } from "@/components/common/Icon";

export interface TipItem {
  id: string;
  category: string;
  categoryIcon?: IconName;
  items: {
    code: string;
    description: string;
  }[];
}

export interface QuickExample {
  code: string;
  label: string;
  description: string;
}

interface TipsModalProps {
  isOpen: boolean;
  title: string;
  icon: IconName;
  tips: TipItem[];
  quickExamples?: QuickExample[];
  onClose: () => void;
  onTryExample: (code: string) => void;
}

export const TipsModal = memo(function TipsModal({
  isOpen,
  title,
  icon,
  tips,
  quickExamples = [],
  onClose,
  onTryExample,
}: TipsModalProps) {
  const { t } = useTranslation();
  const renderedTips = useMemo(
    () =>
      tips.map((tip) => {
        return (
          <Card
            key={tip.id}
            title={tip.category}
            icon={tip.categoryIcon}
            className="bg-surface-sunken"
            headerClassName="text-text"
          >
            <ul className="space-y-1 text-text-muted">
              {tip.items.map((item) => (
                <li key={item.code}>
                  <code className="bg-background px-1 rounded font-mono text-code-literal">
                    {item.code}
                  </code>{" "}
                  - {item.description}
                </li>
              ))}
            </ul>
          </Card>
        );
      }),
    [tips],
  );

  const renderedQuickExamples = useMemo(
    () =>
      quickExamples.length > 0 ? (
        <Card
          title={t("tips.quickExamples")}
          icon="magic"
          className="bg-surface-sunken"
          headerClassName="text-text"
        >
          <div className="grid grid-cols-2 gap-2">
            {quickExamples.map((example) => (
              <button
                key={example.code}
                onClick={() => onTryExample(example.code)}
                className="min-h-target p-2 border border-line-strong hover:bg-surface rounded text-text-muted text-left text-label transition-colors"
              >
                <code className="font-mono text-code-literal">{example.label}</code>
                <div className="text-text-subtle mt-1 text-label">{example.description}</div>
              </button>
            ))}
          </div>
        </Card>
      ) : null,
    [t, quickExamples, onTryExample],
  );

  return (
    <Modal isOpen={isOpen} title={title} icon={icon} onClose={onClose}>
      <div className="space-y-4 text-label max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin">
        {renderedTips}
        {renderedQuickExamples}
      </div>
    </Modal>
  );
});
