import { EntityFormPage } from "@/components/common"
import { CreateApplicationFormsList } from "@/components/features/application/CreateApplicationFormsList"
import { CreateApplicationInfoSection } from "@/components/features/application/CreateApplicationInfoSection"
import { useCreateApplicationPage } from "@/hooks/application/use-create-application-page"
import { useLocale } from "@/hooks/use-locale"

/**
 * Standardized CreateApplicationPage workflow.
 * Pure dumb UI; route params, type labels, and form actions live in `useCreateApplicationPage`.
 */
export default function CreateApplicationPage() {
  const { t } = useLocale()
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

  const submitLabel = isSubmitting
    ? t("application:createPage.submitting")
    : forms.length === 1
      ? t("application:createPage.submitSingle")
      : t("application:createPage.submitMultiple", { count: forms.length })

  return (
    <EntityFormPage
      title={t("application:createPage.title", { typeLabel: typeLabel.toLowerCase() })}
      onBack={handleBack}
      onSubmit={handleSubmitForm}
      submitLabel={submitLabel}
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
