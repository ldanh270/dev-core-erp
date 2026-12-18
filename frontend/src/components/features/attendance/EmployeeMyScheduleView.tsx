import { PageContainer, PageHeader } from "@/components/common"
import { PersonalAttendanceSchedulePanel } from "@/components/features/attendance/PersonalAttendanceSchedulePanel"
import { useLocale } from "@/hooks/use-locale"

export function EmployeeMyScheduleView() {
  const { t } = useLocale()

  return (
    <PageContainer variant="table" className="gap-4 overflow-y-auto lg:overflow-hidden">
      <PageHeader
        title={t("attendance:scannerCalendar.mySchedule.title")}
        description={t("attendance:scannerCalendar.mySchedule.description")}
        className="shrink-0"
      />

      <PersonalAttendanceSchedulePanel />
    </PageContainer>
  )
}
