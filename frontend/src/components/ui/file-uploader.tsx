import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { useRef, useState } from "react"

import { FileIcon, UploadCloud, X } from "lucide-react"

/** Props accepted by the domain-agnostic `FileUploader` UI primitive. */
export interface IFileUploaderProps {
  onUpload: (file: File) => Promise<{ url: string }>
  onUploadSuccess: (url: string) => void
  maxFileSizeBytes?: number
  maxFileSizeMb?: number
  accept?: string
  disabled?: boolean
}

/**
 * Domain-agnostic file upload control with optional client-side size validation,
 * loading feedback, and attachment preview.
 *
 * @param props - Upload handler, validation limits, and callbacks (`IFileUploaderProps`).
 */
export function FileUploader({
  onUpload,
  onUploadSuccess,
  maxFileSizeBytes,
  maxFileSizeMb,
  accept,
  disabled,
}: IFileUploaderProps) {
  const { t } = useLocale()
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<{ name: string; url: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    if (maxFileSizeBytes && selected.size > maxFileSizeBytes) {
      const limitLabel = maxFileSizeMb ?? Math.round(maxFileSizeBytes / (1024 * 1024))
      setError(t("fileUploader.fileTooLarge", { limit: limitLabel }))
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      const { url } = await onUpload(selected)
      setFile({ name: selected.name, url })
      onUploadSuccess(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("fileUploader.uploadFailed"))
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleRemove = () => {
    setFile(null)
    onUploadSuccess("")
    setError(null)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={(e) => {
            void handleFileChange(e)
          }}
          accept={accept}
          disabled={disabled || isUploading}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          isLoading={isUploading}
        >
          {!isUploading && <UploadCloud className="size-4 text-muted-foreground" />}
          {t("fileUploader.selectFile")}
        </Button>
        {!file && (
          <span className="text-xs text-muted-foreground">{t("fileUploader.noFileSelected")}</span>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {file && (
        <div className="flex items-center justify-between rounded-field border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <FileIcon className="size-4 text-primary" />
            </div>
            <div className="truncate">
              <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
              <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-primary hover:underline"
              >
                {t("fileUploader.viewAttachment")}
              </a>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            aria-label={t("fileUploader.removeAttachment")}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
