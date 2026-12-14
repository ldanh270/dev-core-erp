import { SYSTEM_CONFIG } from "@/config/system.config"
import { applicationApi } from "@/lib/api/application.api"

import { useCallback } from "react"

/** Return shape of `useApplicationFileUpload`. */
export interface IUseApplicationFileUploadResult {
  uploadFile: (file: File) => Promise<{ url: string }>
  maxFileSizeBytes: number
  maxFileSizeMb: number
  allowedMimeTypes: string
}

/**
 * Provides the application attachment upload handler and system upload limits.
 * Keeps domain API access out of shared UI primitives.
 *
 * @returns Memoized upload callback and configured file validation constraints.
 */
export function useApplicationFileUpload(): IUseApplicationFileUploadResult {
  const uploadFile = useCallback(async (file: File) => {
    return applicationApi.uploadAttachment(file)
  }, [])

  return {
    uploadFile,
    maxFileSizeBytes: SYSTEM_CONFIG.UPLOAD.MAX_FILE_SIZE,
    maxFileSizeMb: SYSTEM_CONFIG.UPLOAD.MAX_FILE_SIZE_MB,
    allowedMimeTypes: SYSTEM_CONFIG.UPLOAD.ALLOWED_MIME_TYPES,
  }
}
