import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  size?: "lg" | "md";
};

export function SectionHeader({
  title,
  subtitle,
  actions,
  className,
  size = "lg",
}: SectionHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between", className)}>
      <div className={cn("space-y-1 min-w-0")}>
        <h1
          className={cn(
            "font-semibold tracking-tight truncate",
            size === "lg" ? "text-2xl" : "text-xl"
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
