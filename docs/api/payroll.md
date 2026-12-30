# DevCore ERP — Payroll & Compensation APIs

Base paths:
- `/api/salary-components` — Unified Salary Components (`SYSTEM` / `CONSTANT` / `FORMULA`) & HyperFormula catalog/validation
- `/api/payslip-templates` — Payslip Templates (ordered columns, display names, default mapping by employee/schedule type)
- `/api/employees/:empId/salary-config` — Employee Salary Configurations
- `/api/payrolls` — Payroll Headers, Union Snapshot Columns (`PayrollItem`), Excel Matrix, Formula-Only Audited Edits & Lifecycle
- `/api/payroll-adjustments` — Period-scoped Bonus / Penalty Adjustments (`Apply`) with `isTaxable` & Auto-Sync into `DRAFT`
- `/api/salary-advances` — Dual-flow Salary Advances (Personal Requests & Company Batches) with Post-Net FIFO Auto-Offset Rollover

## Required Headers
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (or auth cookie)

---

## 1. Unified Salary Components (`/api/salary-components`)
> Replaces `/api/salary-variables`. All system feeds (`SYSTEM`), constants (`CONSTANT`), and Excel formulas (`FORMULA`) live in `SalaryComponent` and can cross-reference each other by `code` using HyperFormula.

