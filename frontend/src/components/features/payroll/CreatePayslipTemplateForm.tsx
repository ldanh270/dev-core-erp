import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { Button } from "@/components/ui/button"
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
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  type IExtendedFormData,
  usePayslipTemplateForm,
} from "@/hooks/payroll/use-payslip-template-form"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { ArrowDown, ArrowUp, ChevronLeft, Minus, Plus } from "lucide-react"
import type { FieldArrayWithId, UseFormReturn } from "react-hook-form"

import { SalaryComponentSelectModal } from "./SalaryComponentSelectModal"

/**
 * Form presenter component for creating or editing payslip templates with component rules.
 */
export interface ICreatePayslipTemplateFormProps {
  initialData?: IPayslipTemplate | null
  isReadOnly?: boolean
  onSuccess?: () => void
  onCancel?: () => void
  onEdit?: () => void
}

/** Presenter card for template code, name, and description inputs. */
function TemplateBasicInfoCard({
  form,
  isReadOnly,
}: {
  form: UseFormReturn<IExtendedFormData>
  isReadOnly?: boolean
}) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.payslipTemplates.form.basicInfoTitle")}
        </h2>
      </div>
      <div className="p-6 space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.payslipTemplates.form.nameLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder={t("payroll:salaryTemplates.payslipTemplates.form.namePlaceholder")}
                  {...field}
                  className="rounded-full border-border shadow-none"
                  disabled={isReadOnly}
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
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.payslipTemplates.form.descriptionLabel")}
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t(
                    "payroll:salaryTemplates.payslipTemplates.form.descriptionPlaceholder",
                  )}
                  {...field}
                  className="rounded-xl border-border shadow-none min-h-25 resize-y"
                  disabled={isReadOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Default onboarding pre-fill rules */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
          <FormField
            control={form.control}
            name="defaultForSchedule"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-muted-foreground">
                  Mặc định cho lịch làm việc
                </FormLabel>
                <Select
                  value={field.value ?? "NONE"}
                  onValueChange={(v) => field.onChange(v === "NONE" ? null : v)}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-xl h-10">
                      <SelectValue placeholder="Không áp dụng" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="NONE">Không chọn</SelectItem>
                    <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="defaultForType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-muted-foreground">
                  Mặc định cho loại nhân viên
                </FormLabel>
                <Select
                  value={field.value ?? "NONE"}
                  onValueChange={(v) => field.onChange(v === "NONE" ? null : v)}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-xl h-10">
                      <SelectValue placeholder="Không áp dụng" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="NONE">Không chọn</SelectItem>
                    <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                    <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                    <SelectItem value="INTERN">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isDefault"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border px-3.5 py-2.5 mt-5">
                <FormLabel className="text-xs font-medium text-foreground">
                  Mẫu mặc định chung
                </FormLabel>
                <FormControl>
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                    disabled={isReadOnly}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  )
}

