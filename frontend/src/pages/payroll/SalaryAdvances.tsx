import { StatusPill } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { PayrollScopeSelector } from "@/components/features/payroll/PayrollScopeSelector"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
  SALARY_ADVANCE_STATUS,
  SALARY_ADVANCE_STATUS_LABELS,
  type SalaryAdvanceStatus,
} from "@/config/entities/payroll.config"
import {
  useApproveSalaryAdvance,
  useCancelPersonalAdvance,
  useCreateAdvanceBatch,
  useDisburseAdvanceBatch,
  useDisburseSalaryAdvance,
  useMySalaryAdvances,
  usePreviewAdvanceBatch,
  useRejectSalaryAdvance,
  useRequestPersonalAdvance,
  useSalaryAdvanceBatches,
  useSalaryAdvances,
  useSettleAdvanceOutsidePayroll,
  useTerminatedAdvanceDebt,
} from "@/hooks/payroll/use-salary-advances"
import { usePermission } from "@/hooks/use-permission"
import { formatCurrency } from "@/lib/utils"
import type { IPayrollScopeTargets, IPreviewAdvanceBatchResult } from "@/types/payroll.types"

import { useMemo, useState } from "react"

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Plus,
  Users,
  Wallet,
  XCircle,
} from "lucide-react"

function getAdvanceStatusVariant(
  status: SalaryAdvanceStatus,
): "info" | "success" | "danger" | "neutral" {
  switch (status) {
    case SALARY_ADVANCE_STATUS.FULLY_DEDUCTED:
    case SALARY_ADVANCE_STATUS.DISBURSED:
      return "success"
    case SALARY_ADVANCE_STATUS.APPROVED:
    case SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED:
      return "info"
    case SALARY_ADVANCE_STATUS.REJECTED:
      return "danger"
    default:
      return "neutral"
  }
}

/**
 * SalaryAdvances — Dual-flow salary advance management:
 * 1. Personal employee requests (request -> approve -> disburse -> post-Net FIFO auto-offset)
 * 2. Company-wide advance batches (ApplyScope + Excel formula + bulk disburse)
 * 3. Terminated employee outstanding debt alerts & outside-payroll settlement
 */
