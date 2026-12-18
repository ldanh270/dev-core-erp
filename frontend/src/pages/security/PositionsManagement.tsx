import { PageContainer, PageHeader } from "@/components/common"
import { PositionCardsGrid } from "@/components/features/security/PositionCardsGrid"
import { PositionFormDialog } from "@/components/features/security/PositionFormDialog"
import { PositionsHeaderActions } from "@/components/features/security/PositionsHeaderActions"
import { TRACKER_LABELS, usePositionsManagement } from "@/hooks/security/use-positions-management"
import { useLocale } from "@/hooks/use-locale"

/**
 * PositionsManagement page component.
 * Pure orchestrator managing job positions, descriptions, and task tracker authorization rules.
 */
export default function PositionsManagement() {
  const { t } = useLocale()
  const {
    positions,
    isLoading,
    isOpen,
    setIsOpen,
    editingId,
    name,
    setName,
    code,
    setCode,
    description,
    setDescription,
    allowedTrackers,
    handleOpenCreate,
    handleOpenEdit,
    handleToggleTracker,
    handleSubmit,
    handleDelete,
  } = usePositionsManagement()

  return (
    <PageContainer variant="default">
      <PageHeader
        title={t("security:accessLogs.positions.title")}
        description={t("security:accessLogs.positions.description")}
        actions={<PositionsHeaderActions onOpenCreate={handleOpenCreate} />}
      />

      <PositionCardsGrid
        positions={positions}
        isLoading={isLoading}
        trackerLabels={TRACKER_LABELS}
        onOpenEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      <PositionFormDialog
        open={isOpen}
        editingId={editingId}
        name={name}
        code={code}
        description={description}
        allowedTrackers={allowedTrackers}
        trackerLabels={TRACKER_LABELS}
        onOpenChange={setIsOpen}
        onNameChange={setName}
        onCodeChange={setCode}
        onDescriptionChange={setDescription}
        onToggleTracker={handleToggleTracker}
        onSubmit={handleSubmit}
      />
    </PageContainer>
  )
}
