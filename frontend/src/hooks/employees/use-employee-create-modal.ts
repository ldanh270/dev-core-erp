import {
  EMPLOYEE_STATUSES,
  EMPLOYMENT_CATEGORY_TYPES,
  WORK_SCHEDULE_TYPE,
  WORK_SCHEDULE_TYPES,
} from "@/config/entities/employee.config"
import { useRoles } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import { toast } from "@/lib/toast"
import type { ICreateEmployeeDto } from "@/types/employee.types"

import { useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useCreateEmployee } from "./queries/use-employee-query"

const createSchema = z.object({
  fullName: z
    .string()
    .min(2, { error: () => i18n.t("employees:directoryWizard.validation.fullNameMin") })
    .max(100, { error: () => i18n.t("employees:directoryWizard.validation.fullNameMax") })
    .trim(),

  username: z
    .string()
    .min(3, { error: () => i18n.t("employees:directoryWizard.validation.usernameMin") })
    .max(50, { error: () => i18n.t("employees:directoryWizard.validation.usernameMax") })
    .trim(),

  email: z
    .string()
    .email({ error: () => i18n.t("employees:directoryWizard.validation.emailInvalid") })
    .trim(),

  password: z
    .string()
    .min(8, { error: () => i18n.t("employees:directoryWizard.validation.passwordMin") })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
      error: () => i18n.t("employees:directoryWizard.validation.passwordComplexity"),
    }),

  role: z
    .string()
    .min(1, { error: () => i18n.t("employees:directoryWizard.validation.roleRequired") }),
  employeeType: z.enum(EMPLOYMENT_CATEGORY_TYPES),
  workScheduleType: z.enum(WORK_SCHEDULE_TYPES), // full_time | part_time schedule model
  status: z.enum(EMPLOYEE_STATUSES).optional(),

  phone: z
    .string()
    .refine((val) => val === "" || /^[0-9+\-\s()]{7,20}$/.test(val), {
      error: () => i18n.t("employees:directoryWizard.validation.phoneInvalid"),
    })
    .optional(),

  position: z
    .string()
    .max(100, { error: () => i18n.t("employees:directoryWizard.validation.positionMax") })
    .optional(),
  positionId: z.string().optional(),

  dateOfBirth: z
    .string()
    .refine((val) => val === "" || !isNaN(Date.parse(val)), {
      error: () => i18n.t("employees:directoryWizard.validation.dateOfBirthInvalid"),
    })
    .optional(),

  nationalId: z
    .string()
    .refine((val) => val === "" || (val.length >= 9 && val.length <= 20), {
      error: () => i18n.t("employees:directoryWizard.validation.nationalIdLength"),
    })
    .optional(),

  address: z
    .string()
    .max(500, { error: () => i18n.t("employees:directoryWizard.validation.addressMax") })
    .optional(),

  startDate: z
    .string()
    .refine((val) => val === "" || !isNaN(Date.parse(val)), {
      error: () => i18n.t("employees:directoryWizard.validation.startDateInvalid"),
    })
    .optional(),
})

export type CreateEmployeeFormValues = z.infer<typeof createSchema>
type CreateFormValues = CreateEmployeeFormValues

/**
 * Custom hook to manage employeecreatemodal.
 */
/**
 * Manages form state and validation for the quick employee creation dialog.
 * Handles automatic username/password generation, role selection, and submission mutation.
 *
 * @param onClose - Callback invoked when closing or completing modal workflow
 * @returns Form controls, submission handler, and loading state
 */
export function useEmployeeCreateModal(onClose: () => void) {
  const { t } = useLocale()
  const createMutation = useCreateEmployee()
  const { data: rolesData, isLoading: isLoadingRoles } = useRoles()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    mode: "onBlur", // Validate field inputs immediately on blur
    defaultValues: {
      role: "",
      employeeType: EMPLOYMENT_CATEGORY_TYPES[0],
      workScheduleType: WORK_SCHEDULE_TYPE.FULL_TIME, // default new hires to company shift model
      status: EMPLOYEE_STATUSES[0],
    },
  })

  // Dynamically set default role when roles finish loading
  useEffect(() => {
    if (rolesData?.data) {
      const defaultRole = rolesData.data.find((r) => r.isDefault)?.name || "employee"
      reset({
        role: defaultRole,
        employeeType: EMPLOYMENT_CATEGORY_TYPES[0],
        workScheduleType: WORK_SCHEDULE_TYPE.FULL_TIME,
        status: EMPLOYEE_STATUSES[0],
      })
    }
  }, [rolesData, reset])

  const onSubmit = async (data: CreateFormValues) => {
    try {
      const formattedData: ICreateEmployeeDto = {
        ...data,
        phone: data.phone === "" ? undefined : data.phone,
        position: data.position === "" ? undefined : data.position,
        positionId: data.positionId === "" ? undefined : data.positionId,
        dateOfBirth: data.dateOfBirth === "" ? undefined : data.dateOfBirth,
        nationalId: data.nationalId === "" ? undefined : data.nationalId,
        address: data.address === "" ? undefined : data.address,
        startDate: data.startDate === "" ? undefined : data.startDate,
      }
      await createMutation.mutateAsync(formattedData)
      reset()
      onClose()
    } catch (error) {
      console.error(error)
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      const errorMsg =
        err.response?.data?.error?.message ||
        t("employees:directoryWizard.createModal.errorFallback")
      toast.error(errorMsg)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return {
    register,
    setValue,
    watch,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    isPending: createMutation.isPending,
    handleClose,
    roles: rolesData?.data || [],
    isLoadingRoles,
  }
}
