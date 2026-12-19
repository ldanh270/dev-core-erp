import { EntityFormPage } from "@/components/common"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
  FORMULA_VALIDATION_STATUS,
} from "@/config/entities/payroll.config"
import {
  type SalaryComponentFormValues,
  useSalaryComponentForm,
} from "@/hooks/payroll/use-salary-component-form"
import { type ISalaryVariable, useSalaryVariables } from "@/hooks/payroll/use-salary-variable"
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"

/** Presenter section for salary component name, code, and description. */
function SalaryComponentBasicInfoSection({
  form,
  isReadOnly = false,
  isCodeLocked = false,
  handleAutoGenerateCode,
}: {
  form: UseFormReturn<SalaryComponentFormValues>
  isReadOnly?: boolean
  isCodeLocked?: boolean
  handleAutoGenerateCode: () => void
}) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.salaryComponents.form.basicInfoTitle")}
        </h2>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1">
                <FormLabel className="text-foreground">
                  {t("payroll:salaryTemplates.salaryComponents.form.nameLabel")}{" "}
                  <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("payroll:salaryTemplates.salaryComponents.form.namePlaceholder")}
                    className="rounded-full border-border shadow-none"
                    disabled={isReadOnly}
                    {...field}
                    onBlur={() => {
                      field.onBlur()
                      handleAutoGenerateCode()
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1">
                <FormLabel className="text-foreground">
                  {t("payroll:salaryTemplates.salaryComponents.form.codeLabel")}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("payroll:salaryTemplates.salaryComponents.form.codePlaceholder")}
                    className="rounded-full border-border shadow-none"
                    disabled={isReadOnly || isCodeLocked}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.form.descriptionLabel")}
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t(
                    "payroll:salaryTemplates.salaryComponents.form.descriptionPlaceholder",
                  )}
                  className="rounded-xl border-border shadow-none min-h-20 resize-y"
                  disabled={isReadOnly}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}

