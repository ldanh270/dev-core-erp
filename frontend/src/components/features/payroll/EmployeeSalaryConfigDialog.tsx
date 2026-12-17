import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form-ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useEmployeeSalaryConfigDialog } from "@/hooks/payroll/use-employee-salary-config-dialog"
import { useLocale } from "@/hooks/use-locale"

import { History, Loader2, Save, User } from "lucide-react"

import { SalaryConfigFormFields } from "./SalaryConfigFormFields"
import { SalaryConfigHistoryTimeline } from "./SalaryConfigHistoryTimeline"

/** Props for the employee salary configuration dialog. */
export interface IEmployeeSalaryConfigDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: { id: string; fullName: string; position?: string } | null
}

/**
 * Modal dialog to configure base salary and payslip template for an individual employee.
 * UI only; form state, queries, and mutations live in `useEmployeeSalaryConfigDialog`.
 *
 * @param props - Dialog visibility state, close callback, and target employee summary.
 */
export default function EmployeeSalaryConfigDialog({
  open,
  onOpenChange,
  employee,
}: IEmployeeSalaryConfigDialogProps) {
  const { t } = useLocale()
  const {
    canReadConfig,
    activeTab,
    setActiveTab,
    templates,
    isActiveLoading,
    history,
    isHistoryLoading,
    isPending,
    form,
    onSubmit,
  } = useEmployeeSalaryConfigDialog({ open, onOpenChange, employee })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-162.5 max-h-[85vh] flex flex-col rounded-xl overflow-hidden p-0">
        <DialogHeader className="px-6 pt-5 pb-3 border-b bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <User className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold">
                {t("payroll:salaryTemplates.employeeSalary.configDialog.title", {
                  name: employee?.fullName ?? "",
                })}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {t("payroll:salaryTemplates.employeeSalary.configDialog.subtitle", {
                  position:
                    employee?.position ||
                    t("payroll:salaryTemplates.employeeSalary.configDialog.defaultPosition"),
                  id: employee?.id ? employee.id.slice(-6).toUpperCase() : "—",
                })}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="px-6 py-3 border-b border-border/50">
            <TabsList className="bg-muted/50 rounded-lg p-1">
              {canReadConfig && (
                <>
                  <TabsTrigger
                    value="config"
                    className="rounded-md gap-1.5 py-1.5 px-4 text-xs cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />{" "}
                    {t("payroll:salaryTemplates.employeeSalary.configDialog.tabConfig")}
                  </TabsTrigger>
                  <TabsTrigger
                    value="history"
                    className="rounded-md gap-1.5 py-1.5 px-4 text-xs cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" />{" "}
                    {t("payroll:salaryTemplates.employeeSalary.configDialog.tabHistory")}
                  </TabsTrigger>
                </>
              )}
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto p-6 min-h-0">
            {canReadConfig && (
              <>
                <TabsContent value="config" className="mt-0 outline-none">
                  {isActiveLoading ? (
                    <div className="flex h-40 items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)}>
                        <SalaryConfigFormFields
                          form={form}
                          templates={templates}
                          isPending={isPending}
                          onClose={() => onOpenChange(false)}
                        />
                      </form>
                    </Form>
                  )}
                </TabsContent>

                <TabsContent value="history" className="mt-0 outline-none">
                  <SalaryConfigHistoryTimeline history={history} isLoading={isHistoryLoading} />
                </TabsContent>
              </>
            )}
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
