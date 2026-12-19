-- CreateEnum
CREATE TYPE "LeaveSession" AS ENUM ('FULL_DAY', 'MORNING', 'AFTERNOON');

-- CreateEnum
CREATE TYPE "LeaveAdjustmentType" AS ENUM ('OPENING_BALANCE', 'BONUS', 'COMP_OFF', 'CORRECTION', 'ENCASHMENT');

-- AlterTable: WorkingShift (add shift day weight)
ALTER TABLE "WorkingShift" ADD COLUMN "workDayValue" DECIMAL(4,2) NOT NULL DEFAULT 1.0;

-- AlterTable: RealShift (track approved unpaid leave and leave weight)
ALTER TABLE "RealShift" ADD COLUMN "isUnpaidLeave" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "RealShift" ADD COLUMN "leaveWorkDayValue" DECIMAL(4,2);

-- AlterTable: EmployeeLeaveBalance (break down totalDays into baseQuotaDays + carryOverDays + adjustmentDays)
ALTER TABLE "EmployeeLeaveBalance" ADD COLUMN "baseQuotaDays" DECIMAL(5,2) NOT NULL DEFAULT 0;
ALTER TABLE "EmployeeLeaveBalance" ADD COLUMN "carryOverDays" DECIMAL(5,2) NOT NULL DEFAULT 0;
ALTER TABLE "EmployeeLeaveBalance" ADD COLUMN "adjustmentDays" DECIMAL(5,2) NOT NULL DEFAULT 0;
UPDATE "EmployeeLeaveBalance" SET "baseQuotaDays" = "totalDays";

-- AlterTable: ApplicationLeaveDetail (simplify to PAID/UNPAID + session scope)
ALTER TABLE "ApplicationLeaveDetail" ADD COLUMN "session" "LeaveSession" NOT NULL DEFAULT 'FULL_DAY';
ALTER TABLE "ApplicationLeaveDetail" DROP COLUMN "leaveType";

-- DropEnum: LeaveType (replaced by unified pool with RegimeType PAID/UNPAID)
DROP TYPE "LeaveType";

-- AlterTable: Payslip (support fractional half-day values)
ALTER TABLE "Payslip" ALTER COLUMN "workingDays" SET DATA TYPE DECIMAL(5,2) USING "workingDays"::DECIMAL(5,2);
ALTER TABLE "Payslip" ALTER COLUMN "absentDays" SET DATA TYPE DECIMAL(5,2) USING "absentDays"::DECIMAL(5,2);

-- CreateTable: LeavePolicySettings
CREATE TABLE "LeavePolicySettings" (
    "id" TEXT NOT NULL DEFAULT 'GLOBAL',
    "annualQuotaDays" DECIMAL(5,2) NOT NULL DEFAULT 12,
    "quotaFormula" TEXT NOT NULL DEFAULT 'IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + FLOOR(seniorityYears / 5)',
    "carryOverEnabled" BOOLEAN NOT NULL DEFAULT true,
    "maxCarryOverDays" DECIMAL(5,2) DEFAULT 5,
    "carryOverFormula" TEXT NOT NULL DEFAULT 'MIN(prevRemaining, maxCarryOver)',
    "carryOverExpiryMonth" INTEGER,
    "eligibleEmployeeTypes" "EmployeeType"[] DEFAULT ARRAY['FULL_TIME']::"EmployeeType"[],
    "allowBackdatedLeave" BOOLEAN NOT NULL DEFAULT true,
    "maxBackdateDays" INTEGER NOT NULL DEFAULT 3,
    "cutoffMinutesBeforeShift" INTEGER NOT NULL DEFAULT 0,
    "updatedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeavePolicySettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable: LeaveBalanceAdjustment
CREATE TABLE "LeaveBalanceAdjustment" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "days" DECIMAL(5,2) NOT NULL,
    "type" "LeaveAdjustmentType" NOT NULL,
    "reason" TEXT NOT NULL,
    "payrollYear" INTEGER,
    "payrollMonth" INTEGER,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeaveBalanceAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateTable: ApplicationLeaveAllocation
CREATE TABLE "ApplicationLeaveAllocation" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "days" DECIMAL(5,2) NOT NULL,

    CONSTRAINT "ApplicationLeaveAllocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeavePolicySettings_updatedById_idx" ON "LeavePolicySettings"("updatedById");
CREATE INDEX "LeaveBalanceAdjustment_employeeId_year_idx" ON "LeaveBalanceAdjustment"("employeeId", "year");
CREATE INDEX "LeaveBalanceAdjustment_type_payrollYear_payrollMonth_idx" ON "LeaveBalanceAdjustment"("type", "payrollYear", "payrollMonth");
CREATE INDEX "LeaveBalanceAdjustment_createdById_idx" ON "LeaveBalanceAdjustment"("createdById");
CREATE UNIQUE INDEX "ApplicationLeaveAllocation_applicationId_year_key" ON "ApplicationLeaveAllocation"("applicationId", "year");
CREATE INDEX "ApplicationLeaveAllocation_year_idx" ON "ApplicationLeaveAllocation"("year");

-- AddForeignKey
ALTER TABLE "LeavePolicySettings" ADD CONSTRAINT "LeavePolicySettings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LeaveBalanceAdjustment" ADD CONSTRAINT "LeaveBalanceAdjustment_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LeaveBalanceAdjustment" ADD CONSTRAINT "LeaveBalanceAdjustment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ApplicationLeaveAllocation" ADD CONSTRAINT "ApplicationLeaveAllocation_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;
