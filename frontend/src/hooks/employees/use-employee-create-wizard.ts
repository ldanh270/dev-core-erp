import { ROUTES } from "@/config/routes.config"
import { useCreateEmployee } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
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

import { useState } from "react"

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

  const [defaultEmployeeCode] = useState(
    () => `Outfiz${10000 + (window.crypto.getRandomValues(new Uint32Array(1))[0] % 90000)}`,
  )

  const [formData, setFormData] = useState<IEmployeeWizardFormData>(() =>
    getInitialWizardFormData(defaultEmployeeCode),
  )

  const createEmployeeMutation = useCreateEmployee()

  const updateField = <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value }
      if (field === "autoGenUsername" && value === true) {
        next.username = prev.employeeCode || defaultEmployeeCode
      }
      if (field === "employeeCode" && prev.autoGenUsername) {
        next.username = String(value)
      }
      return next
    })
  }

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
      await createEmployeeMutation.mutateAsync({
        fullName: formData.fullName,
        email: formData.email || `${formData.username}@company.com`,
        username: formData.username,
        password: formData.password || "Password@123",
        phone: formData.phone,
        positionId: formData.positionId || undefined,
        employeeType: "FULL_TIME",
        workScheduleType: formData.workScheduleType as "FULL_TIME" | "PART_TIME",
        role: formData.role,
        nationalId: formData.nationalId || undefined,
        address: formData.permanentAddress || formData.currentAddress || undefined,
        startDate: formData.startDate,
        dateOfBirth: formData.dateOfBirth || undefined,
      })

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
