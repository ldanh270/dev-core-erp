import { PageContainer, PageHeader } from "@/components/common"
import { PersonalAttendanceSchedulePanel } from "@/components/features/attendance/PersonalAttendanceSchedulePanel"
import { useLocale } from "@/hooks/use-locale"

export function EmployeeMyScheduleView() {
  const { t } = useLocale()

  return (
    <PageContainer variant="default" className="space-y-6">
      <PageHeader
        title={t("attendance:scannerCalendar.mySchedule.title")}
        description={t("attendance:scannerCalendar.mySchedule.description")}
      />

      <PersonalAttendanceSchedulePanel />
    </PageContainer>
  )
}
