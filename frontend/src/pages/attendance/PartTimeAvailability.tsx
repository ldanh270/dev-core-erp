import { PageContainer, PageHeader } from "@/components/common"
import { AdminPartTimeAvailabilityView } from "@/components/features/attendance/part-time-availability/AdminPartTimeAvailabilityView"
import { useLocale } from "@/hooks/use-locale"

/**
 * Route entry page switching between admin and employee part-time availability views by permission.
 */
export default function PartTimeAvailabilityPage() {
  const { t } = useLocale()

  // Admin-only page: assign shifts within employee-declared free-time windows.
  return (
    <PageContainer variant="table">
      <PageHeader
        title={t("attendance:partTime.page.title")}
        description={t("attendance:partTime.page.description")}
      />
      <AdminPartTimeAvailabilityView />
    </PageContainer>
  )
}
