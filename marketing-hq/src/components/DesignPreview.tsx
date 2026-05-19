import { ExternalLink, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DesignPreviewProps {
  imageUrl: string;
  alt: string;
}

export function DesignPreview({ imageUrl, alt }: DesignPreviewProps) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface-alt/50 p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
        <ImageIcon className="h-4 w-4 text-primary" aria-hidden />
        Баннер 1024×1024
      </div>
      <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-border bg-surface">
        <img
          src={imageUrl}
          alt={alt}
          width={1024}
          height={1024}
          className="aspect-square w-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-text-secondary">URL изображения</p>
        <p className="break-all rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-text-primary">
          {imageUrl}
        </p>
      </div>
      <Button variant="outline" size="sm" asChild>
        <a href={imageUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="h-4 w-4" />
          Открыть изображение
        </a>
      </Button>
    </div>
  );
}
