import { IconBox, PageCard, StatusPill } from "@/components/common"
import {
  formatProfileDate,
  getProfileEmployeeTypeLabel,
  getProfileRoleLabel,
  getProfileStatusLabel,
  getProfileStatusVariant,
  getProfileWorkScheduleLabel,
} from "@/components/features/profile/profile.helpers"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IProfileDto } from "@/types/profile.types"

import type { ReactNode } from "react"

import {
  Briefcase,
  Calendar,
  type LucideIcon,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react"

export interface IProfileOverviewSectionProps {
  profile: IProfileDto
}

interface IProfileInfoFieldItem {
  id: string
  label: string
  value: ReactNode
  icon: LucideIcon
  colorClass: string
  spanFull?: boolean
  valueClassName?: string
}

interface IProfileInfoFieldProps {
  item: IProfileInfoFieldItem
}

function ProfileInfoField({ item }: IProfileInfoFieldProps) {
  return (
    <div className={cn("flex items-center gap-3 py-1", item.spanFull && "md:col-span-2")}>
      <IconBox icon={item.icon} colorClass={item.colorClass} size="sm" />
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {item.label}
        </p>
        <div
          className={cn(
            "mt-0.5 text-sm font-semibold text-foreground wrap-break-word",
            item.valueClassName,
          )}
        >
          {item.value}
        </div>
      </div>
    </div>
  )
}

/**
 * Renders read-only profile overview cards driven by typed field configs.
 */
export function ProfileOverviewSection({ profile }: IProfileOverviewSectionProps) {
  const { t, locale } = useLocale()
  const notUpdated = t("auth:profile.overview.notUpdated")

  const roleLabels =
    profile.roles.length > 0
      ? profile.roles.map((role) => getProfileRoleLabel(role, t)).join(", ")
      : notUpdated

  const personalAndContactFields: IProfileInfoFieldItem[] = [
    {
      id: "fullName",
      label: t("auth:profile.fields.fullName"),
      value: profile.fullName,
      icon: User,
      colorClass: "bg-primary/10 text-primary",
    },
    {
      id: "dateOfBirth",
      label: t("auth:profile.fields.dateOfBirth"),
      value: formatProfileDate(profile.dateOfBirth, locale, notUpdated),
      icon: Calendar,
      colorClass: "bg-amber-500/10 text-amber-600 dark:text-amber-500",
    },
    {
      id: "nationalId",
      label: t("auth:profile.fields.nationalId"),
      value: profile.nationalId || notUpdated,
      icon: ShieldCheck,
      colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500",
    },
    {
      id: "phone",
      label: t("auth:profile.fields.phone"),
      value: profile.phone || notUpdated,
      icon: Phone,
      colorClass: "bg-teal-500/10 text-teal-600 dark:text-teal-500",
    },
    {
      id: "email",
      label: t("auth:profile.fields.contactEmail"),
      value: profile.email,
      icon: Mail,
      colorClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-500",
    },
    {
      id: "address",
      label: t("auth:profile.fields.address"),
      value: profile.address || notUpdated,
      icon: MapPin,
      colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-500",
    },
  ]

  const workFields: IProfileInfoFieldItem[] = [
    {
      id: "position",
      label: t("auth:profile.fields.position"),
      value: profile.position || notUpdated,
      icon: Briefcase,
      colorClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-500",
    },
    {
      id: "roles",
      label: t("auth:profile.fields.systemRoles"),
      value: roleLabels,
      icon: ShieldCheck,
      colorClass: "bg-purple-500/10 text-purple-600 dark:text-purple-500",
    },
    {
      id: "employeeType",
      label: t("auth:profile.fields.employeeType"),
      value: getProfileEmployeeTypeLabel(profile.employeeType, t),
      icon: Briefcase,
      colorClass: "bg-rose-500/10 text-rose-600 dark:text-rose-500",
    },
    {
      id: "workScheduleType",
      label: t("auth:profile.fields.workScheduleType"),
      value: getProfileWorkScheduleLabel(profile.workScheduleType, t),
      icon: Briefcase,
      colorClass: "bg-orange-500/10 text-orange-600 dark:text-orange-500",
    },
    {
      id: "startDate",
      label: t("auth:profile.fields.startDate"),
      value: formatProfileDate(profile.startDate, locale, notUpdated),
      icon: Calendar,
      colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500",
    },
    {
      id: "status",
      label: t("auth:profile.fields.employmentStatus"),
      value: (
        <StatusPill
          variant={getProfileStatusVariant(profile.status)}
          label={getProfileStatusLabel(profile.status, t)}
        />
      ),
      icon: ShieldCheck,
      colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-500",
      valueClassName: "mt-1",
    },
  ]

  return (
    <div className="space-y-section">
      <PageCard title={t("auth:profile.overview.personalInfoTitle")}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
          {personalAndContactFields.map((item) => (
            <ProfileInfoField key={item.id} item={item} />
          ))}
        </div>
      </PageCard>

      <PageCard title={t("auth:profile.overview.jobInfoTitle")}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
          {workFields.map((item) => (
            <ProfileInfoField key={item.id} item={item} />
          ))}
        </div>
      </PageCard>
    </div>
  )
}
