import { DatePicker } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"
import type { IApprover } from "@/lib/api/employee.api"
import type { User } from "@/store/auth-store"

const UNASSIGNED_APPROVER_VALUE = "__unassigned_approver__"

interface ICreateApplicationInfoSectionProps {
  type: string
  form?: IApplicationFormState
  set?: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  assignedToId: string
  setAssignedToId: (val: string) => void
  user: User | null
  approvers: IApprover[]
}

/** Renders requester and approver fields shared by all application types. */
export function CreateApplicationInfoSection({
  type,
  form,
  set,
  assignedToId,
  setAssignedToId,
  user,
  approvers,
}: ICreateApplicationInfoSectionProps) {
  const { t } = useLocale()

  return (
    <section className="shrink-0 overflow-visible rounded-xl border border-border bg-card">
      <div className="px-5 py-3 border-b border-border bg-muted/50 rounded-t-lg">
        <h3 className="font-semibold text-sm text-foreground">
          {t("application:createPage.infoSection.title")}
        </h3>
      </div>
      <div className="p-5 grid grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            {t("application:createPage.infoSection.employeeLabel")}
          </label>
          <input
            type="text"
            disabled
            value={`${user?.fullName || t("application:createPage.infoSection.defaultUserName")} - ${user?.email || ""}`}
            className="h-11 w-full cursor-not-allowed rounded-full border border-input bg-muted/50 px-4 text-sm text-muted-foreground"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            {t("application:createPage.infoSection.approverLabel")}
          </label>
          <Select
            value={assignedToId || UNASSIGNED_APPROVER_VALUE}
            onValueChange={(value) => {
              setAssignedToId(value === UNASSIGNED_APPROVER_VALUE ? "" : value)
            }}
          >
            <SelectTrigger className="h-11 bg-background px-4">
              <SelectValue
                placeholder={t("application:createPage.infoSection.approverPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED_APPROVER_VALUE}>
                {t("application:createPage.infoSection.unassignedApprover")}
              </SelectItem>
              {approvers.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.fullName}
                  {a.position ? ` — ${a.position}` : ""} ({a.role.replace(/_/g, " ")})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {type === APPLICATION_TYPES.RESIGNATION.LABEL && form && set && (
          <>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                {t("application:createPage.infoSection.resignationDateLabel")}
              </label>
              <DatePicker
                value={form.startDate || null}
                onChange={(val) => {
                  set("startDate", val || "")
                }}
                placeholder={t("application:createPage.infoSection.resignationDatePlaceholder")}
                size="sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                {t("application:createPage.infoSection.reasonLabel")}
              </label>
              <input
                type="text"
                placeholder={t("application:createPage.infoSection.reasonPlaceholder")}
                value={form.reason}
                onChange={(e) => {
                  set("reason", e.target.value)
                }}
                className="w-full h-9 px-3 text-sm border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
