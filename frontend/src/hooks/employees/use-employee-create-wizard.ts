import { ROUTES } from "@/config/routes.config"
import { API_ENDPOINTS } from "@/config/api.config"
import {
  useCreateEmployee,
  useNextEmployeeCode,
} from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import apiClient from "@/lib/api-client"
import {
  getBioFieldError,
  getJobFieldError,
  hasRequiredEmployeeFields,
} from "@/lib/employee-form-validation"
import { routerNavigate } from "@/lib/router-navigator"
import { toast } from "@/lib/toast"
import type {
  IEducationItem,
  IEmployeeWizardFormData,
  IExperienceItem,
  IFamilyMemberItem,
  WizardTab,
} from "@/types/employee-wizard.types"
import type { EmployeeType, WorkScheduleType } from "@/types/employee.types"

import { useCallback, useEffect, useState } from "react"

import {
  createEducationItem,
  createExperienceItem,
  createFamilyMemberItem,
  getInitialWizardFormData,
} from "./employee-wizard-initial-state"

/**
 * Manages the multi-step employee creation wizard workflow.
 * Handles tab navigation guards, validation checks, confirmation modals, and final payload submission.
 *
 * @returns State and event handlers for the employee creation wizard
 */
export function useEmployeeCreateWizard() {
  const { t } = useLocale()
  const [activeTab, setActiveTab] = useState<WizardTab>("bio")
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  const DEFAULT_FALLBACK_CODE = "Emp0001"
  const { data: fetchedNextCode } = useNextEmployeeCode()
  const [hasEditedCode, setHasEditedCode] = useState(false)

  const [formData, setFormData] = useState<IEmployeeWizardFormData>(() =>
    getInitialWizardFormData(DEFAULT_FALLBACK_CODE),
  )

  useEffect(() => {
    if (!fetchedNextCode || hasEditedCode) return
    setFormData((prev) => ({
      ...prev,
      employeeCode: fetchedNextCode,
      ...(prev.autoGenUsername ? { username: fetchedNextCode.toLowerCase() } : {}),
    }))
  }, [fetchedNextCode, hasEditedCode])

  const createEmployeeMutation = useCreateEmployee()

  const updateField = useCallback(
    <K extends keyof IEmployeeWizardFormData>(field: K, value: IEmployeeWizardFormData[K]) => {
      if (field === "employeeCode") {
        setHasEditedCode(true)
      }
      setFormData((prev) => {
        const next = { ...prev, [field]: value }
        const effectiveCode = prev.employeeCode || fetchedNextCode || DEFAULT_FALLBACK_CODE
        if (field === "autoGenUsername" && value === true) {
          next.username = effectiveCode.toLowerCase()
        }
        if (field === "employeeCode" && prev.autoGenUsername) {
          next.username = String(value).trim().toLowerCase()
        }
        return next
      })
    },
    [fetchedNextCode],
  )

  // Education helpers
  const addEducation = () =>
    setFormData((prev) => ({ ...prev, educations: [...prev.educations, createEducationItem()] }))

  const updateEducation = (id: string, field: keyof IEducationItem, value: string) =>
    setFormData((prev) => ({
      ...prev,
      educations: prev.educations.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }))

  const removeEducation = (id: string) =>
    setFormData((prev) => ({
      ...prev,
      educations: prev.educations.filter((item) => item.id !== id),
    }))

  // Experience helpers
  const addExperience = () =>
    setFormData((prev) => ({ ...prev, experiences: [...prev.experiences, createExperienceItem()] }))

  const updateExperience = (id: string, field: keyof IExperienceItem, value: string) =>
    setFormData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }))

  const removeExperience = (id: string) =>
    setFormData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }))

  // Family Member helpers
  const addFamilyMember = () =>
    setFormData((prev) => ({
      ...prev,
      familyMembers: [...prev.familyMembers, createFamilyMemberItem()],
    }))

  const updateFamilyMember = (
    id: string,
    field: keyof IFamilyMemberItem,
    value: string | boolean,
  ) =>
    setFormData((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }))

  const removeFamilyMember = (id: string) =>
    setFormData((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((item) => item.id !== id),
    }))

  const validateTab = (tab: WizardTab): boolean => {
    if (tab === "bio") {
      const hasError =
        getBioFieldError("fullName", formData.fullName) ||
        getBioFieldError("phone", formData.phone) ||
        getBioFieldError("email", formData.email)

      if (hasError) toast.error(t("employees:directoryWizard.wizard.toasts.checkBio"))
      return !hasError
    }

    if (tab === "job") {
      const hasError =
        getJobFieldError("employeeCode", formData.employeeCode) ||
        getJobFieldError("positionId", formData.positionId) ||
        getJobFieldError("department", formData.department) ||
        getJobFieldError("workLocation", formData.workLocation) ||
        getJobFieldError("startDate", formData.startDate)

      if (hasError) toast.error(t("employees:directoryWizard.wizard.toasts.checkJob"))
      return !hasError
    }

    return true
  }

  const moveToTab = (nextTab: WizardTab) => {
    const getTabOrder = (tab: WizardTab): number => {
      if (tab === "bio") return 0
      if (tab === "job") return 1
      return 2
    }
    if (getTabOrder(nextTab) > getTabOrder(activeTab)) {
      setHasAttemptedSubmit(true)
      if (!validateTab(activeTab)) return
    }
    setActiveTab(nextTab)
    setHasAttemptedSubmit(false)
  }

  const handleNextTab = () => {
    if (activeTab === "family") {
      setIsConfirmModalOpen(true)
      return
    }
    moveToTab(activeTab === "bio" ? "job" : "family")
  }

  const handleFinalSubmit = async () => {
    setHasAttemptedSubmit(true)

    if (!hasRequiredEmployeeFields(formData)) {
      toast.error(t("employees:directoryWizard.wizard.toasts.checkRequiredFields"))
      setIsConfirmModalOpen(false)
      setActiveTab("bio")
      return
    }

    try {
      const normalizedUsername = formData.username.trim().toLowerCase()
      const createdResponse = (await createEmployeeMutation.mutateAsync({
        fullName: formData.fullName,
        email: formData.email || `${normalizedUsername}@company.com`,
        username: normalizedUsername,
        employeeCode: formData.employeeCode.trim() || undefined,
        managerId: formData.managerId || undefined,
        password: formData.password || "Password@123",
        phone: formData.phone,
        positionId: formData.positionId || undefined,
        employeeType: (formData.employeeType || "FULL_TIME") as EmployeeType,
        workScheduleType: (formData.workScheduleType || "FULL_TIME") as WorkScheduleType,
        role: formData.role,
        nationalId: formData.nationalId || undefined,
        address: formData.permanentAddress || formData.currentAddress || undefined,
        startDate: formData.startDate,
        dateOfBirth: formData.dateOfBirth || undefined,
      })) as { id?: string; data?: { id?: string } } | undefined

      const createdEmployeeId = createdResponse?.id ?? createdResponse?.data?.id
      if (createdEmployeeId && formData.salaryTemplateId) {
        try {
          await apiClient.post(
            `${API_ENDPOINTS.PAYROLL.EMPLOYEE_SALARY_CONFIG}/${createdEmployeeId}/salary-config`,
            {
              templateId: formData.salaryTemplateId,
              baseSalary: Number(formData.baseSalary ?? 0),
              effectiveFrom: formData.startDate
                ? new Date(formData.startDate).toISOString()
                : new Date().toISOString(),
              note: "Khởi tạo tự động khi tạo hồ sơ nhân viên",
            },
          )
        } catch {
          toast.warning(
            "Đã tạo nhân viên nhưng chưa thể gắn cấu hình lương ban đầu; vui lòng thiết lập ở mục Cấu hình lương NV.",
          )
        }
      }

      toast.success(t("employees:directoryWizard.wizard.toasts.createSuccess"))
      setIsConfirmModalOpen(false)
      routerNavigate(ROUTES.HRM.EMPLOYEES)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(
        error.response?.data?.message || t("employees:directoryWizard.wizard.toasts.createError"),
      )
      setIsConfirmModalOpen(false)
    }
  }

  return {
    activeTab,
    moveToTab,
    formData,
    updateField,

    // Sub-lists
    addEducation,
    updateEducation,
    removeEducation,

    addExperience,
    updateExperience,
    removeExperience,

    addFamilyMember,
    updateFamilyMember,
    removeFamilyMember,

    // Actions
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    handleNextTab,
    handleFinalSubmit,
    isSubmitting: createEmployeeMutation.isPending,
    hasAttemptedSubmit,
  }
}
