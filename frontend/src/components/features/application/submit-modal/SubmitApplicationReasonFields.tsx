import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `SubmitApplicationReasonFields`. */
export interface ISubmitApplicationReasonFieldsProps {
  reason: string
  note: string
  onReasonChange: (val: string) => void
  onNoteChange: (val: string) => void
}

/**
 * Renders the shared reason textarea and optional note input at the bottom of
 * `SubmitApplicationModal`.
 *
 * @param props - Controlled reason and note values with change handlers (`ISubmitApplicationReasonFieldsProps`).
 */
export function SubmitApplicationReasonFields({
  reason,
  note,
  onReasonChange,
  onNoteChange,
}: ISubmitApplicationReasonFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.reasonLabel")}{" "}
          <span className="text-muted-foreground/70 font-normal">
            {t("application:submitModal.reasonHint")}
          </span>
        </label>
        <Textarea
          rows={3}
          minLength={5}
          placeholder={t("application:submitModal.reasonPlaceholder")}
          value={reason}
          onChange={(e) => {
            onReasonChange(e.target.value)
          }}
          className="rounded-xl border border-input bg-background resize-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.noteLabel")}
        </label>
        <Input
          placeholder={t("application:submitModal.notePlaceholder")}
          value={note}
          onChange={(e) => {
            onNoteChange(e.target.value)
          }}
          className="bg-background"
        />
      </div>
    </>
  )
}
