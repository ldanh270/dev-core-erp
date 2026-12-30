import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { EmployeeEditFormValues } from "@/hooks/employees/employee-edit-form.schema"
import { useLocale } from "@/hooks/use-locale"

import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form"

/** Props contract for `EmployeeEditBasicInfoSection`. */
export interface IEmployeeEditBasicInfoSectionProps {
  register: UseFormRegister<EmployeeEditFormValues>
  errors: FieldErrors<EmployeeEditFormValues>
  watch: UseFormWatch<EmployeeEditFormValues>
  setValue: UseFormSetValue<EmployeeEditFormValues>
}

/**
 * Renders the personal profile fields (full name, phone, national ID, date of birth, address)
 * inside `EmployeeEditDrawer`.
 *
 * @param props - React Hook Form bindings and validation errors (`IEmployeeEditBasicInfoSectionProps`).
 */
export function EmployeeEditBasicInfoSection({
  register,
  errors,
  watch,
  setValue,
}: IEmployeeEditBasicInfoSectionProps) {
  const { t } = useLocale()

  return (
    <section>
      <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        {t("employees:directoryWizard.editDrawer.basicInfoSection.title")}
      </h3>
      <div className="border border-border rounded-xl p-4 bg-card space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName" className="text-[12px] text-muted-foreground">
            {t("employees:directoryWizard.editDrawer.basicInfoSection.fullNameLabel")}
          </Label>
          <Input
            id="fullName"
            {...register("fullName")}
            className={`bg-background ${errors.fullName ? "border-destructive" : ""}`}
          />
          {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-[12px] text-muted-foreground">
              {t("employees:directoryWizard.editDrawer.basicInfoSection.phoneLabel")}
            </Label>
            <Input
              id="phone"
              {...register("phone")}
              className={`bg-background ${errors.phone ? "border-destructive" : ""}`}
            />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nationalId" className="text-[12px] text-muted-foreground">
              {t("employees:directoryWizard.editDrawer.basicInfoSection.nationalIdLabel")}
            </Label>
            <Input
              id="nationalId"
              {...register("nationalId")}
              className={`bg-background ${errors.nationalId ? "border-destructive" : ""}`}
            />
            {errors.nationalId && (
              <p className="text-xs text-destructive">{errors.nationalId.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dateOfBirth" className="text-[12px] text-muted-foreground">
            {t("employees:directoryWizard.editDrawer.basicInfoSection.dateOfBirthLabel")}
          </Label>
          <DatePicker
            id="dateOfBirth"
            value={watch("dateOfBirth") || null}
            onChange={(val) => {
              setValue("dateOfBirth", val || "", {
                shouldValidate: true,
                shouldDirty: true,
              })
            }}
            placeholder={t(
              "employees:directoryWizard.editDrawer.basicInfoSection.dateOfBirthPlaceholder",
            )}
          />
          {errors.dateOfBirth && (
            <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address" className="text-[12px] text-muted-foreground">
            {t("employees:directoryWizard.editDrawer.basicInfoSection.permanentAddressLabel")}
          </Label>
          <Input
            id="address"
            {...register("address")}
            className={`bg-background ${errors.address ? "border-destructive" : ""}`}
          />
          {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
        </div>
      </div>
    </section>
  )
}