export default function SalaryAdvances() {
  const { hasPermission } = usePermission()
  const canManage = hasPermission("payroll.read")
  const canApprove = hasPermission("payroll.approve")

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const { data: myAdvances } = useMySalaryAdvances()
  const { data: allAdvances } = useSalaryAdvances()
  const { data: batches } = useSalaryAdvanceBatches()
  const { data: terminatedDebts } = useTerminatedAdvanceDebt()

  const outstandingDebtByEmployee = useMemo(() => {
    const map = new Map<string, number>()
    for (const adv of allAdvances ?? []) {
      if (
        adv.status === SALARY_ADVANCE_STATUS.DISBURSED ||
        adv.status === SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED
      ) {
        map.set(adv.employeeId, (map.get(adv.employeeId) ?? 0) + Number(adv.remainingAmount ?? 0))
      }
    }
    return map
  }, [allAdvances])

  const myOutstandingDebt = useMemo(
    () =>
      (myAdvances ?? []).reduce((sum, adv) => {
        if (
          adv.status === SALARY_ADVANCE_STATUS.DISBURSED ||
          adv.status === SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED
        ) {
          return sum + Number(adv.remainingAmount ?? 0)
        }
        return sum
      }, 0),
    [myAdvances],
  )

  const myBaseSalary = useMemo(() => {
    const raw = myAdvances?.find((a) => a.employee?.salaryConfigs?.[0]?.baseSalary)?.employee
      ?.salaryConfigs?.[0]?.baseSalary
    return raw ? Number(raw) : 0
  }, [myAdvances])

  const requestMutation = useRequestPersonalAdvance()
  const cancelMutation = useCancelPersonalAdvance()
  const approveMutation = useApproveSalaryAdvance()
  const rejectMutation = useRejectSalaryAdvance()
  const disburseMutation = useDisburseSalaryAdvance()
  const disburseBatchMutation = useDisburseAdvanceBatch()
  const settleMutation = useSettleAdvanceOutsidePayroll()
  const previewBatchMutation = usePreviewAdvanceBatch()
  const createBatchMutation = useCreateAdvanceBatch()

  // Personal request modal state
  const [reqOpen, setReqOpen] = useState(false)
  const [reqAmount, setReqAmount] = useState("")
  const [reqMonth, setReqMonth] = useState(currentMonth)
  const [reqYear, setReqYear] = useState(currentYear)
  const [reqReason, setReqReason] = useState("")

  // Batch modal state
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchName, setBatchName] = useState("")
  const [batchMonth, setBatchMonth] = useState(currentMonth)
  const [batchYear, setBatchYear] = useState(currentYear)
  const [batchFormula, setBatchFormula] = useState("ROUND(baseSalary * 0.4, 0)")
  const [batchReason, setBatchReason] = useState("")
  const [batchScopeType, setBatchScopeType] = useState<PayrollScopeType>(PAYROLL_SCOPE_TYPE.ALL)
  const [batchTargets, setBatchTargets] = useState<IPayrollScopeTargets>({})
  const [autoDisburse, setAutoDisburse] = useState(false)
  const [batchPreview, setBatchPreview] = useState<IPreviewAdvanceBatchResult | null>(null)

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await requestMutation.mutateAsync({
      amount: Number(reqAmount),
      deductStartMonth: reqMonth,
      deductStartYear: reqYear,
      reason: reqReason.trim(),
    })
    setReqOpen(false)
    setReqAmount("")
    setReqReason("")
  }

  const handleBatchPreview = async () => {
    const res = await previewBatchMutation.mutateAsync({
      name: batchName.trim() || "Đợt tạm ứng",
      deductStartMonth: batchMonth,
      deductStartYear: batchYear,
      formula: batchFormula.trim(),
      reason: batchReason.trim() || "Tạm ứng theo đợt",
      scopeType: batchScopeType,
      targets: batchTargets,
    })
    setBatchPreview(res)
  }

  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createBatchMutation.mutateAsync({
      name: batchName.trim(),
      deductStartMonth: batchMonth,
      deductStartYear: batchYear,
      formula: batchFormula.trim(),
      reason: batchReason.trim(),
      scopeType: batchScopeType,
      targets: batchTargets,
      autoApproveAndDisburse: autoDisburse,
    })
    setBatchOpen(false)
    setBatchName("")
    setBatchReason("")
    setBatchPreview(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tạm ứng lương (Advance)</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tạm ứng được cấn trừ sau lương Net (Thực nhận = Net - Tạm ứng). Nếu lương Net kỳ tới
            không đủ, phần dư tự động chuyển sang kỳ kế tiếp.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="rounded-full gap-1.5"
            onClick={() => setReqOpen(true)}
          >
            <Wallet className="size-4" /> Xin tạm ứng cá nhân
          </Button>
          {canManage && (
            <Button className="rounded-full gap-1.5" onClick={() => setBatchOpen(true)}>
              <Plus className="size-4" /> Tạo đợt tạm ứng công ty
            </Button>
          )}
        </div>
      </div>

      {/* Terminated employee debt warning banner */}
      {canManage && terminatedDebts && terminatedDebts.length > 0 && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3">
          <AlertTriangle className="size-5 text-destructive shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-destructive">
              Cảnh báo công nợ tạm ứng của nhân viên nghỉ việc ({terminatedDebts.length} khoản)
            </div>
            <p className="text-muted-foreground text-xs mt-0.5">
              Có nhân viên đã nghỉ việc/ngừng hoạt động nhưng vẫn còn dư nợ tạm ứng chưa cấn trừ.
              Vui lòng thu hồi và bấm &ldquo;Tất toán ngoài bảng lương&rdquo;.
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue={canManage ? "all" : "mine"} className="space-y-4">
        <TabsList>
          <TabsTrigger value="mine">Tạm ứng của tôi ({myAdvances?.length ?? 0})</TabsTrigger>
          {canManage && (
            <>
              <TabsTrigger value="all">
                Quản lý tất cả ({allAdvances?.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="batches">
                Đợt tạm ứng công ty ({batches?.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="debt">
                Công nợ nghỉ việc ({terminatedDebts?.length ?? 0})
              </TabsTrigger>
            </>
          )}
        </TabsList>

        {/* Tab 1: Personal Self-Service */}
        <TabsContent value="mine">
          <div className="border border-border rounded-xl bg-card overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Kỳ bắt đầu trừ</TableHead>
                  <TableHead>Lý do</TableHead>
                  <TableHead className="text-right">Số tiền ứng</TableHead>
                  <TableHead className="text-right">Còn lại</TableHead>
                  <TableHead className="text-center">Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myAdvances?.map((adv) => (
                  <TableRow key={adv.id}>
                    <TableCell className="font-mono text-xs">
                      T{adv.deductStartMonth}/{adv.deductStartYear}
                    </TableCell>
                    <TableCell>{adv.reason}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatCurrency(adv.amount)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-amber-600 tabular-nums">
                      {formatCurrency(adv.remainingAmount)}
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusPill
                        label={SALARY_ADVANCE_STATUS_LABELS[adv.status]}
                        variant={getAdvanceStatusVariant(adv.status)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {adv.status === SALARY_ADVANCE_STATUS.PENDING && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => cancelMutation.mutate(adv.id)}
                        >
                          Hủy đơn
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {(!myAdvances || myAdvances.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Bạn chưa có khoản tạm ứng lương nào.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Tab 2: HR / Finance All Advances */}
        {canManage && (
          <TabsContent value="all">
            <div className="border border-border rounded-xl bg-card overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Nhân viên</TableHead>
                    <TableHead>Nguồn</TableHead>
                    <TableHead>Kỳ trừ</TableHead>
                    <TableHead>Lý do</TableHead>
                    <TableHead className="text-right">Số tiền</TableHead>
                    <TableHead className="text-right">Còn nợ</TableHead>
                    <TableHead className="text-center">Trạng thái</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allAdvances?.map((adv) => {
                    const baseSalary = Number(adv.employee?.salaryConfigs?.[0]?.baseSalary ?? 0)
                    const currentDebt = outstandingDebtByEmployee.get(adv.employeeId) ?? 0
                    const projectedTotal =
                      adv.status === SALARY_ADVANCE_STATUS.PENDING
                        ? currentDebt + Number(adv.amount ?? 0)
                        : currentDebt
                    const exceedsBase = baseSalary > 0 && projectedTotal > baseSalary
                    const exceedsHalfBase =
                      !exceedsBase &&
                      adv.status === SALARY_ADVANCE_STATUS.PENDING &&
                      baseSalary > 0 &&
                      projectedTotal > baseSalary * 0.5

                    return (
                      <TableRow key={adv.id}>
                        <TableCell className="font-medium">
                          <div>{adv.employee?.fullName}</div>
                          <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            {adv.employee?.employeeCode && <span>{adv.employee.employeeCode}</span>}
                            {baseSalary > 0 && (
                              <span>LCB: {formatCurrency(baseSalary)}</span>
                            )}
                            {currentDebt > 0 && (
                              <span className="text-amber-600 dark:text-amber-400">
                                Đang nợ: {formatCurrency(currentDebt)}
                              </span>
                            )}
                          </div>
                          {(exceedsBase || exceedsHalfBase) && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                              <AlertTriangle className="size-3 shrink-0" />
                              {exceedsBase
                                ? "Tổng nợ dự kiến vượt lương cơ bản"
                                : "Tổng nợ dự kiến vượt 50% lương cơ bản"}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {adv.source === "COMPANY_BATCH" ? "Đợt công ty" : "Cá nhân"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          T{adv.deductStartMonth}/{adv.deductStartYear}
                        </TableCell>
                        <TableCell className="max-w-56 truncate" title={adv.reason}>
                          {adv.reason}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatCurrency(adv.amount)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-amber-600 tabular-nums">
                          {formatCurrency(adv.remainingAmount)}
                        </TableCell>
                        <TableCell className="text-center">
                          <StatusPill
                            label={SALARY_ADVANCE_STATUS_LABELS[adv.status]}
                            variant={getAdvanceStatusVariant(adv.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {canApprove && adv.status === SALARY_ADVANCE_STATUS.PENDING && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-emerald-600"
                                  onClick={() => approveMutation.mutate(adv.id)}
                                >
                                  <CheckCircle2 className="size-3.5 mr-1" /> Duyệt
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-destructive"
                                  onClick={() =>
                                    rejectMutation.mutate({
                                      id: adv.id,
                                      reason: "Không đủ điều kiện",
                                    })
                                  }
                                >
                                  <XCircle className="size-3.5 mr-1" /> Từ chối
                                </Button>
                              </>
                            )}
                            {canApprove && adv.status === SALARY_ADVANCE_STATUS.APPROVED && (
                              <Button
                                size="sm"
                                className="h-7 px-2.5 rounded-full text-xs"
                                onClick={() => disburseMutation.mutate(adv.id)}
                              >
                                <Banknote className="size-3.5 mr-1" /> Giải ngân
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {(!allAdvances || allAdvances.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        Chưa có bản ghi tạm ứng nào.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        )}

        {/* Tab 3: Company Batches */}
        {canManage && (
          <TabsContent value="batches">
            <div className="border border-border rounded-xl bg-card overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Tên đợt tạm ứng</TableHead>
                    <TableHead>Kỳ trừ</TableHead>
                    <TableHead>Công thức</TableHead>
                    <TableHead className="text-center">Số NV</TableHead>
                    <TableHead className="text-right">Tổng giải ngân</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches?.map((b) => {
                    const count = b.advances?.length ?? 0
                    const total = (b.advances ?? []).reduce((s, a) => s + Number(a.amount), 0)
                    const hasPending = (b.advances ?? []).some(
                      (a) =>
                        a.status === SALARY_ADVANCE_STATUS.PENDING ||
                        a.status === SALARY_ADVANCE_STATUS.APPROVED,
                    )
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <div className="font-medium">{b.name}</div>
                          <div className="text-xs text-muted-foreground">{b.reason}</div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          T{b.deductStartMonth}/{b.deductStartYear}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{b.formula}</TableCell>
                        <TableCell className="text-center">{count}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatCurrency(total)}
                        </TableCell>
                        <TableCell className="text-right">
                          {canApprove && hasPending && (
                            <Button
                              size="sm"
                              className="rounded-full h-7 text-xs"
                              onClick={() => disburseBatchMutation.mutate(b.id)}
                            >
                              <Banknote className="size-3.5 mr-1" /> Giải ngân cả đợt
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {(!batches || batches.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Chưa có đợt tạm ứng công ty nào.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        )}

        {/* Tab 4: Terminated Employee Debt */}
        {canManage && (
          <TabsContent value="debt">
            <div className="border border-border rounded-xl bg-card overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Nhân viên</TableHead>
                    <TableHead>Trạng thái NV</TableHead>
                    <TableHead className="text-right">Số tiền ứng</TableHead>
                    <TableHead className="text-right">Dư nợ còn lại</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {terminatedDebts?.map((adv) => (
                    <TableRow key={adv.id}>
                      <TableCell className="font-medium">{adv.employee?.fullName}</TableCell>
                      <TableCell>
                        <StatusPill label={adv.employee?.status ?? "TERMINATED"} variant="danger" />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(adv.amount)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-destructive tabular-nums">
                        {formatCurrency(adv.remainingAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {canApprove && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-full h-7 text-xs"
                            onClick={() =>
                              settleMutation.mutate({
                                id: adv.id,
                                reason: "Thu hồi tiền mặt khi thanh lý hợp đồng",
                              })
                            }
                          >
                            Tất toán ngoài bảng lương
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!terminatedDebts || terminatedDebts.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Không có nhân viên nghỉ việc nào còn dư nợ tạm ứng.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Personal Advance Request Modal */}
      <Dialog open={reqOpen} onOpenChange={setReqOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle>Đơn xin tạm ứng lương</DialogTitle>
            <DialogDescription>
              Đơn sẽ được Quản lý/HR duyệt và Kế toán xác nhận giải ngân trước khi cấn trừ vào lương.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Dư nợ tạm ứng hiện tại</span>
                <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                  {formatCurrency(myOutstandingDebt)}
                </span>
              </div>
              {myBaseSalary > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Lương cơ bản hiện tại</span>
                  <span className="font-semibold tabular-nums">{formatCurrency(myBaseSalary)}</span>
                </div>
              )}
              {myBaseSalary > 0 &&
                myOutstandingDebt + (Number(reqAmount) || 0) > myBaseSalary && (
                  <div className="pt-1 flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                    <span>
                      Tổng mức ứng và dư nợ vượt lương cơ bản — phần chưa trừ hết sẽ tự động chuyển
                      sang kỳ lương kế tiếp.
                    </span>
                  </div>
                )}
            </div>

            <div className="space-y-1.5">
              <Label>Số tiền muốn tạm ứng (VND) *</Label>
              <Input
                type="number"
                min={100000}
                step={100000}
                value={reqAmount}
                onChange={(e) => setReqAmount(e.target.value)}
                placeholder="VD: 3000000"
                className="rounded-xl"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Tháng bắt đầu trừ</Label>
                <Select value={String(reqMonth)} onValueChange={(v) => setReqMonth(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <SelectItem key={m} value={String(m)}>
                        Tháng {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Năm</Label>
                <Select value={String(reqYear)} onValueChange={(v) => setReqYear(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[currentYear, currentYear + 1].map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Lý do *</Label>
              <Textarea
                value={reqReason}
                onChange={(e) => setReqReason(e.target.value)}
                placeholder="Nhập lý do xin tạm ứng..."
                className="rounded-xl"
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setReqOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" className="rounded-full" disabled={requestMutation.isPending}>
                Gửi đơn
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Company Batch Advance Modal */}
      <Dialog open={batchOpen} onOpenChange={setBatchOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle>Tạo đợt tạm ứng công ty</DialogTitle>
            <DialogDescription>
              Hỗ trợ nhập số tiền cố định hoặc công thức Excel (vd: <code>ROUND(baseSalary * 0.4, 0)</code>).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBatchSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Tên đợt tạm ứng *</Label>
                <Input
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="VD: Ứng lương giữa tháng 12"
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Kỳ trừ (Tháng)</Label>
                <Select value={String(batchMonth)} onValueChange={(v) => setBatchMonth(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <SelectItem key={m} value={String(m)}>
                        Tháng {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Năm</Label>
                <Select value={String(batchYear)} onValueChange={(v) => setBatchYear(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[currentYear, currentYear + 1].map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Mức tạm ứng (Số hoặc Công thức Excel) *</Label>
              <ExcelFormulaInput
                value={batchFormula}
                onChange={setBatchFormula}
                showQuickChips={false}
              />
            </div>

            <PayrollScopeSelector
              scopeType={batchScopeType}
              targets={batchTargets}
              onScopeTypeChange={setBatchScopeType}
              onTargetsChange={setBatchTargets}
            />

            <div className="space-y-1.5">
              <Label>Lý do *</Label>
              <Textarea
                value={batchReason}
                onChange={(e) => setBatchReason(e.target.value)}
                placeholder="VD: Ứng lương kỳ 1 theo quy chế công ty"
                className="rounded-xl"
                required
              />
            </div>

            {canApprove && (
              <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3 bg-muted/20">
                <div>
                  <div className="text-xs font-semibold">Tự động duyệt & xác nhận giải ngân ngay</div>
                  <div className="text-[11px] text-muted-foreground">
                    Nếu kỳ lương đang có bảng nháp (DRAFT), hệ thống tự động cập nhật cấn trừ ngay.
                  </div>
                </div>
                <Switch checked={autoDisburse} onCheckedChange={setAutoDisburse} />
              </div>
            )}

            {batchPreview && (
              <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Users className="size-3.5 text-primary" /> {batchPreview.matchedEmployees.length} nhân viên
                  </span>
                  <span className="text-primary">
                    Tổng dự kiến: {formatCurrency(batchPreview.totalAmount)}
                  </span>
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => void handleBatchPreview()}
                disabled={!batchFormula.trim() || previewBatchMutation.isPending}
              >
                Tính thử danh sách
              </Button>
              <Button type="submit" className="rounded-full" disabled={createBatchMutation.isPending}>
                Tạo đợt tạm ứng
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
