import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { RECRUITMENT_FORM_FIELD_TYPES } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentFormField, RecruitmentFormFieldType } from "@/types/recruitment.types"

import { LockKeyhole, Plus, Trash2 } from "lucide-react"

const SYSTEM_FIELD_KEYS = new Set(["full_name", "email", "phone", "cv_url", "notes"])

interface IRecruitmentFormFieldEditorProps {
  fields: IRecruitmentFormField[]
  onChange: (fields: IRecruitmentFormField[]) => void
}

/**
 * Presentational editor for configuring custom candidate intake questionnaire fields.
 */
export function RecruitmentFormFieldEditor({ fields, onChange }: IRecruitmentFormFieldEditorProps) {
  const { t } = useLocale()

  const getFieldTypeLabel = (type: string) =>
    type === "PARAGRAPH"
      ? t("recruitment:postingsIntake.fieldTypes.PARAGRAPH")
      : t("recruitment:postingsIntake.fieldTypes.SHORT_TEXT")

  const updateField = (index: number, patch: Partial<IRecruitmentFormField>) => {
    onChange(
      fields.map((field, fieldIndex) => (fieldIndex === index ? { ...field, ...patch } : field)),
    )
  }

  const addField = () => {
    let suffix = fields.length + 1
    while (fields.some((field) => field.key === `custom_field_${suffix}`)) suffix += 1
    onChange([
      ...fields,
      { key: `custom_field_${suffix}`, label: "", type: "SHORT_TEXT", required: false },
    ])
  }

  const removeField = (index: number) => {
    onChange(fields.filter((_, fieldIndex) => fieldIndex !== index))
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Label>{t("recruitment:postingsIntake.formFieldEditor.title")}</Label>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("recruitment:postingsIntake.formFieldEditor.description")}
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={addField}>
          <Plus className="mr-2 size-4 " />
          {t("recruitment:postingsIntake.formFieldEditor.addField")}
        </Button>
      </div>

      <div className="grid gap-3">
        {fields.map((field, index) => {
          const isSystemField = SYSTEM_FIELD_KEYS.has(field.key)
          const isLocked = field.key === "full_name" || field.key === "email"
          return (
            <div
              key={`${field.key}-${index}`}
              className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1.4fr_1fr_auto]"
            >
              <div className="grid gap-2">
                <Label htmlFor={`field-label-${index}`}>
                  {t("recruitment:postingsIntake.formFieldEditor.labelField")}{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id={`field-label-${index}`}
                  value={field.label}
                  disabled={isSystemField}
                  onChange={(event) => {
                    updateField(index, { label: event.target.value })
                  }}
                  placeholder={t("recruitment:postingsIntake.formFieldEditor.labelPlaceholder")}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`field-key-${index}`}>
                  {t("recruitment:postingsIntake.formFieldEditor.keyField")}{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id={`field-key-${index}`}
                  value={field.label ? field.key : ""}
                  disabled={isSystemField}
                  onChange={(event) => {
                    updateField(index, { key: event.target.value.toLowerCase() })
                  }}
                  placeholder={t("recruitment:postingsIntake.formFieldEditor.keyPlaceholder")}
                  className="font-mono"
                />
              </div>
              <div className="flex items-end justify-between gap-3 sm:justify-end">
                {isLocked ? (
                  <span className="flex h-12 items-center gap-2 text-xs font-medium text-muted-foreground">
                    <LockKeyhole className="size-4 " />
                    {t("recruitment:postingsIntake.formFieldEditor.required")}
                  </span>
                ) : (
                  <div className="flex h-12 items-center gap-2">
                    <Switch
                      id={`field-required-${index}`}
                      checked={field.required}
                      onCheckedChange={(required) => {
                        updateField(index, { required })
                      }}
                    />
                    <Label htmlFor={`field-required-${index}`} className="text-xs">
                      {t("recruitment:postingsIntake.formFieldEditor.required")}
                    </Label>
                  </div>
                )}
                {!isSystemField && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      removeField(index)
                    }}
                    aria-label={t("recruitment:postingsIntake.formFieldEditor.removeFieldAria", {
                      name: field.label || field.key,
                    })}
                  >
                    <Trash2 className="size-4  text-destructive" />
                  </Button>
                )}
              </div>
              {!isSystemField && (
                <div className="grid gap-2 sm:col-span-2">
                  <Label>{t("recruitment:postingsIntake.formFieldEditor.answerTypeLabel")}</Label>
                  <Select
                    value={field.type}
                    onValueChange={(type) => {
                      updateField(index, { type: type as RecruitmentFormFieldType })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RECRUITMENT_FORM_FIELD_TYPES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {getFieldTypeLabel(item.value)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
