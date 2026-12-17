import { IconBox, PageCard, SectionHeader, StatusPill } from "@/components/common"
import {
  EMPLOYEE_STATUS,
  EMPLOYEE_TYPE,
  ROLE,
  WORK_SCHEDULE_TYPE,
} from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IProfileDto } from "@/types/profile.types"

import { Briefcase, Calendar, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react"

export interface IProfileOverviewSectionProps {
  profile: IProfileDto
}

/**
 * Renders the read-only overview profile cards: personal info, contact info, and job configuration.
 */
export function ProfileOverviewSection({ profile }: IProfileOverviewSectionProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  const notUpdated = t("auth:profile.overview.notUpdated")

  const resolveRoleLabel = (role: string): string => {
    switch (role) {
      case ROLE.ADMIN:
        return t("auth:profile.enums.roles.admin")
      case ROLE.GENERAL_MANAGER:
        return t("auth:profile.enums.roles.generalManager")
      case ROLE.HR_MANAGER:
        return t("auth:profile.enums.roles.hrManager")
      case ROLE.TEAM_LEADER:
        return t("auth:profile.enums.roles.teamLeader")
      case ROLE.EMPLOYEE:
        return t("auth:profile.enums.roles.employee")
      default:
        return role
    }
  }

  const resolveEmployeeTypeLabel = (employeeType: string): string => {
    switch (employeeType) {
      case EMPLOYEE_TYPE.FULL_TIME:
        return t("auth:profile.enums.employeeType.fullTime")
      case EMPLOYEE_TYPE.PART_TIME:
        return t("auth:profile.enums.employeeType.partTime")
      case EMPLOYEE_TYPE.CONTRACTOR:
        return t("auth:profile.enums.employeeType.contractor")
      case EMPLOYEE_TYPE.INTERN:
        return t("auth:profile.enums.employeeType.intern")
      default:
        return employeeType
    }
  }

  const resolveWorkScheduleTypeLabel = (workScheduleType: string): string => {
    switch (workScheduleType) {
      case WORK_SCHEDULE_TYPE.FULL_TIME:
        return t("auth:profile.enums.workScheduleType.fullTime")
      case WORK_SCHEDULE_TYPE.PART_TIME:
        return t("auth:profile.enums.workScheduleType.partTime")
      default:
        return workScheduleType
    }
  }

  const resolveStatusLabel = (status: string): string => {
    switch (status) {
      case EMPLOYEE_STATUS.ACTIVE:
        return t("auth:profile.enums.status.active")
      case EMPLOYEE_STATUS.INACTIVE:
        return t("auth:profile.enums.status.inactive")
      case EMPLOYEE_STATUS.ON_LEAVE:
        return t("auth:profile.enums.status.onLeave")
      case EMPLOYEE_STATUS.TERMINATED:
        return t("auth:profile.enums.status.terminated")
      default:
        return status
    }
  }

  const roleLabels =
    profile.roles && profile.roles.length > 0
      ? profile.roles.map(resolveRoleLabel).join(", ")
      : notUpdated

  const statusVariant =
    profile.status === EMPLOYEE_STATUS.ACTIVE
      ? "success"
      : profile.status === EMPLOYEE_STATUS.ON_LEAVE
        ? "warning"
        : "neutral"

  return (
    <div className="space-y-6">
      {/* Personal & Identity Card */}
      <PageCard>
        <SectionHeader title={t("auth:profile.overview.personalInfoTitle")} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 mt-2">
          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox icon={User} colorClass="bg-primary/10 text-primary" size="sm" />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.fullName")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">{profile.fullName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Calendar}
              colorClass="bg-amber-500/10 text-amber-600 dark:text-amber-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.dateOfBirth")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.dateOfBirth
                  ? new Date(profile.dateOfBirth).toLocaleDateString(dateLocale)
                  : notUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={ShieldCheck}
              colorClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.nationalId")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.nationalId || notUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 md:col-span-2">
            <IconBox
              icon={MapPin}
              colorClass="bg-blue-500/10 text-blue-600 dark:text-blue-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.address")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.address || notUpdated}
              </p>
            </div>
          </div>
        </div>
      </PageCard>

      {/* Contact Information Card */}
      <PageCard>
        <SectionHeader title={t("auth:profile.overview.contactInfoTitle")} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 mt-2">
          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Mail}
              colorClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.contactEmail")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">{profile.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1">
            <IconBox
              icon={Phone}
              colorClass="bg-teal-500/10 text-teal-600 dark:text-teal-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.phone")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.phone || notUpdated}
              </p>
            </div>
          </div>
        </div>
      </PageCard>

      {/* Job & Contract Configuration Card */}
      <PageCard>
        <SectionHeader title={t("auth:profile.overview.jobInfoTitle")} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 mt-2">
          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Briefcase}
              colorClass="bg-cyan-500/10 text-cyan-600 dark:text-cyan-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.position")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.position || notUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={ShieldCheck}
              colorClass="bg-purple-500/10 text-purple-600 dark:text-purple-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.systemRoles")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5 capitalize">
                {roleLabels}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Briefcase}
              colorClass="bg-rose-500/10 text-rose-600 dark:text-rose-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.employeeType")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {resolveEmployeeTypeLabel(profile.employeeType)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Briefcase}
              colorClass="bg-orange-500/10 text-orange-600 dark:text-orange-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.workScheduleType")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {resolveWorkScheduleTypeLabel(profile.workScheduleType)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 border-b border-border/20 md:border-none">
            <IconBox
              icon={Calendar}
              colorClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.startDate")}
              </p>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {profile.startDate
                  ? new Date(profile.startDate).toLocaleDateString(dateLocale)
                  : notUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1 md:col-span-2">
            <IconBox
              icon={ShieldCheck}
              colorClass="bg-blue-500/10 text-blue-600 dark:text-blue-500"
              size="sm"
            />
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                {t("auth:profile.fields.employmentStatus")}
              </p>
              <div className="mt-1">
                <StatusPill variant={statusVariant} label={resolveStatusLabel(profile.status)} />
              </div>
            </div>
          </div>
        </div>
      </PageCard>
    </div>
  )
}
