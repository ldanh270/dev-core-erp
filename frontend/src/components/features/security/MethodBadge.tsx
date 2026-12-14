import { cn } from "@/lib/utils"

const BADGE_STYLES_MAP = new Map<string, string>([
  ["GET", "bg-success/15 text-success border-success/30"],
  ["POST", "bg-warning/15 text-warning border-warning/30"],
  ["PUT", "bg-info/15 text-info border-info/30"],
  ["DELETE", "bg-destructive/15 text-destructive border-destructive/30"],
  ["PATCH", "bg-primary/15 text-primary border-primary/30"],
  ["ALL", "bg-muted text-muted-foreground border-border"],
])

/** Props accepted by `MethodBadge`. */
export interface IMethodBadgeProps {
  method: string
}

/** Renders a semantic color badge for an HTTP method verb. */
export function MethodBadge({ method }: IMethodBadgeProps) {
  const className = BADGE_STYLES_MAP.get(method) ?? "bg-muted text-muted-foreground border-border"
  return (
    <span
      className={cn(
        "inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs",
        className,
      )}
    >
      {method}
    </span>
  )
}
