import { AdvanceBatchesTable } from "@/components/features/payroll/salary-advances/AdvanceBatchesTable"
import { AllAdvancesTable } from "@/components/features/payroll/salary-advances/AllAdvancesTable"
import { CompanyAdvanceBatchDialog } from "@/components/features/payroll/salary-advances/CompanyAdvanceBatchDialog"
import { MyAdvancesTable } from "@/components/features/payroll/salary-advances/MyAdvancesTable"
import { PersonalAdvanceRequestDialog } from "@/components/features/payroll/salary-advances/PersonalAdvanceRequestDialog"
import { TerminatedDebtTable } from "@/components/features/payroll/salary-advances/TerminatedDebtTable"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSalaryAdvancesPage } from "@/hooks/payroll/use-salary-advances-page"

import { AlertTriangle, Plus, Wallet } from "lucide-react"

/**
 * SalaryAdvances — Thin declarative page shell composing employee self-service requests,
 * company-wide advance batches, and terminated-employee debt settlement.
 * All queries, mutations, and modal state live in `useSalaryAdvancesPage`.
 */
export default function SalaryAdvances() {
  const {
    canManage,
    canApprove,
    myAdvances,
    allAdvances,
    batches,
    terminatedDebts,
    outstandingDebtByEmployee,
    openPersonalRequest,
    openBatchModal,
    onCancelAdvance,
    onApproveAdvance,
    onRejectAdvance,
    onDisburseAdvance,
    onDisburseBatch,
    onSettleOutside,
    personalDialogProps,
    batchDialogProps,
  } = useSalaryAdvancesPage()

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
          <Button variant="outline" className="rounded-full gap-1.5" onClick={openPersonalRequest}>
            <Wallet className="size-4" /> Xin tạm ứng cá nhân
          </Button>
          {canManage && (
            <Button className="rounded-full gap-1.5" onClick={openBatchModal}>
              <Plus className="size-4" /> Tạo đợt tạm ứng công ty
            </Button>
          )}
        </div>
      </div>

      {canManage && terminatedDebts.length > 0 && (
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
          <TabsTrigger value="mine">Tạm ứng của tôi ({myAdvances.length})</TabsTrigger>
          {canManage && (
            <>
              <TabsTrigger value="all">Quản lý tất cả ({allAdvances.length})</TabsTrigger>
              <TabsTrigger value="batches">Đợt tạm ứng công ty ({batches.length})</TabsTrigger>
              <TabsTrigger value="debt">Công nợ nghỉ việc ({terminatedDebts.length})</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="mine">
          <MyAdvancesTable advances={myAdvances} onCancel={onCancelAdvance} />
        </TabsContent>

        {canManage && (
          <TabsContent value="all">
            <AllAdvancesTable
              advances={allAdvances}
              outstandingDebtByEmployee={outstandingDebtByEmployee}
              canApprove={canApprove}
              onApprove={onApproveAdvance}
              onReject={onRejectAdvance}
              onDisburse={onDisburseAdvance}
            />
          </TabsContent>
        )}

        {canManage && (
          <TabsContent value="batches">
            <AdvanceBatchesTable
              batches={batches}
              canApprove={canApprove}
              onDisburseBatch={onDisburseBatch}
            />
          </TabsContent>
        )}

        {canManage && (
          <TabsContent value="debt">
            <TerminatedDebtTable
              debts={terminatedDebts}
              canApprove={canApprove}
              onSettleOutside={onSettleOutside}
            />
          </TabsContent>
        )}
      </Tabs>

      <PersonalAdvanceRequestDialog {...personalDialogProps} />
      <CompanyAdvanceBatchDialog {...batchDialogProps} />
    </div>
  )
}
