import { PageCard, SectionHeader } from "@/components/common"
import { PersonalEmployeeLinkSection } from "@/components/features/profile/PersonalEmployeeLinkSection"
import { useLocale } from "@/hooks/use-locale"
import type { IProfileDto } from "@/types/profile.types"

import type { ChangeEvent, RefObject } from "react"

import { Camera } from "lucide-react"

export interface IProfileOverviewSidebarProps {
  profile: IProfileDto
  isEditing: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  handleAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void
  uploadAvatarPending: boolean
  uploadAvatarError?: string | null
}

/**
 * Sidebar presenter rendering the profile avatar uploader and account identifier cards.
 */
export function ProfileOverviewSidebar({
  profile,
  isEditing,
  fileInputRef,
  handleAvatarChange,
  uploadAvatarPending,
  uploadAvatarError,
}: IProfileOverviewSidebarProps) {
  const { t } = useLocale()
  const changeAvatarLabel = t("auth:profile.sidebar.changeAvatar")

  return (
    <div className="space-y-6">
      {/* Avatar Card */}
      <PageCard className="flex flex-col items-center py-6 text-center">
        <div className="relative group">
          <div className="h-32 w-32 rounded-full border-4 border-background bg-muted flex items-center justify-center overflow-hidden shadow-md">
            {profile.avatar?.url ? (
              <img
                src={profile.avatar.url}
                alt={profile.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-5xl font-bold text-muted-foreground">
                {profile.fullName.charAt(0)}
              </span>
            )}
          </div>

          {isEditing && (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadAvatarPending}
              className="absolute bottom-0 right-0 p-2.5 bg-primary text-primary-foreground rounded-full shadow-md border border-background hover:bg-primary/95 transition-all cursor-pointer disabled:opacity-50"
              aria-label={changeAvatarLabel}
              title={changeAvatarLabel}
            >
              <Camera size={16} />
            </button>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            className="hidden"
            accept="image/jpeg,image/png,image/webp,image/gif"
          />
        </div>

        <h2 className="text-lg font-bold text-foreground mt-4">{profile.fullName}</h2>
        <p className="text-xs text-muted-foreground font-medium mt-0.5">
          {profile.position || t("auth:profile.sidebar.noPosition")}
        </p>

        {uploadAvatarPending && (
          <p className="text-xs text-primary font-medium mt-3 animate-pulse">
            {t("auth:profile.sidebar.uploadingAvatar")}
          </p>
        )}

        {uploadAvatarError && (
          <p className="text-xs text-destructive font-medium mt-3 px-3 py-1.5 bg-destructive/10 rounded-lg">
            {uploadAvatarError}
          </p>
        )}
      </PageCard>

      {/* Account Settings Card */}
      <PageCard>
        <SectionHeader title={t("auth:profile.sidebar.systemAccountTitle")} />
        <div className="space-y-3.5">
          <div className="flex justify-between items-center py-1.5 border-b border-border/20">
            <span className="text-xs text-muted-foreground font-medium">
              {t("auth:profile.sidebar.username")}
            </span>
            <span className="text-sm font-semibold text-foreground">{profile.username}</span>
          </div>
          <div className="flex justify-between items-center py-1.5">
            <span className="text-xs text-muted-foreground font-medium">
              {t("auth:profile.sidebar.employeeCode")}
            </span>
            <span className="text-sm font-semibold text-primary font-mono bg-primary/5 px-2 py-0.5 rounded-lg">
              {profile.id.substring(profile.id.length - 6).toUpperCase()}
            </span>
          </div>
        </div>
      </PageCard>

      <PersonalEmployeeLinkSection profile={profile} />
    </div>
  )
}