/** Presenter section configuring component classification (Earning, Deduction, Taxable). */
function SalaryComponentClassificationSection({
  form,
  isReadOnly = false,
}: {
  form: UseFormReturn<SalaryComponentFormValues>
  isReadOnly?: boolean
}) {
  const { t } = useLocale()

  const componentTypeOptions = [
    { value: COMPONENT_TYPE.ADDITION, label: t("payroll:salaryTemplates.componentTypes.addition") },
    {
      value: COMPONENT_TYPE.DEDUCTION,
      label: t("payroll:salaryTemplates.componentTypes.deduction"),
    },
  ]

  const componentValueTypeOptions = [
    {
      value: COMPONENT_VALUE_TYPE.CURRENCY,
      label: t("payroll:salaryTemplates.componentValueTypes.currency"),
    },
    {
      value: COMPONENT_VALUE_TYPE.NUMBER,
      label: t("payroll:salaryTemplates.componentValueTypes.number"),
    },
    {
      value: COMPONENT_VALUE_TYPE.PERCENTAGE,
      label: t("payroll:salaryTemplates.componentValueTypes.percentage"),
    },
  ]

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.salaryComponents.form.classificationTitle")}
        </h2>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">
                  {t("payroll:salaryTemplates.salaryComponents.form.typeLabel")}{" "}
                  <span className="text-destructive">*</span>
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-full border-border shadow-none h-10">
                      <SelectValue
                        placeholder={t(
                          "payroll:salaryTemplates.salaryComponents.form.typePlaceholder",
                        )}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    {componentTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="valueType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">
                  {t("payroll:salaryTemplates.salaryComponents.form.valueTypeLabel")}{" "}
                  <span className="text-destructive">*</span>
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-full border-border shadow-none h-10">
                      <SelectValue
                        placeholder={t(
                          "payroll:salaryTemplates.salaryComponents.form.valueTypePlaceholder",
                        )}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    {componentValueTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  )
}

/** Presenter section for defining formula expression and variable tokens. */
function SalaryComponentFormulaSection({
  form,
  isReadOnly = false,
  formulaStatus,
  appendToFormula,
  userVariables,
}: {
  form: UseFormReturn<SalaryComponentFormValues>
  isReadOnly?: boolean
  formulaStatus: string
  appendToFormula: (variableCode: string) => void
  userVariables?: ISalaryVariable[]
}) {
  const { t } = useLocale()

  const systemVars = [
    {
      code: "baseSalary",
      name: t("payroll:salaryTemplates.systemVariables.items.baseSalary.name"),
    },
    {
      code: "workingDays",
      name: t("payroll:salaryTemplates.systemVariables.items.workingDays.shortName"),
    },
    {
      code: "actualWorkingDays",
      name: t("payroll:salaryTemplates.systemVariables.items.actualWorkingDays.name"),
    },
    {
      code: "overtimeMinutes",
      name: t("payroll:salaryTemplates.systemVariables.items.overtimeMinutes.name"),
    },
    {
      code: "paidLeaveDays",
      name: t("payroll:salaryTemplates.systemVariables.items.paidLeaveDays.name"),
    },
    {
      code: "unpaidLeaveDays",
      name: t("payroll:salaryTemplates.systemVariables.items.unpaidLeaveDays.name"),
    },
  ]

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.salaryComponents.form.formulaTitle")}
        </h2>
      </div>
      <div className="p-6 space-y-6">
        <FormField
          control={form.control}
          name="formula"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.form.formulaLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <div className="relative">
                <FormControl>
                  <Input
                    placeholder={t(
                      "payroll:salaryTemplates.salaryComponents.form.formulaPlaceholder",
                    )}
                    className="rounded-full border-border shadow-none font-mono text-sm pr-10"
                    disabled={isReadOnly}
                    {...field}
                  />
                </FormControl>
                <div className="absolute right-3 top-2.5 flex items-center">
                  {formulaStatus === FORMULA_VALIDATION_STATUS.VALIDATING && (
                    <Loader2 className="size-4  animate-spin text-muted-foreground" />
                  )}
                  {formulaStatus === FORMULA_VALIDATION_STATUS.VALID && (
                    <CheckCircle2 className="size-4  text-emerald-500" />
                  )}
                  {formulaStatus === FORMULA_VALIDATION_STATUS.INVALID && (
                    <AlertCircle className="size-4  text-destructive" />
                  )}
                </div>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {!isReadOnly && (
          <div className="space-y-3 pt-2">
            <div className="text-sm font-medium text-muted-foreground">
              {t("payroll:salaryTemplates.salaryComponents.form.insertVariableHint")}
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                  {t("payroll:salaryTemplates.salaryComponents.form.systemVariablesHeading")}
                </div>
                <div className="flex flex-wrap gap-2">
                  {systemVars.map((v) => (
                    <div
                      key={v.code}
                      onClick={() => {
                        appendToFormula(v.code)
                      }}
                      className="inline-flex items-center px-2.5 py-1 rounded-full border border-border bg-muted/50 hover:bg-accent hover:border-primary/30 text-xs font-mono cursor-pointer transition-colors"
                      title={v.name}
                    >
                      {v.code}
                    </div>
                  ))}
                </div>
              </div>

              {userVariables && userVariables.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                    {t("payroll:salaryTemplates.salaryComponents.form.customVariablesHeading")}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {userVariables.map((v) => (
                      <div
                        key={v.id}
                        onClick={() => {
                          appendToFormula(v.code)
                        }}
                        className="inline-flex items-center px-2.5 py-1 rounded-full border border-border bg-primary/5 hover:bg-primary/10 hover:border-primary/30 text-primary text-xs font-mono cursor-pointer transition-colors"
                        title={v.name}
                      >
                        {v.code}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface ISalaryComponentFormPageProps {
  initialData?: ISalaryComponent | null
  isReadOnly?: boolean
  onSuccess: () => void
  onCancel: () => void
  onEdit?: () => void
}

/**
 * Form page component to define or edit taxable and non-taxable salary components.
 */
export function SalaryComponentFormPage({
  initialData,
  isReadOnly = false,
  onSuccess,
  onCancel,
  onEdit,
}: ISalaryComponentFormPageProps) {
  const { t } = useLocale()
  const { form, isPending, formulaStatus, onSubmit, handleAutoGenerateCode, appendToFormula } =
    useSalaryComponentForm({ initialData, onSuccess })

  const { data: userVariables } = useSalaryVariables({ isActive: true })

  const isFormDirty = form.formState.isDirty

  return (
    <EntityFormPage
      title={
        isReadOnly
          ? t("payroll:salaryTemplates.salaryComponents.form.titleView")
          : initialData
            ? t("payroll:salaryTemplates.salaryComponents.form.titleEdit")
            : t("payroll:salaryTemplates.salaryComponents.form.titleCreate")
      }
      isReadOnly={isReadOnly}
      isPending={isPending}
      isDirty={isFormDirty}
      formId="salary-component-form"
      onBack={onCancel}
      onEdit={onEdit}
      onSubmit={onSubmit}
    >
      <Form {...form}>
        <form id="salary-component-form" onSubmit={onSubmit} className="space-y-6">
          <SalaryComponentBasicInfoSection
            form={form}
            isReadOnly={isReadOnly}
            isCodeLocked={Boolean(initialData?.id)}
            handleAutoGenerateCode={handleAutoGenerateCode}
          />

          <SalaryComponentClassificationSection form={form} isReadOnly={isReadOnly} />

          <SalaryComponentFormulaSection
            form={form}
            isReadOnly={isReadOnly}
            formulaStatus={formulaStatus}
            appendToFormula={appendToFormula}
            userVariables={userVariables}
          />
        </form>
      </Form>
    </EntityFormPage>
  )
}
