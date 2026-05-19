import { cn } from "@/lib/utils";

interface EventTitleProps {
  children: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

const sizeClass = {
  h1: "text-2xl md:text-3xl",
  h2: "text-lg md:text-xl",
  h3: "text-base",
};

export function EventTitle({ children, as = "h1", className }: EventTitleProps) {
  const Tag = as;
  return (
    <Tag
      title={children}
      className={cn(
        "font-semibold tracking-tight text-text-primary break-words",
        sizeClass[as],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
