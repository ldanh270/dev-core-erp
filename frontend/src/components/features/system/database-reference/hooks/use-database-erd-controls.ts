import { useLocale } from "@/hooks/use-locale"

export interface IUseDatabaseErdControlsParams {
  scale: number
  isFullscreen: boolean
}

/**
 * Custom hook providing zoom percentage, button tooltips, and action label formatting for the ERD toolbar.
 */
export function useDatabaseErdControls({ scale, isFullscreen }: IUseDatabaseErdControlsParams) {
  const { t } = useLocale()
  const scalePercent = Math.round(scale * 100)
  const fullscreenLabel = isFullscreen
    ? t("security:databaseReference.erd.controls.exitFullscreen")
    : t("security:databaseReference.erd.controls.fullscreen")
  const fullscreenAriaLabel = isFullscreen
    ? t("security:databaseReference.erd.controls.exitFullscreenAriaLabel")
    : t("security:databaseReference.erd.controls.enterFullscreenAriaLabel")

  return {
    scalePercent,
    fullscreenLabel,
    fullscreenAriaLabel,
  }
}
