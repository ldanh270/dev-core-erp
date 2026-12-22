import { DetailPageLayout, PageContainer, QueryState, StatusPill } from "@/components/common"
import {
  getProfileStatusLabel,
  getProfileStatusVariant,
} from "@/components/features/profile/profile.helpers"
import { ProfileEditSection } from "@/components/features/profile/ProfileEditSection"
import { ProfileHeaderAvatar } from "@/components/features/profile/ProfileHeaderAvatar"
import { ProfileOverviewSection } from "@/components/features/profile/ProfileOverviewSection"
import { ProfileOverviewSidebar } from "@/components/features/profile/ProfileOverviewSidebar"
import { ProfilePasswordSection } from "@/components/features/profile/ProfilePasswordSection"
import { Button } from "@/components/ui/button"
import { PROFILE_TAB, useProfileMaster } from "@/hooks/profile/use-profile-master"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

import { Edit2, KeyRound, User } from "lucide-react"

/**
 * Standardized Profile Page.
 * Thin declarative composition shell connecting useProfileMaster with QueryState and DetailPageLayout.
 */
export default function Profile() {
  const { t } = useLocale()
  const {
    profile,
    isLoading,
    isError,
    error,
    refetch,
    activeTab,
    isEditing,
    fileInputRef,
    handleAvatarChange,
    handleEditClick,
    handleCancelClick,
    handleTabChange,
    uploadAvatar,
    profileForm,
    onProfileSubmit,
    updateProfile,
    passwordForm,
    onPasswordSubmit,
    changePasswordMut,
  } = useProfileMaster()

  const tabsConfig = useMemo(
    () => ({
      items: [
        { id: PROFILE_TAB.PROFILE, label: t("auth:profile.tabs.profile"), icon: User },
        { id: PROFILE_TAB.PASSWORD, label: t("auth:profile.tabs.password"), icon: KeyRound },
      ],
      activeTab,
      onTabChange: handleTabChange,
    }),
    [activeTab, handleTabChange, t],
  )

  return (
    <QueryState
      data={profile}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={() => void refetch()}
      loadingFallback={
        <PageContainer>
          <div className="flex h-96 w-full items-center justify-center">
            <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        </PageContainer>
      }
    >
      {(currentProfile) => (
        <DetailPageLayout
          title={currentProfile.fullName}
          subtitle={currentProfile.email}
          avatar={
            <ProfileHeaderAvatar
              profile={currentProfile}
              fileInputRef={fileInputRef}
              onAvatarChange={handleAvatarChange}
              isUploading={uploadAvatar.isPending}
            />
          }
          statusBadge={
            <StatusPill
              variant={getProfileStatusVariant(currentProfile.status)}
              label={getProfileStatusLabel(currentProfile.status, t)}
            />
          }
          actions={
            activeTab === PROFILE_TAB.PROFILE && !isEditing ? (
              <Button
                variant="outline"
                onClick={handleEditClick}
                className="gap-2 rounded-full shadow-sm cursor-pointer hover:bg-secondary"
              >
                <Edit2 size={14} />
                {t("auth:profile.actions.editProfile")}
              </Button>
            ) : undefined
          }
          tabs={tabsConfig}
          sidebar={
            activeTab === PROFILE_TAB.PROFILE ? (
              <ProfileOverviewSidebar profile={currentProfile} />
            ) : undefined
          }
          sidebarPosition="right"
        >
          {activeTab === PROFILE_TAB.PROFILE ? (
            isEditing ? (
              <ProfileEditSection
                register={profileForm.register}
                errors={profileForm.formState.errors}
                watch={profileForm.watch}
                setValue={profileForm.setValue}
                onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                onCancel={handleCancelClick}
                isDirty={profileForm.formState.isDirty}
                isPending={updateProfile.isPending}
              />
            ) : (
              <ProfileOverviewSection profile={currentProfile} />
            )
          ) : (
            <ProfilePasswordSection
              register={passwordForm.register}
              errors={passwordForm.formState.errors}
              onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              onReset={() => passwordForm.reset()}
              isPending={changePasswordMut.isPending}
            />
          )}
        </DetailPageLayout>
      )}
    </QueryState>
  )
}