- `GET /api/salary-components` — List components (query: `type=ADDITION|DEDUCTION|INFO`, `source=SYSTEM|CONSTANT|FORMULA`, `isActive=true|false`)
- `GET /api/salary-components/formula-catalog` — Returns supported Excel functions (`IF`, `IFS`, `SUM`, `ROUND`, `MIN`, `MAX`, `SWITCH`, `IFERROR`, ...) and all active components for Frontend autocomplete
- `POST /api/salary-components/validate-formula` (alias `/validate`) — Validates formula syntax, unknown identifiers, and `#CYCLE!` circular references; returns `{ valid, previewValue, dependencies }`
- `POST /api/salary-components` — Create `CONSTANT` or `FORMULA` component (`code?`, `name`, `type`, `source?`, `valueType?`, `isTaxable?`, `formula`, `description?`)
- `PATCH /api/salary-components/:id` (alias `PUT`) — Update non-system component
- `DELETE /api/salary-components/:id` — Soft-delete component (blocked if `isSystem`, referenced in another component's formula, or used by templates/payrolls)

---

## 2. Payslip Templates (`/api/payslip-templates`)
- `GET /api/payslip-templates` — List active templates with ordered components (`sortOrder`, `displayName`, `overrideFormula`)
- `GET /api/payslip-templates/default?employeeType=...&workScheduleType=...` — Resolve default template for onboarding pre-fill
- `POST /api/payslip-templates` — Create template (`name`, `description?`, `defaultForType?`, `defaultForSchedule?`, `isDefault?`, `components[]`)
- `PATCH /api/payslip-templates/:id` (alias `PUT`) — Update template
- `DELETE /api/payslip-templates/:id` — Soft-delete template

---

## 3. Payroll Header, Items & Excel Matrix (`/api/payrolls`)
- `POST /api/payrolls/preview-eligible-employees` — Preview eligible employees for `{ month, year, scopeType, targets }`; automatically reports `excludedAlreadyPayrolled` (employees already in a non-REJECTED payroll for the same period) and `excludedMissingSalaryConfig`
- `POST /api/payrolls/generate` — Generate Payroll Header + `PayrollApplyTarget` + union `PayrollItem` columns + `Payslip` & `PayslipDetail` (2-pass HyperFormula FT+PT unified) + `RESERVED` advance offsets + Header rollup + `PayrollAuditLog`
- `GET /api/payrolls` — List Payroll Headers (`employeeCount`, `totalAdditions`, `totalDeductions`, `totalNet`, `totalAdvanceDeducted`, `totalTakeHome`, `totalAmount`)
- `GET /api/payrolls/:id` — Full Excel Matrix payload (`items[]` union columns + `payslips[]` with `details[]`, `advanceDeductions[]`, `systemContextSnapshot`, `partTimeBreakdown`, `dailyWorkLogs[]`)
- `PATCH /api/payrolls/:id/items/:itemId/formula` — Override or reset (`formula: null`) column Excel formula in `DRAFT`/`REJECTED` (mandatory `reason >= 5 chars`, full recalculation + header rollup + `PayrollAuditLog`)
- `PATCH /api/payrolls/:id/payslips/:payslipId/details/:detailId/formula` — Override or reset single cell Excel formula in `DRAFT`/`REJECTED` (mandatory `reason >= 5 chars`, full row recalculation + advance re-offset + header rollup + `PayrollAuditLog`)
- `POST /api/payrolls/:id/recalculate` — Recalculate from fresh attendance/spent-time/config/adjustments/advances (mandatory `reason >= 5 chars`, optional `employeeIds`, `resetOverrides`)
- `GET /api/payrolls/:id/audit-logs` — Transparent audit trail of all formula edits, recalculations, syncs, and status changes
- `PATCH /api/payrolls/:id/submit` — `DRAFT -> PENDING_APPROVAL`
- `POST|PATCH /api/payrolls/:id/approve` — `DRAFT|PENDING_APPROVAL -> APPROVED`
- `POST|PATCH /api/payrolls/:id/reject` — `DRAFT|PENDING_APPROVAL -> REJECTED` (`{ reason }`)
- `PATCH /api/payrolls/:id/reopen` — `REJECTED -> DRAFT`
- `PATCH /api/payrolls/:id/pay` — `APPROVED -> PAID` (commits `RESERVED -> CONFIRMED` advance deductions and updates `SalaryAdvance.remainingAmount` / `PARTIALLY_DEDUCTED` / `FULLY_DEDUCTED`)
- `DELETE /api/payrolls/:id` — Delete `DRAFT`/`REJECTED` payroll (releases `RESERVED` advance deductions)
- `GET /api/payrolls/my/payslips` — Current employee's payslips (with live current-month preview)
- `POST /api/payrolls/my/payslips/:payslipId/feedback` — Report attendance discrepancy

---

## 4. Payroll Adjustments — `Apply` (`/api/payroll-adjustments`)
- `GET /api/payroll-adjustments` — List adjustments (query: `month`, `year`, `type`, `search`)
- `POST /api/payroll-adjustments/preview` — Preview matched employee count, sample formula value, `draftPayrollsToSync`, and `lockedPayrollsBlocking`
- `POST /api/payroll-adjustments` — Create adjustment (`name`, `periodMonth`, `periodYear`, `type`, `isTaxable`, `formula`, `scopeType`, `targets`, `reason`); auto-syncs into `DRAFT`/`REJECTED` payrolls, blocks (`409`) if matched employees belong to a locked (`PENDING_APPROVAL`/`APPROVED`/`PAID`) payroll
- `PATCH /api/payroll-adjustments/:id` — Update adjustment (+ auto-sync)
- `DELETE /api/payroll-adjustments/:id` — Soft-delete adjustment (+ remove from `DRAFT` payrolls and recalculate)

---

## 5. Salary Advances — `Advance` (`/api/salary-advances`)
- `GET /api/salary-advances/my` — Current employee's advance requests & deduction history
- `POST /api/salary-advances/request` — Employee submits personal advance request (`{ amount, deductStartMonth, deductStartYear, reason }`)
- `PATCH /api/salary-advances/:id/cancel` — Cancel own `PENDING` request
- `GET /api/salary-advances` — List all advances (HR/Finance)
- `GET /api/salary-advances/terminated-debt` — Alert list of `TERMINATED`/`INACTIVE` employees with `remainingAmount > 0`
- `GET /api/salary-advances/batches` — List company advance batches
- `POST /api/salary-advances/batches/preview` — Preview company batch amounts evaluated via Excel formula
- `POST /api/salary-advances/batches` — Create company batch (`{ name, deductStartMonth, deductStartYear, scopeType, targets, formula, reason, autoApproveAndDisburse? }`)
- `PATCH /api/salary-advances/:id/approve` — `PENDING -> APPROVED`
- `PATCH /api/salary-advances/:id/reject` — `PENDING|APPROVED -> REJECTED` (`{ reason }`)
- `PATCH /api/salary-advances/:id/disburse` — `APPROVED -> DISBURSED` (+ auto-sync into `DRAFT` payrolls)
- `PATCH /api/salary-advances/batches/:batchId/disburse` — Bulk disburse all pending/approved advances in a batch (+ auto-sync into `DRAFT` payrolls)
- `PATCH /api/salary-advances/:id/settle-outside` — Settle remaining debt outside payroll (e.g. cash recovery on termination)
