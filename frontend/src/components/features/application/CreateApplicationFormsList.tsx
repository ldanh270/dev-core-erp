import { CreateApplicationRecruitmentSection } from "@/components/features/application/CreateApplicationRecruitmentSection"
import { CreateApplicationTimeSection } from "@/components/features/application/CreateApplicationTimeSection"
import { Button } from "@/components/ui/button"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/application-form.types"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Plus } from "lucide-react"

interface ICreateApplicationFormsListProps {
  type: string
  typeLabel: string
  forms: IApplicationFormState[]
  employees: IEmployee[]
  onAddForm: () => void
  onRemoveForm: (index: number) => void
  onUpdateForm: <K extends keyof IApplicationFormState>(
    index: number,
    key: K,
    value: IApplicationFormState[K],
  ) => void
}

/**
 * Presenter rendering dynamic list of multi-application forms and addition button.
 * Encapsulates recruitment vs time-based application sections and pill-styled add button.
 */
export function CreateApplicationFormsList({
  type,
  typeLabel,
  forms,
  employees,
  onAddForm,
  onRemoveForm,
  onUpdateForm,
}: ICreateApplicationFormsListProps) {
  const { t } = useLocale()

  return type === APPLICATION_TYPES.RESIGNATION.LABEL ? null : (
    <div className="space-y-6">
      {forms.map((form, index) =>
        type === APPLICATION_TYPES.RECRUITMENT.LABEL ? (
          <CreateApplicationRecruitmentSection
            key={index}
            formIndex={index}
            onRemove={
              forms.length > 1
                ? () => {
                    onRemoveForm(index)
                  }
                : undefined
            }
            form={form}
            set={(k, v) => {
              onUpdateForm(index, k, v)
            }}
          />
        ) : (
          <CreateApplicationTimeSection
            key={index}
            formIndex={index}
            onRemove={
              forms.length > 1
                ? () => {
                    onRemoveForm(index)
                  }
                : undefined
            }
            type={type}
            form={form}
            set={(k, v) => {
              onUpdateForm(index, k, v)
            }}
            employees={employees}
          />
        ),
      )}

      <div className="flex justify-center pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onAddForm}
          className="rounded-full border-dashed border-primary px-6 text-xs font-semibold text-primary hover:bg-primary/5 shadow-none gap-2 cursor-pointer"
        >
          <Plus className="size-4" />{" "}
          {t("application:createPage.addForm", { typeLabel: typeLabel.toLowerCase() })}
        </Button>
      </div>
    </div>
  )
}
