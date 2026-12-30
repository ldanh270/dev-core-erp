import { APP_TYPE_META } from "@/components/attendance/attendance-ui.meta"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"

/** Props contract for `ApplicationTypePicker`. */
export interface IApplicationTypePickerProps {
  onClose: () => void
}

/**
 * Renders the 2-column grid of application type cards inside `SubmitApplicationModal`
 * that closes the modal and routes to the selected creation page.
 *
 * @param props - Modal close callback invoked before navigation (`IApplicationTypePickerProps`).
 */
export function ApplicationTypePicker({ onClose }: IApplicationTypePickerProps) {
  useLocale()

  return (
    <div className="p-6 grid grid-cols-2 gap-4">
      {Object.entries(APP_TYPE_META).map(([type, meta]) => {
        const Icon = meta.icon
        return (
          <button
            key={type}
            type="button"
            onClick={() => {
              onClose()
              routerNavigate(ROUTES.APPLICATION.CREATE.replace(":type", type))
            }}
            className="flex items-center gap-4 p-4 rounded-xl border border-border text-left hover:shadow-md hover:border-primary/50 transition-all active:scale-[0.98] bg-card hover:bg-muted/40 cursor-pointer"
          >
            <div
              className={`size-10 shrink-0 rounded-full flex items-center justify-center ${meta.color} ${meta.bg}`}
            >
              <Icon size={18} />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-foreground">{meta.label}</p>
              <p className="text-xs/snug text-muted-foreground mt-0.5">{meta.hint}</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
