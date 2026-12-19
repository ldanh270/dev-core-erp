import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentFormField } from "@/types/recruitment.types"

/** Props for the candidate form schema snapshot preview. */
export interface IJobPostingSchemaPreviewProps {
  fields: IRecruitmentFormField[]
  fieldError: string | null
}

/**
 * Presentational preview of candidate intake fields inherited from the selected requisition.
 *
 * @param props - Field definitions and optional schema validation error message.
 */
export function JobPostingSchemaPreview({ fields, fieldError }: IJobPostingSchemaPreviewProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="rounded-xl border border-border p-4">
        <p className="text-sm font-semibold">
          {t("recruitment:postingsIntake.schemaPreview.title")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("recruitment:postingsIntake.schemaPreview.description")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {fields.map((field) => (
            <span key={field.key} className="rounded-full border border-border px-3 py-1 text-xs">
              {field.label}
              {field.required ? " *" : ""}
            </span>
          ))}
        </div>
      </div>
      {fieldError && (
        <p role="alert" className="text-sm text-destructive font-medium">
          {fieldError}
        </p>
      )}
    </>
  )
}
