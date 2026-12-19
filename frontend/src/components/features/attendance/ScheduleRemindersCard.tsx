import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

export function ScheduleRemindersCard() {
  const { t } = useLocale()

  return (
    <PageCard padding="md">
      <h3 className="font-semibold text-sm mb-3">
        {t("attendance:scannerCalendar.reminders.title")}
      </h3>
      <ul className="text-sm space-y-2 text-muted-foreground list-disc pl-4">
        <li>{t("attendance:scannerCalendar.reminders.officeAreaOnly")}</li>
        <li>{t("attendance:scannerCalendar.reminders.lateGracePeriod")}</li>
        <li>{t("attendance:scannerCalendar.reminders.rememberCheckOut")}</li>
      </ul>
    </PageCard>
  )
}