/** Presenter table listing selected salary components and formula ordering. */
function TemplateSalaryComponentsTable({
  form,
  fields,
  remove,
  moveComponentUp,
  moveComponentDown,
  isReadOnly,
  onOpenSelectModal,
}: {
  form: UseFormReturn<IExtendedFormData>
  fields: FieldArrayWithId<IExtendedFormData, "components", "id">[]
  remove: (index: number) => void
  moveComponentUp: (index: number) => void
  moveComponentDown: (index: number) => void
  isReadOnly?: boolean
  onOpenSelectModal: () => void
}) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50 flex items-center justify-between">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.payslipTemplates.form.componentsSectionTitle")}
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {t("payroll:salaryTemplates.payslipTemplates.form.copyExistingLabel")}
          </span>
          <Select disabled={isReadOnly}>
            <SelectTrigger className="w-50 rounded-full border-border h-11 bg-card shadow-none focus:ring-1 focus:ring-primary">
              <SelectValue
                placeholder={t(
                  "payroll:salaryTemplates.payslipTemplates.form.copyExistingPlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent className="border-border rounded-xl shadow-sm">
              <SelectItem value="none" disabled>
                {t("payroll:salaryTemplates.payslipTemplates.form.copyExistingEmpty")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="p-6">
        <div className="border border-border rounded-xl overflow-hidden bg-background mb-4">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colComponentName")}
                </TableHead>
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colDisplayName")}
                </TableHead>
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colFormula")}
                </TableHead>
                <TableHead className="text-center font-semibold text-foreground w-20">
                  {t("actions.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border-primary text-primary hover:bg-primary/10 shadow-none px-6"
                      onClick={onOpenSelectModal}
                      disabled={isReadOnly}
                    >
                      <Plus className="size-4  mr-2" />
                      {t("payroll:salaryTemplates.payslipTemplates.form.addComponent")}
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                fields.map((field, index) => (
                  <TableRow key={field.id} className="border-b border-border hover:bg-muted/50">
                    <TableCell>
                      <Input
                        disabled
                        value={field._name}
                        className="bg-transparent border-none shadow-none text-foreground px-0 disabled:opacity-100"
                      />
                    </TableCell>
                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`components.${index}._displayName`}
                        render={({ field: inputField }) => (
                          <Input
                            {...inputField}
                            className="rounded-full border-border shadow-none h-8 text-foreground"
                            disabled={isReadOnly}
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell className="min-w-72">
                      <FormField
                        control={form.control}
                        name={`components.${index}.overrideFormula`}
                        render={({ field: inputField }) => (
                          <ExcelFormulaInput
                            value={inputField.value || ""}
                            onChange={inputField.onChange}
                            componentCode={field._code}
                            disabled={isReadOnly}
                            showQuickChips={false}
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => moveComponentUp(index)}
                          disabled={isReadOnly || index === 0}
                          title="Đưa lên"
                        >
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => moveComponentDown(index)}
                          disabled={isReadOnly || index === fields.length - 1}
                          title="Đưa xuống"
                        >
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            remove(index)
                          }}
                          disabled={isReadOnly}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {!isReadOnly && fields.length > 0 && (
          <div className="flex justify-center mt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-primary text-primary hover:bg-primary/10 shadow-none px-6"
              onClick={onOpenSelectModal}
            >
              <Plus className="size-4  mr-2" />
              {t("payroll:salaryTemplates.payslipTemplates.form.addComponent")}
            </Button>
          </div>
        )}
        {form.formState.errors.components?.root && (
          <p className="text-sm font-medium text-destructive mt-2 text-center">
            {form.formState.errors.components.root.message}
          </p>
        )}
      </div>
    </div>
  )
}

/** Presenter footer containing submission and cancel buttons for template form. */
function TemplateFormFooter({
  isReadOnly,
  isPending,
  isDirty,
  onCancel,
  onEdit,
}: {
  isReadOnly?: boolean
  isPending?: boolean
  isDirty?: boolean
  onCancel?: () => void
  onEdit?: () => void
}) {
  const { t } = useLocale()

  return (
    <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 px-6 py-4 bg-background border-t border-border">
      {isReadOnly ? (
        <>
          <Button
            key="close-btn"
            type="button"
            variant="outline"
            className="rounded-full border-border hover:bg-accent shadow-none px-8"
            onClick={onCancel}
          >
            {t("actions.close")}
          </Button>
          <Button
            key="edit-btn"
            type="button"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none px-8"
            onClick={(e) => {
              e.preventDefault()
              onEdit?.()
            }}
          >
            {t("actions.edit")}
          </Button>
        </>
      ) : (
        <>
          <Button
            key="cancel-btn"
            type="button"
            variant="outline"
            className="rounded-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground shadow-none px-8"
            onClick={onCancel}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            key="save-btn"
            type="submit"
            form="create-template-form"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none px-10"
            disabled={isPending || !isDirty}
          >
            {isPending ? t("payroll:salaryTemplates.common.saving") : t("actions.save")}
          </Button>
        </>
      )}
    </div>
  )
}

/** Master form component allowing creation and editing of payslip templates. */
export function CreatePayslipTemplateForm({
  initialData,
  isReadOnly = false,
  onSuccess,
  onCancel,
  onEdit,
}: ICreatePayslipTemplateFormProps) {
  const { t } = useLocale()
  const {
    form,
    fields,
    remove,
    moveComponentUp,
    moveComponentDown,
    existingComponentIds,
    handleSelectComponents,
    isModalOpen,
    setIsModalOpen,
    isPending,
    onSubmit,
  } = usePayslipTemplateForm({ initialData, onSuccess })

  return (
    <div className="flex flex-col h-full min-h-screen bg-muted/30">
      <div className="sticky top-0 z-10 flex items-center gap-4 px-6 py-4 bg-background border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="rounded-full hover:bg-accent"
        >
          <ChevronLeft className="size-5  text-foreground" />
        </Button>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {isReadOnly
            ? t("payroll:salaryTemplates.payslipTemplates.form.titleView")
            : initialData
              ? t("payroll:salaryTemplates.payslipTemplates.form.titleEdit")
              : t("payroll:salaryTemplates.payslipTemplates.form.titleCreate")}
        </h1>
      </div>

      <div className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        <Form {...form}>
          <form
            id="create-template-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <TemplateBasicInfoCard form={form} isReadOnly={isReadOnly} />

            <TemplateSalaryComponentsTable
              form={form}
              fields={fields}
              remove={remove}
              moveComponentUp={moveComponentUp}
              moveComponentDown={moveComponentDown}
              isReadOnly={isReadOnly}
              onOpenSelectModal={() => setIsModalOpen(true)}
            />
          </form>
        </Form>
      </div>

      <TemplateFormFooter
        isReadOnly={isReadOnly}
        isPending={isPending}
        isDirty={form.formState.isDirty}
        onCancel={onCancel}
        onEdit={onEdit}
      />

      <SalaryComponentSelectModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        existingComponentIds={existingComponentIds}
        onSelect={handleSelectComponents}
      />
    </div>
  )
}
