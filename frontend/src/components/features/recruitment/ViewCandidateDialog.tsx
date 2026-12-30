import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { RECRUITMENT_SOURCE_LABELS } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { ICandidate } from "@/types/recruitment.types"

import { ExternalLink, Mail, MapPin, Phone, User } from "lucide-react"

interface IViewCandidateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidate: ICandidate | null
}

/**
 * Presentational modal dialog showing a recruitment candidate's profile, resume link, and applications.
 */
export function ViewCandidateDialog({ open, onOpenChange, candidate }: IViewCandidateDialogProps) {
  const { t, locale } = useLocale()
  const intlLocale = locale === "en" ? "en-US" : "vi-VN"

  return !candidate ? null : (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl rounded-xl border-border bg-background">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full border-primary text-primary">
              {(Reflect.get(RECRUITMENT_SOURCE_LABELS, candidate.source) as string | undefined) ||
                candidate.source}
            </Badge>
            {candidate.yearsOfExperience !== undefined && candidate.yearsOfExperience !== null && (
              <Badge
                variant="secondary"
                className="rounded-full bg-secondary text-secondary-foreground"
              >
                {t("recruitment:candidatesKanban.candidates.detail.yearsOfExperience", {
                  count: candidate.yearsOfExperience,
                })}
              </Badge>
            )}
          </div>
          <DialogTitle className="mt-2 text-2xl font-bold text-foreground flex items-center gap-3">
            <div className="size-10  rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="size-5  text-primary" />
            </div>
            <div>
              <div>{candidate.fullName}</div>
              {candidate.currentPosition && (
                <p className="text-xs font-normal text-muted-foreground mt-0.5">
                  {candidate.currentPosition}
                </p>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-3">
          {/* Contact Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-muted/30 p-4 border border-border">
            <div>
              <span className="text-xs text-muted-foreground block font-medium">
                {t("recruitment:candidatesKanban.candidates.detail.email")}
              </span>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground mt-0.5">
                <Mail className="size-3.5  text-muted-foreground" />
                <span>{candidate.email}</span>
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground block font-medium">
                {t("recruitment:candidatesKanban.candidates.detail.phone")}
              </span>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground mt-0.5">
                <Phone className="size-3.5  text-muted-foreground" />
                <span>
                  {candidate.phone ||
                    t("recruitment:candidatesKanban.candidates.detail.notUpdated")}
                </span>
              </div>
            </div>
            {candidate.address && (
              <div className="sm:col-span-2">
                <span className="text-xs text-muted-foreground block font-medium">
                  {t("recruitment:candidatesKanban.candidates.detail.address")}
                </span>
                <div className="flex items-center gap-1.5 text-sm text-foreground mt-0.5">
                  <MapPin className="size-3.5  text-muted-foreground" />
                  <span>{candidate.address}</span>
                </div>
              </div>
            )}
          </div>

          {/* Skills */}
          {(candidate.skills || []).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">
                {t("recruitment:candidatesKanban.candidates.detail.skills")}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {candidate.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="rounded-full text-xs px-3 py-1">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {(candidate.skills || []).length > 0 && <Separator className="bg-border" />}

          {/* CV Attachment */}
          {candidate.cvUrl && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">
                {t("recruitment:candidatesKanban.candidates.detail.cvSectionTitle")}
              </h4>
              <a
                href={candidate.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline bg-primary/5 px-4 py-2.5 rounded-lg border border-primary/20"
              >
                <ExternalLink className="size-4 " />
                {t("recruitment:candidatesKanban.candidates.detail.viewAttachedCv")}
              </a>
            </div>
          )}

          {/* Additional details */}
          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
            <div>
              <span>{t("recruitment:candidatesKanban.candidates.detail.createdAt")}</span>
              <span className="font-medium text-foreground">
                {candidate.createdAt
                  ? new Date(candidate.createdAt).toLocaleDateString(intlLocale)
                  : "—"}
              </span>
            </div>
            <div>
              <span>{t("recruitment:candidatesKanban.candidates.detail.nationalId")}</span>
              <span className="font-mono text-foreground">{candidate.nationalId || "—"}</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-full border-border text-foreground hover:bg-muted"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("recruitment:candidatesKanban.candidates.detail.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
