import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentFormField } from "@/types/recruitment.types"

import { Check, Copy, FileText, Hash } from "lucide-react"

/** Props contract for `JobPostingConnectorFields`. */
export interface IJobPostingConnectorFieldsProps {
  sourceCode: string
  fields: IRecruitmentFormField[]
  copiedCode: boolean
  onCopyCode: () => void
}

/**
 * Renders the external connector identifiers (source code, form ID) and intake
 * form field chips inside `ViewJobPostingDialog`.
 *
 * @param props - Source code, schema fields, copy state, and copy callback (`IJobPostingConnectorFieldsProps`).
 */
export function JobPostingConnectorFields({
  sourceCode,
  fields,
  copiedCode,
  onCopyCode,
}: IJobPostingConnectorFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-card p-3.5 border border-border space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground block">
            {t("recruitment:postingsIntake.viewPostingDialog.sourceCodeLabel")}
          </span>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-foreground truncate">
              <Hash className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{sourceCode}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={onCopyCode}
              className="size-7 p-0 rounded-full shrink-0"
              title={t("recruitment:postingsIntake.viewPostingDialog.copySourceCodeTitle")}
            >
              {copiedCode ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        <div className="rounded-xl bg-card p-3.5 border border-border space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground block">
            {t("recruitment:postingsIntake.viewPostingDialog.externalFormIdLabel")}
          </span>
          <p className="text-xs font-mono font-semibold text-foreground truncate">
            {sourceCode.replace(/^GFORM_/, "") || "—"}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-card p-4 border border-border space-y-2.5">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-primary shrink-0" />
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t("recruitment:postingsIntake.viewPostingDialog.fieldsTitle", {
              count: fields.length,
            })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {fields.map((field) => (
            <div
              key={field.key}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/30 text-xs font-medium text-foreground"
            >
              <span>{field.label}</span>
              {field.required && <span className="text-destructive font-bold">*</span>}
              <span className="text-[10px] text-muted-foreground bg-background px-1.5 py-0.5 rounded-full border border-border">
                {field.type === "PARAGRAPH"
                  ? t("recruitment:postingsIntake.fieldTypes.PARAGRAPH")
                  : t("recruitment:postingsIntake.fieldTypes.SHORT_TEXT_BADGE")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
