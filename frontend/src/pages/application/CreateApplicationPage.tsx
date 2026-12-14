import { EntityFormPage } from "@/components/common"
import { CreateApplicationFormsList } from "@/components/features/application/CreateApplicationFormsList"
import { CreateApplicationInfoSection } from "@/components/features/application/CreateApplicationInfoSection"
import { useCreateApplicationPage } from "@/hooks/application/use-create-application-page"

/**
 * Standardized CreateApplicationPage workflow.
 * Pure dumb UI; route params, type labels, and form actions live in `useCreateApplicationPage`.
 */
export default function CreateApplicationPage() {
  const {
    type,
    typeLabel,
    user,
    forms,
    addForm,
    removeForm,
    updateForm,
    assignedToId,
    setAssignedToId,
    approvers,
    employees,
    isSubmitting,
    handleBack,
    handleUpdatePrimaryForm,
    handleSubmitForm,
  } = useCreateApplicationPage()

  return (
    <EntityFormPage
      title={`Tạo mới ${typeLabel.toLowerCase()}`}
      onBack={handleBack}
      onSubmit={handleSubmitForm}
      submitLabel={isSubmitting ? "Đang gửi..." : `Gửi ${forms.length} đơn`}
      isPending={isSubmitting}
    >
      <CreateApplicationInfoSection
        type={type}
        form={forms[0]}
        set={handleUpdatePrimaryForm}
        assignedToId={assignedToId}
        setAssignedToId={setAssignedToId}
        user={user}
        approvers={approvers}
      />

      <CreateApplicationFormsList
        type={type}
        typeLabel={typeLabel}
        forms={forms}
        employees={employees}
        onAddForm={addForm}
        onRemoveForm={removeForm}
        onUpdateForm={updateForm}
      />
    </EntityFormPage>
  )
}
