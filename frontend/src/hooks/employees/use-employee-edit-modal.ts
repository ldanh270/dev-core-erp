import type { IEmployee, IUpdateEmployeeDto } from "@/types/employee.types"

import { useMemo } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { buildEmployeeEditFormValues } from "./build-employee-edit-form-values.util"
import { type EmployeeEditFormValues, employeeEditFormSchema } from "./employee-edit-form.schema"
import { useUpdateEmployee } from "./queries/use-employee-query"

/** Form state + mutation for EmployeeEditDrawer. */
export function useEmployeeEditModal(employee: IEmployee | null, isOpen: boolean) {
  const updateMutation = useUpdateEmployee()
  const formValues = useMemo(
    () => (employee && isOpen ? buildEmployeeEditFormValues(employee) : undefined),
    [employee, isOpen],
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EmployeeEditFormValues>({
    resolver: zodResolver(employeeEditFormSchema),
    mode: "onBlur",
    values: formValues,
  })

  const onSubmitEmployee = async (data: EmployeeEditFormValues) => {
    if (!employee) return
    const formattedData: IUpdateEmployeeDto = {
      ...data,
      password: data.password === "" ? undefined : data.password,
      phone: data.phone === "" ? null : data.phone,
      position: data.position === "" ? null : data.position,
      positionId: data.positionId === "" ? null : data.positionId,
      managerId: data.managerId === "" ? null : data.managerId,
      dateOfBirth: data.dateOfBirth === "" ? null : data.dateOfBirth,
      nationalId: data.nationalId === "" ? null : data.nationalId,
      address: data.address === "" ? null : data.address,
      startDate: data.startDate === "" ? null : data.startDate,
      endDate: data.endDate === "" ? null : data.endDate,
    }
    await updateMutation.mutateAsync({ id: employee.id, data: formattedData })
  }

  return {
    register,
    setValue,
    handleSubmit,
    watch,
    onSubmitEmployee,
    errors,
    isPending: updateMutation.isPending,
  }
}
