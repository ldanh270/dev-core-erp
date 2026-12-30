import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { EMPLOYEE_TYPES, getEmployeeTypeLabel } from "@/config/entities/employee.config"
import {
  REQUISITION_PRIORITIES,
  getRequisitionPriorityLabel,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRequisitionApprover } from "@/lib/api/recruitment.api"
import { cn } from "@/lib/utils"
import type { RequisitionFormValues } from "@/schemas/recruitment.schema"

import type { ReactNode } from "react"

import type { UseFormReturn } from "react-hook-form"

function RequisitionFieldWrapper({
  label,
  required,
  error,
  className,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`grid gap-2 ${className ?? ""}`}>
      <Label>
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

function RequisitionApproverField({
  form,
  approverId,
  approvers,
  isLoadingApprovers,
}: {
  form: UseFormReturn<RequisitionFormValues>
  approverId?: string
  approvers: IRequisitionApprover[]
  isLoadingApprovers: boolean
}) {
  const { t } = useLocale()
  const error = form.formState.errors.approverId?.message

  return (
    <RequisitionFieldWrapper
      label={t("recruitment:coreDashboard.createRequisitionDialog.fields.approver")}
      required
      error={error}
    >
      {isLoadingApprovers ? (
        <Skeleton className="h-10 w-full rounded-full" />
      ) : (
        <Select
          value={approverId}
          onValueChange={(value) => {
            form.setValue("approverId", value, { shouldValidate: true })
          }}
          disabled={approvers.length === 0}
        >
          <SelectTrigger className="w-full">
            <SelectValue
              placeholder={t(
                "recruitment:coreDashboard.createRequisitionDialog.fields.approverPlaceholder",
              )}
            />
          </SelectTrigger>
          <SelectContent>
            {approvers.map((approver) => (
              <SelectItem key={approver.id} value={approver.id}>
                {approver.fullName}
                {approver.position ? ` — ${approver.position}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {!isLoadingApprovers && approvers.length === 0 && (
        <p className="text-sm text-destructive">
          {t("recruitment:coreDashboard.createRequisitionDialog.fields.noApproversError")}
        </p>
      )}
    </RequisitionFieldWrapper>
  )
}

/** Props contract for `RequisitionFormFields`. */
export interface IRequisitionFormFieldsProps {
  form: UseFormReturn<RequisitionFormValues>
  employmentType?: string
  priority?: string
  approverId?: string
  targetHireDate?: string
  targetCloseDate?: string
  approvers: IRequisitionApprover[]
  isLoadingApprovers: boolean
}

/**
 * Renders the two-column form field grid (title, employment type, budget, priority,
 * approver selector, target dates, and hiring reason) for `CreateRequisitionDialog`.
 */
export function RequisitionFormFields({
  form,
  employmentType,
  priority,
  approverId,
  targetHireDate,
  targetCloseDate,
  approvers,
  isLoadingApprovers,
}: IRequisitionFormFieldsProps) {
  const { t } = useLocale()
  const errors = form.formState.errors

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.title")}
        required
        error={errors.title?.message}
        className="sm:col-span-2"
      >
        <Input
          placeholder={t(
            "recruitment:coreDashboard.createRequisitionDialog.fields.titlePlaceholder",
          )}
          {...form.register("title")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.employmentType")}
        required
        error={errors.employmentType?.message}
      >
        <Select
          value={employmentType}
          onValueChange={(value) => {
            form.setValue("employmentType", value as RequisitionFormValues["employmentType"], {
              shouldValidate: true,
            })
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EMPLOYEE_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {getEmployeeTypeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.headcount")}
        required
        error={errors.headcount?.message}
      >
        <Input
          type="number"
          inputMode="numeric"
          aria-invalid={Boolean(errors.headcount)}
          className={cn(errors.headcount && "border-destructive focus-visible:ring-destructive")}
          {...form.register("headcount")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.department")}
        error={errors.department?.message}
      >
        <Input
          placeholder={t(
            "recruitment:coreDashboard.createRequisitionDialog.fields.departmentPlaceholder",
          )}
          {...form.register("department")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.positionLevel")}
        error={errors.positionLevel?.message}
      >
        <Input
          placeholder={t(
            "recruitment:coreDashboard.createRequisitionDialog.fields.positionLevelPlaceholder",
          )}
          {...form.register("positionLevel")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.salaryMin")}
        error={errors.salaryMin?.message}
      >
        <Input
          type="number"
          inputMode="numeric"
          placeholder="VND"
          aria-invalid={Boolean(errors.salaryMin)}
          className={cn(errors.salaryMin && "border-destructive focus-visible:ring-destructive")}
          {...form.register("salaryMin")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.salaryMax")}
        error={errors.salaryMax?.message}
      >
        <Input
          type="number"
          inputMode="numeric"
          placeholder="VND"
          aria-invalid={Boolean(errors.salaryMax)}
          className={cn(errors.salaryMax && "border-destructive focus-visible:ring-destructive")}
          {...form.register("salaryMax")}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.priority")}
        required
        error={errors.priority?.message}
      >
        <Select
          value={priority}
          onValueChange={(value) => {
            form.setValue("priority", value as RequisitionFormValues["priority"], {
              shouldValidate: true,
            })
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REQUISITION_PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {getRequisitionPriorityLabel(p)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RequisitionFieldWrapper>

      <RequisitionApproverField
        form={form}
        approverId={approverId}
        approvers={approvers}
        isLoadingApprovers={isLoadingApprovers}
      />

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.targetHireDate")}
        error={errors.targetHireDate?.message}
      >
        <DatePicker
          value={targetHireDate || null}
          size="sm"
          onChange={(val) => {
            form.setValue("targetHireDate", val || "", {
              shouldValidate: true,
              shouldDirty: true,
            })
          }}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.targetCloseDate")}
        error={errors.targetCloseDate?.message}
      >
        <DatePicker
          value={targetCloseDate || null}
          size="sm"
          onChange={(val) => {
            form.setValue("targetCloseDate", val || "", {
              shouldValidate: true,
              shouldDirty: true,
            })
          }}
        />
      </RequisitionFieldWrapper>

      <RequisitionFieldWrapper
        label={t("recruitment:coreDashboard.createRequisitionDialog.fields.reason")}
        error={errors.reason?.message}
        className="sm:col-span-2"
      >
        <Textarea
          placeholder={t(
            "recruitment:coreDashboard.createRequisitionDialog.fields.reasonPlaceholder",
          )}
          {...form.register("reason")}
        />
      </RequisitionFieldWrapper>
    </div>
  )
}
