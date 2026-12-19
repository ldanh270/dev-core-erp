import { DynamicListCard } from "@/components/features/employees/wizard/bio/DynamicListCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import type { IExperienceItem } from "@/types/employee-wizard.types"

import { Trash2 } from "lucide-react"

/** Props accepted by `BioExperienceSection`. */
export interface IBioExperienceSectionProps {
  experiences: IExperienceItem[]
  addExperience: () => void
  updateExperience: (id: string, field: keyof IExperienceItem, value: string) => void
  removeExperience: (id: string) => void
}

/** Repeatable work experience card list inside the employee creation wizard. */
export function BioExperienceSection({
  experiences,
  addExperience,
  updateExperience,
  removeExperience,
}: IBioExperienceSectionProps) {
  const { t } = useLocale()

  return (
    <DynamicListCard
      title={t("employees:directoryWizard.wizard.bio.experience.title")}
      actionLabel={t("employees:directoryWizard.wizard.bio.experience.addAction")}
      onAdd={addExperience}
      isEmpty={experiences.length === 0}
      emptyText={t("employees:directoryWizard.wizard.bio.experience.emptyText")}
    >
      {experiences.map((item, idx) => (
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
                removeExperience(item.id)
              }}
              className="h-7 gap-1 rounded-full px-2 text-xs text-destructive hover:bg-destructive/10"
            >
              <Trash2 size={13} /> {t("employees:directoryWizard.wizard.bio.experience.delete")}
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.experience.fromMonthYearLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.experience.fromMonthYearPlaceholder",
                )}
                value={item.fromMonthYear}
                onChange={(e) => {
                  updateExperience(item.id, "fromMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.experience.toMonthYearLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.experience.toMonthYearPlaceholder",
                )}
                value={item.toMonthYear}
                onChange={(e) => {
                  updateExperience(item.id, "toMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.experience.companyLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.experience.companyPlaceholder",
                )}
                value={item.company}
                onChange={(e) => {
                  updateExperience(item.id, "company", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.experience.positionLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.experience.positionPlaceholder",
                )}
                value={item.position}
                onChange={(e) => {
                  updateExperience(item.id, "position", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.experience.descriptionLabel")}
              </Label>
              <Input
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.experience.descriptionPlaceholder",
                )}
                value={item.description}
                onChange={(e) => {
                  updateExperience(item.id, "description", e.target.value)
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
