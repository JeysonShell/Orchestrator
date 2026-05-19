import { useState } from "react";
import { Check, Copy, Download, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResultActionsProps {
  filename: string;
  content: string | null;
  disabled?: boolean;
  className?: string;
}

export function ResultActions({
  filename,
  content,
  disabled = false,
  className,
}: ResultActionsProps) {
  const [copied, setCopied] = useState(false);
  const [telegramNotice, setTelegramNotice] = useState(false);

  const isDisabled = disabled || !content?.trim();

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleTelegram = () => {
    if (isDisabled) return;
    setTelegramNotice(true);
    window.setTimeout(() => setTelegramNotice(false), 3000);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isDisabled}
        onClick={handleDownload}
      >
        <Download className="h-4 w-4" />
        Скачать
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isDisabled}
        onClick={handleCopy}
      >
        {copied ? (
          <Check className="h-4 w-4 text-success" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
        {copied ? "Скопировано" : "Копировать"}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isDisabled}
        onClick={handleTelegram}
      >
        <Send className="h-4 w-4" />
        Отправить в Telegram
      </Button>
      {telegramNotice ? (
        <span className="text-xs text-text-secondary">
          Подключите Telegram в настройках
        </span>
      ) : null}
    </div>
  );
}
