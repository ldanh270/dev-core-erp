import { FileUploader } from "@/components/ui/file-uploader"
import { useApplicationFileUpload } from "@/hooks/application/use-application-file-upload"

/** Props accepted by `ApplicationFileUploader`. */
export interface IApplicationFileUploaderProps {
  onUploadSuccess: (url: string) => void
  disabled?: boolean
}

/**
 * Application-scoped attachment uploader binding `useApplicationFileUpload`
 * to the domain-agnostic `FileUploader` primitive.
 *
 * @param props - Upload completion callback and disabled state (`IApplicationFileUploaderProps`).
 */
export function ApplicationFileUploader({
  onUploadSuccess,
  disabled,
}: IApplicationFileUploaderProps) {
  const { uploadFile, maxFileSizeBytes, maxFileSizeMb, allowedMimeTypes } =
    useApplicationFileUpload()

  return (
    <FileUploader
      onUpload={uploadFile}
      onUploadSuccess={onUploadSuccess}
      maxFileSizeBytes={maxFileSizeBytes}
      maxFileSizeMb={maxFileSizeMb}
      accept={allowedMimeTypes}
      disabled={disabled}
    />
  )
}
