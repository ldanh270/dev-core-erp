import { EntityFormPage } from "@/components/common/EntityFormPage"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { ISalaryVariable } from "@/hooks/payroll/use-salary-variable"
import { useSalaryVariableForm } from "@/hooks/payroll/use-salary-variable-form"
import { useLocale } from "@/hooks/use-locale"

interface ISalaryVariableFormPageProps {
  initialData?: ISalaryVariable | null
  isReadOnly?: boolean
  onCancel: () => void
  onSuccess: () => void
  onEdit?: () => void
}

/**
 * Form page component to create or update salary computation variables and formula references.
 */
export function SalaryVariableFormPage({
  initialData,
  isReadOnly = false,
  onCancel,
  onSuccess,
  onEdit,
}: ISalaryVariableFormPageProps) {
  const { t } = useLocale()
  const { form, isPending, onSubmit, handleFormatCode } = useSalaryVariableForm({
    initialData,
    onSuccess,
  })

  return (
    <EntityFormPage
      title={
        initialData
          ? isReadOnly
            ? t("payroll:salaryTemplates.salaryVariables.form.titleView")
            : t("payroll:salaryTemplates.salaryVariables.form.titleEdit")
          : t("payroll:salaryTemplates.salaryVariables.form.titleCreate")
      }
      isReadOnly={isReadOnly}
      isPending={isPending}
      isDirty={form.formState.isDirty}
      formId="salary-variable-form"
      onBack={onCancel}
      onSubmit={onSubmit}
      onEdit={onEdit}
    >
      <Form {...form}>
        <form id="salary-variable-form" onSubmit={onSubmit} className="space-y-6">
          {/* Card Section 1: General information */}
          <div className="bg-background border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border bg-muted/20">
              <h2 className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryVariables.form.generalInfoTitle")}
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("payroll:salaryTemplates.salaryVariables.form.codeLabel")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          "payroll:salaryTemplates.salaryVariables.form.codePlaceholder",
                        )}
                        className="rounded-full font-mono text-sm"
                        disabled={isReadOnly || !!initialData}
                        {...field}
                        onBlur={(e) => {
                          field.onBlur()
                          if (e.target.value) {
                            handleFormatCode(e.target.value)
                          }
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      {t("payroll:salaryTemplates.salaryVariables.form.codeDescription")}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("payroll:salaryTemplates.salaryVariables.form.nameLabel")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          "payroll:salaryTemplates.salaryVariables.form.namePlaceholder",
                        )}
                        className="rounded-full"
                        disabled={isReadOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("payroll:salaryTemplates.salaryVariables.form.descriptionLabel")}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t(
                          "payroll:salaryTemplates.salaryVariables.form.descriptionPlaceholder",
                        )}
                        className="min-h-25 resize-y rounded-xl"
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

          {/* Card Section 2: Configuration */}
          <div className="bg-background border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border bg-muted/20">
              <h2 className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryVariables.form.configTitle")}
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("payroll:salaryTemplates.salaryVariables.form.valueLabel")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        className="rounded-full"
                        disabled={isReadOnly}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e.target.value === "" ? 0 : Number(e.target.value))
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {initialData && (
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-xl border p-4 shadow-sm bg-muted/10">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          {t("payroll:salaryTemplates.salaryVariables.form.isActiveLabel")}
                        </FormLabel>
                        <FormDescription>
                          {t("payroll:salaryTemplates.salaryVariables.form.isActiveDescription")}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isReadOnly}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}
            </div>
          </div>
        </form>
      </Form>
    </EntityFormPage>
  )
}
