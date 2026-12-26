import { PageCard } from "@/components/common"
import { PersonalEmployeeLinkSection } from "@/components/features/profile/PersonalEmployeeLinkSection"
import { getProfileCode } from "@/components/features/profile/profile.helpers"
import { useLocale } from "@/hooks/use-locale"
import type { IProfileDto } from "@/types/profile.types"

export interface IProfileOverviewSidebarProps {
  profile: IProfileDto
}

/**
 * Compact sidebar presenting system account identifiers and optional attendance profile linking.
 */
export function ProfileOverviewSidebar({ profile }: IProfileOverviewSidebarProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-section">
      <PageCard title={t("auth:profile.sidebar.systemAccountTitle")}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
            <span className="text-xs font-medium text-muted-foreground">
              {t("auth:profile.sidebar.username")}
            </span>
            <span className="truncate text-sm font-semibold text-foreground">
              {profile.username}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              {t("auth:profile.sidebar.employeeCode")}
            </span>
            <span className="rounded-lg bg-primary/5 px-2 py-0.5 font-mono text-sm font-semibold text-primary">
              {getProfileCode(profile.id)}
            </span>
          </div>
        </div>
      </PageCard>

      <PersonalEmployeeLinkSection profile={profile} />
    </div>
  )
}
