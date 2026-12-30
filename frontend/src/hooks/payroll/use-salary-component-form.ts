import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
  SALARY_COMPONENT_TYPES,
  SALARY_COMPONENT_VALUE_TYPES,
} from "@/config/entities/payroll.config"
import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import {
  useCreateSalaryComponent,
  useUpdateSalaryComponent,
} from "@/hooks/payroll/use-salary-components"
import { toast } from "@/lib/toast"
import type { IFormulaValidationResult, ISalaryComponent } from "@/types/payroll.types"

import { useEffect, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"

const NON_SYSTEM_SOURCES = [COMPONENT_SOURCE.CONSTANT, COMPONENT_SOURCE.FORMULA] as const

const formSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(2, PAYROLL_MESSAGES.VALIDATION.COMPONENT_NAME_MIN),
  type: z.enum(SALARY_COMPONENT_TYPES),
  source: z.enum(NON_SYSTEM_SOURCES),
  valueType: z.enum(SALARY_COMPONENT_VALUE_TYPES),
  isTaxable: z.boolean(),
  formula: z.string().min(1, PAYROLL_MESSAGES.VALIDATION.COMPONENT_FORMULA_REQUIRED),
  description: z.string().optional(),
})

/** Validated form value shape for creating or updating a salary component. */
export type SalaryComponentFormValues = z.infer<typeof formSchema>

interface IUseSalaryComponentFormProps {
  initialData?: ISalaryComponent | null
  onSuccess?: () => void
}

/** Manages salary component form state, formula validation preview, and create/update mutations. */
export function useSalaryComponentForm({
  initialData,
  onSuccess,
}: IUseSalaryComponentFormProps = {}) {
  const form = useForm<SalaryComponentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      name: "",
      type: COMPONENT_TYPE.ADDITION,
      source: COMPONENT_SOURCE.FORMULA,
      valueType: COMPONENT_VALUE_TYPE.CURRENCY,
      isTaxable: true,
      formula: "",
      description: "",
    },
  })

  const { reset, control, setValue, getValues } = form
  const nameValue = useWatch({ control, name: "name" })
  const typeValue = useWatch({ control, name: "type" })
  const codeValue = useWatch({ control, name: "code" })
  const [formulaValidation, setFormulaValidation] = useState<IFormulaValidationResult | null>(null)

  useEffect(() => {
    if (initialData) {
      reset({
        code: initialData.code || "",
        name: initialData.name,
        type: initialData.type,
        source:
          initialData.source === COMPONENT_SOURCE.CONSTANT
            ? COMPONENT_SOURCE.CONSTANT
            : COMPONENT_SOURCE.FORMULA,
        valueType: initialData.valueType || COMPONENT_VALUE_TYPE.CURRENCY,
        isTaxable: Boolean(initialData.isTaxable),
        formula: initialData.formula,
        description: initialData.description || "",
      })
    } else {
      reset({
        code: "",
        name: "",
        type: COMPONENT_TYPE.ADDITION,
        source: COMPONENT_SOURCE.FORMULA,
        valueType: COMPONENT_VALUE_TYPE.CURRENCY,
        isTaxable: true,
        formula: "",
        description: "",
      })
    }
  }, [initialData, reset])

  const createMutation = useCreateSalaryComponent()
  const updateMutation = useUpdateSalaryComponent()
  const isPending = createMutation.isPending || updateMutation.isPending

  const onSubmit = async (values: SalaryComponentFormValues) => {
    if (formulaValidation && !formulaValidation.valid) {
      toast.error(formulaValidation.error || "Công thức Excel chưa hợp lệ")
      return
    }
    try {
      const payload = {
        ...values,
        isTaxable: values.type === COMPONENT_TYPE.ADDITION ? values.isTaxable : false,
      }
      if (initialData?.id) {
        await updateMutation.mutateAsync({ id: initialData.id, ...payload })
        toast.success(PAYROLL_MESSAGES.SUCCESS.UPDATE_SALARY_COMPONENT)
      } else {
        await createMutation.mutateAsync({ ...payload, isActive: true })
        toast.success(PAYROLL_MESSAGES.SUCCESS.CREATE_SALARY_COMPONENT)
      }
      onSuccess?.()
    } catch (err) {
      const error = err as {
        response?: { data?: { message?: string; error?: { message?: string } } }
      }
      toast.error(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          PAYROLL_MESSAGES.ERRORS.SAVE_SALARY_COMPONENT,
      )
    }
  }

  const handleAutoGenerateCode = () => {
    if (nameValue && !getValues("code")) {
      const generatedCode = nameValue
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .trim()
        .split(/\s+/)
        .map((word, i) => (i === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
        .join("")
      if (generatedCode) {
        setValue("code", generatedCode, { shouldValidate: true })
      }
    }
  }

  return {
    form,
    isPending,
    typeValue,
    codeValue,
    setFormulaValidation,
    onSubmit: form.handleSubmit(onSubmit),
    handleAutoGenerateCode,
  }
}
