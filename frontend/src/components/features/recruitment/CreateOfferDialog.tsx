import { DatePicker } from "@/components/common"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  OFFER_EMPLOYMENT_TYPES,
  useCreateOfferDialog,
} from "@/hooks/recruitment/use-create-offer-dialog"
import type { IKanbanApplication } from "@/types/recruitment.types"

/** Props contract for `CreateOfferDialog`. */
export interface ICreateOfferDialogProps {
  applications: IKanbanApplication[]
  defaultApplicationId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

/**
 * Renders the candidate offer creation modal dialog with salary, start date,
 * and employment type controls. UI only; state and mutation live in `useCreateOfferDialog`.
 *
 * @param props - Eligible applications, optional pre-selected ID, open state, and completion callbacks (`ICreateOfferDialogProps`).
 */
export function CreateOfferDialog(props: ICreateOfferDialogProps) {
  const { applications, open } = props
  const {
    t,
    application,
    applicationId,
    setApplicationId,
    salary,
    setSalary,
    startDate,
    setStartDate,
    employmentType,
    setEmploymentType,
    isCandidateLocked,
    isPending,
    canSubmit,
    handleOpenChange,
    handleSubmit,
  } = useCreateOfferDialog(props)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg rounded-xl border-border bg-popover">
        <DialogHeader>
          <DialogTitle>{t("recruitment:interviewsOffers.createOfferDialog.title")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>{t("recruitment:interviewsOffers.createOfferDialog.candidateLabel")}</Label>
            {isCandidateLocked ? (
              <Input
                readOnly
                value={
                  application
                    ? `${application.candidate.fullName} · ${application.requisition.title}`
                    : t("recruitment:interviewsOffers.createOfferDialog.selectingFallback")
                }
                className="rounded-full bg-muted font-medium text-foreground cursor-not-allowed"
              />
            ) : (
              <Select value={applicationId} onValueChange={setApplicationId}>
                <SelectTrigger className="rounded-full">
                  <SelectValue
                    placeholder={t(
                      "recruitment:interviewsOffers.createOfferDialog.candidatePlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {applications.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.candidate.fullName} · {item.requisition.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{t("recruitment:interviewsOffers.createOfferDialog.salaryLabel")}</Label>
              <Input
                type="number"
                min="1"
                value={salary}
                onChange={(event) => {
                  setSalary(event.target.value)
                }}
                className="rounded-full"
              />
            </div>
            <div className="grid gap-2">
              <Label>{t("recruitment:interviewsOffers.createOfferDialog.startDateLabel")}</Label>
              <DatePicker
                value={startDate || null}
                onChange={(val) => {
                  setStartDate(val || "")
                }}
                placeholder={t(
                  "recruitment:interviewsOffers.createOfferDialog.startDatePlaceholder",
                )}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>{t("recruitment:interviewsOffers.createOfferDialog.employmentTypeLabel")}</Label>
            <Select value={employmentType} onValueChange={setEmploymentType}>
              <SelectTrigger className="rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OFFER_EMPLOYMENT_TYPES.map(([value, labelKey]) => (
                  <SelectItem key={value} value={value}>
                    {t(labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              handleOpenChange(false)
            }}
          >
            {t("recruitment:interviewsOffers.common.cancel")}
          </Button>
          <Button
            type="button"
            className="rounded-full"
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {isPending
              ? t("recruitment:interviewsOffers.common.creating")
              : t("recruitment:interviewsOffers.createOfferDialog.submitAction")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
