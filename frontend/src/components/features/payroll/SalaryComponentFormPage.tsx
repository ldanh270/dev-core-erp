import { EntityFormPage } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
} from "@/config/entities/payroll.config"
import { useSalaryComponentForm } from "@/hooks/payroll/use-salary-component-form"
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

interface ISalaryComponentFormPageProps {
  initialData?: ISalaryComponent | null
  isReadOnly?: boolean
  onSuccess: () => void
  onCancel: () => void
  onEdit?: () => void
}

/**
 * Form page for unified SalaryComponent (CONSTANT / FORMULA; ADDITION / DEDUCTION / INFO)
 * powered by ExcelFormulaInput with HyperFormula autocomplete and live preview.
 */
export function SalaryComponentFormPage({
  initialData,
  isReadOnly = false,
  onSuccess,
  onCancel,
  onEdit,
}: ISalaryComponentFormPageProps) {
  const { t } = useLocale()
  const isSystemComponent = Boolean(
    initialData?.isSystem || initialData?.source === COMPONENT_SOURCE.SYSTEM,
  )
  const effectiveReadOnly = isReadOnly || isSystemComponent

  const {
    form,
    isPending,
    typeValue,
    codeValue,
    setFormulaValidation,
    onSubmit,
    handleAutoGenerateCode,
  } = useSalaryComponentForm({ initialData, onSuccess })

  return (
    <EntityFormPage
      title={
        effectiveReadOnly
          ? t("payroll:salaryTemplates.salaryComponents.form.titleView")
          : initialData
            ? t("payroll:salaryTemplates.salaryComponents.form.titleEdit")
            : t("payroll:salaryTemplates.salaryComponents.form.titleCreate")
      }
      isReadOnly={effectiveReadOnly}
      isPending={isPending}
      isDirty={form.formState.isDirty}
      formId="salary-component-form"
      onBack={onCancel}
      onEdit={isSystemComponent ? undefined : onEdit}
      onSubmit={onSubmit}
    >
      <Form {...form}>
        <form id="salary-component-form" onSubmit={onSubmit} className="space-y-6">
          {/* Basic Info */}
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
                          placeholder={t(
                            "payroll:salaryTemplates.salaryComponents.form.namePlaceholder",
                          )}
                          className="rounded-xl border-border shadow-none"
                          disabled={effectiveReadOnly}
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
                        Mã định danh (dùng làm biến trong công thức Excel)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="VD: mealAllowance, bhxh, luongDongBh"
                          className="rounded-xl border-border shadow-none font-mono text-sm"
                          disabled={effectiveReadOnly || Boolean(initialData?.id)}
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
                        disabled={effectiveReadOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Classification */}
          <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
            <div className="px-6 py-4 border-b border-border bg-muted/50">
              <h2 className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.form.classificationTitle")}
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">
                        Loại thành phần <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={effectiveReadOnly}
                      >
                        <FormControl>
                          <SelectTrigger className="rounded-xl border-border shadow-none h-10">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value={COMPONENT_TYPE.ADDITION}>
                            Thu nhập (Cộng vào lương)
                          </SelectItem>
                          <SelectItem value={COMPONENT_TYPE.DEDUCTION}>
                            Khấu trừ (Trừ vào lương)
                          </SelectItem>
                          <SelectItem value={COMPONENT_TYPE.INFO}>
                            Thông tin / Hằng số / Biến trung gian
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">
                        Nguồn giá trị <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={effectiveReadOnly}
                      >
                        <FormControl>
                          <SelectTrigger className="rounded-xl border-border shadow-none h-10">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value={COMPONENT_SOURCE.FORMULA}>Công thức Excel</SelectItem>
                          <SelectItem value={COMPONENT_SOURCE.CONSTANT}>
                            Hằng số / Tham số dùng chung
                          </SelectItem>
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
                        Đơn vị hiển thị <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={effectiveReadOnly}
                      >
                        <FormControl>
                          <SelectTrigger className="rounded-xl border-border shadow-none h-10">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value={COMPONENT_VALUE_TYPE.CURRENCY}>
                            Tiền tệ (VND)
                          </SelectItem>
                          <SelectItem value={COMPONENT_VALUE_TYPE.NUMBER}>Số lượng</SelectItem>
                          <SelectItem value={COMPONENT_VALUE_TYPE.PERCENTAGE}>
                            Phần trăm (%)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {typeValue === COMPONENT_TYPE.ADDITION && (
                <FormField
                  control={form.control}
                  name="isTaxable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border p-4 bg-muted/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-medium">
                          Tính vào thu nhập chịu thuế TNCN
                        </FormLabel>
                        <FormDescription className="text-xs">
                          Bật nếu khoản này cộng vào <code>totalTaxableIncome</code> trước khi tính
                          thuế TNCN. Tắt đối với phụ cấp miễn thuế trong định mức (vd ăn trưa).
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={effectiveReadOnly}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}
            </div>
          </div>

          {/* Excel Formula Section */}
          <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
            <div className="px-6 py-4 border-b border-border bg-muted/50">
              <h2 className="font-semibold text-foreground">Công thức Excel (HyperFormula)</h2>
            </div>
            <div className="p-6">
              <FormField
                control={form.control}
                name="formula"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground">
                      Giá trị hoặc Công thức <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <ExcelFormulaInput
                        value={field.value}
                        onChange={field.onChange}
                        componentCode={codeValue}
                        disabled={effectiveReadOnly}
                        onValidationChange={setFormulaValidation}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </EntityFormPage>
  )
}
