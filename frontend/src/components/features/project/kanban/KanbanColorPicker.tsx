import { Label } from "@/components/ui/label"
import { KANBAN_PALETTE_COLORS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"

import { Check } from "lucide-react"

/** Props accepted by `KanbanColorPicker`. */
export interface IKanbanColorPickerProps {
  columnColor: string
  setColumnColor: (color: string) => void
}

/** Color picker presenter component for choosing Kanban column accent colors. */
export function KanbanColorPicker({ columnColor, setColumnColor }: IKanbanColorPickerProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-bold text-foreground">
        {t("project:tasksKanban.kanban.colorPickerLabel")}
      </Label>
      <div className="flex flex-wrap gap-2.5">
        {KANBAN_PALETTE_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => {
              setColumnColor(hex)
            }}
            className={`relative size-6 shrink-0 cursor-pointer rounded-full border transition-all ${
              columnColor === hex
                ? "scale-110 border-transparent ring-2 ring-primary/45"
                : "border-border hover:scale-105"
            }`}
            style={{ backgroundColor: hex }}
          >
            {columnColor === hex && (
              <Check className="absolute inset-0 m-auto size-3 font-black text-white" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
