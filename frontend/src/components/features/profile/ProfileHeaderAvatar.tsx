import { getProfileInitials } from "@/components/features/profile/profile.helpers"
import { useLocale } from "@/hooks/use-locale"
import type { IProfileDto } from "@/types/profile.types"

import type { ChangeEvent, RefObject } from "react"

import { Camera, Loader2 } from "lucide-react"

export interface IProfileHeaderAvatarProps {
  profile: IProfileDto
  fileInputRef: RefObject<HTMLInputElement | null>
  onAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void
  isUploading: boolean
}

/**
 * Single interactive profile avatar rendered in the page header.
 * Allows direct avatar updates without entering form edit mode.
 */
export function ProfileHeaderAvatar({
  profile,
  fileInputRef,
  onAvatarChange,
  isUploading,
}: IProfileHeaderAvatarProps) {
  const { t } = useLocale()
  const changeAvatarLabel = t("auth:profile.sidebar.changeAvatar")

  return (
    <div className="relative shrink-0">
      <div className="size-16 rounded-full border border-primary/20 bg-primary/10 flex items-center justify-center text-primary font-bold text-xl overflow-hidden">
        {profile.avatar?.url ? (
          <img
            src={profile.avatar.url}
            alt={profile.fullName}
            className="size-full object-cover"
          />
        ) : (
          <span>{getProfileInitials(profile.fullName)}</span>
        )}
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        aria-label={isUploading ? t("auth:profile.sidebar.uploadingAvatar") : changeAvatarLabel}
        title={isUploading ? t("auth:profile.sidebar.uploadingAvatar") : changeAvatarLabel}
        className="absolute -bottom-0.5 -right-0.5 flex size-6 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUploading ? <Loader2 className="size-3 animate-spin" /> : <Camera className="size-3" />}
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={onAvatarChange}
        className="hidden"
        accept="image/jpeg,image/png,image/webp,image/gif"
      />
    </div>
  )
}
