import { AppModal, DatePicker } from "@/components/common"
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
import { getRoleLabel } from "@/config/entities/employee.config"
import type { CreateEmployeeFormValues } from "@/hooks/employees/use-employee-create-modal"
import { useEmployeeCreateModal } from "@/hooks/employees/use-employee-create-modal"
import { useLocale } from "@/hooks/use-locale"
import { usePositions } from "@/hooks/use-position-query"
import type { IRole } from "@/types/security.types"

import { X } from "lucide-react"
import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form"

import { EmployeeJobFieldsSection } from "./EmployeeJobFieldsSection"

export interface IEmployeeCreateModalProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * EmployeeCreateModal Component.
 * Wide, enterprise-grade modal containing a form to register a brand new employee record.
 */
export function EmployeeCreateModal({ isOpen, onClose }: IEmployeeCreateModalProps) {
  const { t } = useLocale()
  const { register, handleSubmit, setValue, watch, errors, isPending, handleClose, roles } =
    useEmployeeCreateModal(onClose)
  const { data: positions = [] } = usePositions()

  return (
    <AppModal isOpen={isOpen} onClose={handleClose} widthClassName="sm:max-w-4xl">
      <div className="flex flex-col h-full max-h-[90vh]">
        {/* Header toolbar banner */}
        <div className="px-10 pt-10 pb-6 bg-muted/10 border-b border-border flex justify-between items-start shrink-0">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {t("employees:directoryWizard.createModal.title")}
            </h2>
            <p className="text-[13px] text-muted-foreground mt-1.5">
              {t("employees:directoryWizard.createModal.description")}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Form content viewport */}
        <div className="p-10 overflow-y-auto hide-scrollbar">
          <form id="create-employee-form" onSubmit={handleSubmit} className="space-y-10">
            <CreateAccountSection
              register={register}
              errors={errors}
              watch={watch}
              setValue={setValue}
              roles={roles}
            />

            <div className="w-full h-px bg-border/60" />

            <CreateBasicInfoSection
              register={register}
              errors={errors}
              watch={watch}
              setValue={setValue}
            />

            <div className="w-full h-px bg-border/60" />

            <EmployeeJobFieldsSection
              errors={errors}
              watch={watch}
              setValue={setValue}
              positions={positions}
            />
          </form>
        </div>

        {/* Actions footer toolbar */}
        <div className="px-10 py-6 bg-muted/10 border-t border-border flex items-center justify-end gap-3 shrink-0">
          <Button variant="outline" onClick={handleClose} type="button" className="min-w-24">
            {t("employees:directoryWizard.createModal.cancel")}
          </Button>
          <Button
            type="submit"
            form="create-employee-form"
            disabled={isPending}
            className="min-w-32"
          >
            {isPending
              ? t("employees:directoryWizard.createModal.saving")
              : t("employees:directoryWizard.createModal.save")}
          </Button>
        </div>
      </div>
    </AppModal>
  )
}

function CreateAccountSection({
  register,
  errors,
  watch,
  setValue,
  roles,
}: {
  register: UseFormRegister<CreateEmployeeFormValues>
  errors: FieldErrors<CreateEmployeeFormValues>
  watch: UseFormWatch<CreateEmployeeFormValues>
  setValue: UseFormSetValue<CreateEmployeeFormValues>
  roles: IRole[]
}) {
  const { t } = useLocale()

  return (
    <section className="grid grid-cols-12 gap-8">
      <div className="col-span-4 space-y-1">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {t("employees:directoryWizard.createModal.accountSection.title")}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t("employees:directoryWizard.createModal.accountSection.description")}
        </p>
      </div>
      <div className="col-span-8 grid grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.accountSection.usernameLabel")}
          </Label>
          <Input
            id="username"
            {...register("username")}
            className={`bg-background h-10 ${errors.username ? "border-destructive" : ""}`}
          />
          {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.accountSection.emailLabel")}
          </Label>
          <Input
            id="email"
            type="email"
            {...register("email")}
            className={`bg-background h-10 ${errors.email ? "border-destructive" : ""}`}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.accountSection.passwordLabel")}
          </Label>
          <Input
            id="password"
            type="password"
            {...register("password")}
            className={`bg-background h-10 ${errors.password ? "border-destructive" : ""}`}
          />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="role" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.accountSection.roleLabel")}
          </Label>
          <Select
            value={watch("role") || (roles[0]?.name ?? "")}
            onValueChange={(val) => {
              setValue("role", val, { shouldValidate: true, shouldDirty: true })
            }}
          >
            <SelectTrigger id="role" className="h-10 bg-background">
              <SelectValue
                placeholder={t(
                  "employees:directoryWizard.createModal.accountSection.rolePlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.name}>
                  {getRoleLabel(role.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  )
}

function CreateBasicInfoSection({
  register,
  errors,
  watch,
  setValue,
}: {
  register: UseFormRegister<CreateEmployeeFormValues>
  errors: FieldErrors<CreateEmployeeFormValues>
  watch: UseFormWatch<CreateEmployeeFormValues>
  setValue: UseFormSetValue<CreateEmployeeFormValues>
}) {
  const { t } = useLocale()

  return (
    <section className="grid grid-cols-12 gap-8">
      <div className="col-span-4 space-y-1">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {t("employees:directoryWizard.createModal.basicInfoSection.title")}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t("employees:directoryWizard.createModal.basicInfoSection.description")}
        </p>
      </div>
      <div className="col-span-8 grid grid-cols-2 gap-5">
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="fullName" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.basicInfoSection.fullNameLabel")}
          </Label>
          <Input
            id="fullName"
            {...register("fullName")}
            className={`bg-background h-10 ${errors.fullName ? "border-destructive" : ""}`}
          />
          {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.basicInfoSection.phoneLabel")}
          </Label>
          <Input
            id="phone"
            {...register("phone")}
            className={`bg-background h-10 ${errors.phone ? "border-destructive" : ""}`}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="nationalId" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.basicInfoSection.nationalIdLabel")}
          </Label>
          <Input
            id="nationalId"
            {...register("nationalId")}
            className={`bg-background h-10 ${errors.nationalId ? "border-destructive" : ""}`}
          />
          {errors.nationalId && (
            <p className="text-xs text-destructive">{errors.nationalId.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dateOfBirth" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.basicInfoSection.dateOfBirthLabel")}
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
              "employees:directoryWizard.createModal.basicInfoSection.dateOfBirthPlaceholder",
            )}
          />
          {errors.dateOfBirth && (
            <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.createModal.basicInfoSection.addressLabel")}
          </Label>
          <Input
            id="address"
            {...register("address")}
            className={`bg-background h-10 ${errors.address ? "border-destructive" : ""}`}
          />
        </div>
      </div>
    </section>
  )
}
