import { Plus } from "lucide-react"

/** Props contract for `TrackerCreateSection`. */
export interface ITrackerCreateSectionProps {
  placeholder: string
  newTrackerName: string
  onNameChange: (name: string) => void
  onCreate: () => void
  isCreating: boolean
}

/**
 * Renders the inline tracker creation input and submit button at the bottom of
 * the trackers dropdown menu.
 *
 * @param props - Input value, placeholder copy, creation handler, and loading flag (`ITrackerCreateSectionProps`).
 */
export function TrackerCreateSection({
  placeholder,
  newTrackerName,
  onNameChange,
  onCreate,
  isCreating,
}: ITrackerCreateSectionProps) {
  return (
    <div className="border-t border-border pt-2 mt-2">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder={placeholder}
          value={newTrackerName}
          onChange={(e) => {
            onNameChange(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              onCreate()
            }
          }}
          className="flex-1 h-8 text-xs border border-border rounded-full px-3 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          type="button"
          onClick={onCreate}
          disabled={isCreating}
          className="h-8 px-3 rounded-full bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/95 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
