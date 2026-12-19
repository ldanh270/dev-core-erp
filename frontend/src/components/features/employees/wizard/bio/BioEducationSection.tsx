import { DynamicListCard } from "@/components/features/employees/wizard/bio/DynamicListCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import type { IEducationItem } from "@/types/employee-wizard.types"

import { Trash2 } from "lucide-react"

/** Props accepted by `BioEducationSection`. */
export interface IBioEducationSectionProps {
  educations: IEducationItem[]
  addEducation: () => void
  updateEducation: (id: string, field: keyof IEducationItem, value: string) => void
  removeEducation: (id: string) => void
}

/** Repeatable education history card list inside the employee creation wizard. */
export function BioEducationSection({
  educations,
  addEducation,
  updateEducation,
  removeEducation,
}: IBioEducationSectionProps) {
  const { t } = useLocale()

  return (
    <DynamicListCard
      title={t("employees:directoryWizard.wizard.bio.education.title")}
      actionLabel={t("employees:directoryWizard.wizard.bio.education.addAction")}
      onAdd={addEducation}
      isEmpty={educations.length === 0}
      emptyText={t("employees:directoryWizard.wizard.bio.education.emptyText")}
    >
      {educations.map((item, idx) => (
        <div
          key={item.id}
          className="relative space-y-3 rounded-xl border border-border/70 bg-card/40 p-4"
        >
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              #{idx + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                removeEducation(item.id)
              }}
              className="h-7 gap-1 rounded-full px-2 text-xs text-destructive hover:bg-destructive/10"
            >
              <Trash2 size={13} /> {t("employees:directoryWizard.wizard.bio.education.delete")}
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.fromMonthYearLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.education.fromMonthYearPlaceholder",
                )}
                value={item.fromMonthYear}
                onChange={(e) => {
                  updateEducation(item.id, "fromMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.toMonthYearLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.education.toMonthYearPlaceholder",
                )}
                value={item.toMonthYear}
                onChange={(e) => {
                  updateEducation(item.id, "toMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.degreeLabel")}
              </Label>
              <Input
                placeholder={t("employees:directoryWizard.wizard.bio.education.degreePlaceholder")}
                value={item.degree}
                onChange={(e) => {
                  updateEducation(item.id, "degree", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.majorLabel")}
              </Label>
              <Input
                placeholder={t("employees:directoryWizard.wizard.bio.education.majorPlaceholder")}
                value={item.major}
                onChange={(e) => {
                  updateEducation(item.id, "major", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.trainingTypeLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.education.trainingTypePlaceholder",
                )}
                value={item.trainingType}
                onChange={(e) => {
                  updateEducation(item.id, "trainingType", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.education.schoolLabel")}
              </Label>
              <Input
                placeholder={t("employees:directoryWizard.wizard.bio.education.schoolPlaceholder")}
                value={item.school}
                onChange={(e) => {
                  updateEducation(item.id, "school", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
          </div>
        </div>
      ))}
    </DynamicListCard>
  )
}
