import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Loader2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const statusPillVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-surface-alt text-text-secondary ring-border",
        primary: "bg-primary/10 text-primary ring-primary/20",
        success: "bg-success/10 text-success ring-success/20",
        warning: "bg-warning/10 text-warning ring-warning/20",
        error: "bg-error/10 text-error ring-error/20",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

interface StatusPillProps extends VariantProps<typeof statusPillVariants> {
  label: string;
  icon?: LucideIcon;
  spinIcon?: boolean;
  className?: string;
}

export function StatusPill({
  label,
  icon: Icon,
  tone,
  spinIcon = false,
  className,
}: StatusPillProps) {
  return (
    <span className={cn(statusPillVariants({ tone }), className)}>
      {Icon ? (
        <Icon
          className={cn("h-3.5 w-3.5 shrink-0", spinIcon && "animate-spin")}
          aria-hidden
        />
      ) : null}
      {label}
    </span>
  );
}

export const statusIcons = {
  success: CheckCircle2,
  running: Loader2,
  error: XCircle,
  partial: AlertTriangle,
  idle: Circle,
} as const;
