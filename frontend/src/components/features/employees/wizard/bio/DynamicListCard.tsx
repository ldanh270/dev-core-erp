import { Button } from "@/components/ui/button"

import type { ReactNode } from "react"

import { PlusCircle } from "lucide-react"

/** Props accepted by `DynamicListCard`. */
export interface IDynamicListCardProps {
  title: string
  actionLabel: string
  onAdd: () => void
  isEmpty: boolean
  emptyText: string
  children: ReactNode
}

/** Card shell hosting repeatable list entries (education, experience) with an add trigger. */
export function DynamicListCard({
  title,
  actionLabel,
  onAdd,
  isEmpty,
  emptyText,
  children,
}: IDynamicListCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background shadow-none">
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-6 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className="gap-1 rounded-full text-xs font-semibold text-primary hover:text-primary/90"
        >
          <PlusCircle size={15} /> {actionLabel}
        </Button>
      </div>
      <div className="p-6">
        {isEmpty ? (
          <p className="text-xs italic text-muted-foreground">{emptyText}</p>
        ) : (
          <div className="space-y-4">{children}</div>
        )}
      </div>
    </div>
  )
}
