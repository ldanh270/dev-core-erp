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
import { useCreateOffer } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useEffect, useState } from "react"

interface ICreateOfferDialogProps {
  applications: IKanbanApplication[]
  defaultApplicationId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

const EMPLOYMENT_TYPES = [
  ["full_time", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.fullTime"],
  ["part_time", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.partTime"],
  ["contractor", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.contractor"],
  ["intern", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.intern"],
] as const

export function CreateOfferDialog({
  applications,
  defaultApplicationId,
  open,
  onOpenChange,
  onCreated,
}: ICreateOfferDialogProps) {
  const { t } = useLocale()
  const [applicationId, setApplicationId] = useState("")
  const [salary, setSalary] = useState("")
  const [startDate, setStartDate] = useState("")
  const [employmentType, setEmploymentType] = useState("full_time")
  const createOffer = useCreateOffer()
  const application = applications.find((item) => item.id === applicationId)

  useEffect(() => {
    if (open) {
      const selectedId =
        defaultApplicationId || (applications.length === 1 ? applications[0].id : "")
      if (selectedId) {
        setApplicationId(selectedId)
      }
    }
  }, [open, defaultApplicationId, applications])

  useEffect(() => {
    if (application) {
      setSalary(String(application.requisition.salaryMin ?? ""))
    }
  }, [application])

  const close = (nextOpen: boolean) => {
    if (!nextOpen) {
      setApplicationId("")
      setSalary("")
      setStartDate("")
      setEmploymentType("full_time")
    }
    onOpenChange(nextOpen)
  }

  const submit = () => {
    if (!application || !salary || !startDate) return
    createOffer.mutate(
      {
        applicationId: application.id,
        offeredSalary: Number(salary),
        currency: "VND",
        startDate: new Date(startDate).toISOString(),
        jobTitle: application.requisition.title,
        department: application.requisition.department,
        employmentType,
      },
      {
        onSuccess: () => {
          onCreated()
          close(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg rounded-xl border-border bg-popover">
        <DialogHeader>
          <DialogTitle>{t("recruitment:interviewsOffers.createOfferDialog.title")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>{t("recruitment:interviewsOffers.createOfferDialog.candidateLabel")}</Label>
            {applications.length === 1 || defaultApplicationId ? (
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
                {EMPLOYMENT_TYPES.map(([value, labelKey]) => (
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
              close(false)
            }}
          >
            {t("recruitment:interviewsOffers.common.cancel")}
          </Button>
          <Button
            type="button"
            className="rounded-full"
            onClick={submit}
            disabled={!application || !salary || !startDate || createOffer.isPending}
          >
            {createOffer.isPending
              ? t("recruitment:interviewsOffers.common.creating")
              : t("recruitment:interviewsOffers.createOfferDialog.submitAction")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
