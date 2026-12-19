import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCreateCandidateDialog } from "@/hooks/recruitment/use-create-candidate-dialog"
import { useLocale } from "@/hooks/use-locale"

/** Props accepted by `CreateCandidateDialog`. */
export interface ICreateCandidateDialogProps {
  postingId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Modal dialog for manually creating a candidate application under a specific job posting.
 * UI only; state and mutation logic live in `useCreateCandidateDialog`.
 *
 * @param props - Posting identifier and dialog open-state controls (`ICreateCandidateDialogProps`).
 */
export function CreateCandidateDialog({
  postingId,
  open,
  onOpenChange,
}: ICreateCandidateDialogProps) {
  const { t } = useLocale()
  const {
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    cvUrl,
    setCvUrl,
    notes,
    setNotes,
    isPending,
    handleSubmit,
  } = useCreateCandidateDialog({ postingId, onOpenChange })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{t("recruitment:postingsIntake.createCandidateDialog.title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>
              {t("recruitment:postingsIntake.createCandidateDialog.fullNameLabel")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              required
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
              }}
              className="mt-1 rounded-lg"
            />
          </div>
          <div>
            <Label>
              {t("recruitment:postingsIntake.createCandidateDialog.emailLabel")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              required
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
              }}
              className="mt-1 rounded-lg"
            />
          </div>
          <div>
            <Label>{t("recruitment:postingsIntake.createCandidateDialog.phoneLabel")}</Label>
            <Input
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value)
              }}
              className="mt-1 rounded-lg"
            />
          </div>
          <div>
            <Label>{t("recruitment:postingsIntake.createCandidateDialog.cvUrlLabel")}</Label>
            <Input
              type="url"
              value={cvUrl}
              onChange={(event) => {
                setCvUrl(event.target.value)
              }}
              className="mt-1 rounded-lg"
            />
          </div>
          <div>
            <Label>{t("recruitment:postingsIntake.createCandidateDialog.notesLabel")}</Label>
            <Input
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value)
              }}
              className="mt-1 rounded-lg"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                onOpenChange(false)
              }}
            >
              {t("recruitment:postingsIntake.createCandidateDialog.cancel")}
            </Button>
            <Button type="submit" isLoading={isPending} className="rounded-full">
              {t("recruitment:postingsIntake.createCandidateDialog.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
