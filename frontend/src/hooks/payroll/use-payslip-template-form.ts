import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import {
  useCreatePayslipTemplate,
  useUpdatePayslipTemplate,
} from "@/hooks/payroll/use-payslip-templates"
import { toast } from "@/lib/toast"
import {
  type CreatePayslipTemplateFormData,
  createPayslipTemplateSchema,
} from "@/schemas/payroll.schema"
import type { IPayslipTemplate, ISalaryComponent } from "@/types/payroll.types"

import { useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"

/** Extended payslip template form state including component ordering and formula overrides. */
export interface IExtendedFormData extends CreatePayslipTemplateFormData {
  components: Array<{
    componentId: string
    overrideFormula?: string
    _name?: string
    _code?: string
    _displayName?: string
    _isDisplayed?: boolean
  }>
}

interface IUsePayslipTemplateFormProps {
  initialData?: IPayslipTemplate | null
  onSuccess?: () => void
}

/** Manages payslip template form state, ordered salary component selection, and create/update mutations. */
export function usePayslipTemplateForm({ initialData, onSuccess }: IUsePayslipTemplateFormProps) {
  const { mutateAsync: createTemplate, isPending: isCreating } = useCreatePayslipTemplate()
  const { mutateAsync: updateTemplate, isPending: isUpdating } = useUpdatePayslipTemplate()
  const isPending = isCreating || isUpdating

  const [isModalOpen, setIsModalOpen] = useState(false)

  const form = useForm<IExtendedFormData>({
    resolver: zodResolver(createPayslipTemplateSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      defaultForType: initialData?.defaultForType ?? null,
      defaultForSchedule: initialData?.defaultForSchedule ?? null,
      isDefault: Boolean(initialData?.isDefault),
      components:
        initialData?.components?.map((c) => ({
          componentId: c.componentId,
          overrideFormula: c.overrideFormula || c.component.formula || undefined,
          _name: c.component.name,
          _code: c.component.code,
          _displayName: c.displayName || c.component.name,
          _isDisplayed: true,
        })) || [],
    },
  })

  const { fields, append, remove, swap } = useFieldArray({
    control: form.control,
    name: "components",
  })

  const existingComponentIds = fields.map((f) => f.componentId)

  const handleSelectComponents = (selectedComps: ISalaryComponent[]) => {
    selectedComps.forEach((comp) => {
      append({
        componentId: comp.id,
        overrideFormula: comp.formula,
        _name: comp.name,
        _code: comp.code,
        _displayName: comp.name,
        _isDisplayed: true,
      })
    })
  }

  const moveComponentUp = (index: number) => {
    if (index > 0) swap(index, index - 1)
  }

  const moveComponentDown = (index: number) => {
    if (index < fields.length - 1) swap(index, index + 1)
  }

  const onSubmit = async (data: IExtendedFormData) => {
    try {
      const payload = {
        name: data.name,
        description: data.description,
        defaultForType: data.defaultForType || null,
        defaultForSchedule: data.defaultForSchedule || null,
        isDefault: Boolean(data.isDefault),
        components: data.components.map((c, idx) => ({
          componentId: c.componentId,
          displayName: c._displayName?.trim() || null,
          overrideFormula: c.overrideFormula?.trim() || null,
          sortOrder: (idx + 1) * 10,
        })),
      }
      if (initialData?.id) {
        await updateTemplate({ id: initialData.id, ...payload })
        toast.success(PAYROLL_MESSAGES.SUCCESS.UPDATE_PAYSLIP_TEMPLATE)
      } else {
        await createTemplate(payload)
        toast.success(PAYROLL_MESSAGES.SUCCESS.CREATE_PAYSLIP_TEMPLATE)
      }
      form.reset()
      onSuccess?.()
    } catch {
      toast.error(PAYROLL_MESSAGES.ERRORS.SAVE_PAYSLIP_TEMPLATE)
    }
  }

  return {
    form,
    fields,
    append,
    remove,
    moveComponentUp,
    moveComponentDown,
    existingComponentIds,
    handleSelectComponents,
    isModalOpen,
    setIsModalOpen,
    isPending,
    onSubmit,
  }
}
