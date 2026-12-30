import { useLocale } from "@/hooks/use-locale"
import type { IApplicationNote } from "@/types/recruitment.types"

import { format } from "date-fns"

/** Props contract for `ApplicationPanelNotesTab`. */
export interface IApplicationPanelNotesTabProps {
  notes: IApplicationNote[]
}

/**
 * Renders chronological internal recruiter notes attached to a candidate
 * application inside `ApplicationDetailPanel`.
 *
 * @param props - Application note records (`IApplicationPanelNotesTabProps`).
 */
export function ApplicationPanelNotesTab({ notes }: IApplicationPanelNotesTabProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.notes.title")}
        </h3>
      </div>
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationPanel.notes.empty")}
        </p>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-xl border border-border/50 bg-secondary/10 p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold">{note.addedBy.fullName}</p>
                <span className="text-[10px] text-muted-foreground">
                  {format(new Date(note.createdAt), "HH:mm dd/MM/yyyy")}
                </span>
              </div>
              <p className="mt-2 text-sm text-foreground">{note.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
