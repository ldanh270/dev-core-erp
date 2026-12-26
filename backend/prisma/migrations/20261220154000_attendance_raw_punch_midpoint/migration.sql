-- Add LATE_AND_EARLY_LEAVE status
ALTER TYPE "AttendanceStatus" ADD VALUE IF NOT EXISTS 'LATE_AND_EARLY_LEAVE';

-- Create punch enums
CREATE TYPE "AttendancePunchSource" AS ENUM ('DEVICE', 'FORGOT_CARD');
CREATE TYPE "AttendancePunchDirection" AS ENUM ('IN', 'OUT');
CREATE TYPE "AttendancePunchIssue" AS ENUM ('NONE', 'MISSING_CHECK_IN', 'MISSING_CHECK_OUT');

-- Remove gracePeriodMinutes from WorkingShift
ALTER TABLE "WorkingShift" DROP COLUMN IF EXISTS "gracePeriodMinutes";

-- Add punchIssue flag to AttendanceRecord
ALTER TABLE "AttendanceRecord" ADD COLUMN "punchIssue" "AttendancePunchIssue" NOT NULL DEFAULT 'NONE';

-- Create immutable raw AttendancePunch log table
CREATE TABLE "AttendancePunch" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "punchedAt" TIMESTAMP(3) NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "source" "AttendancePunchSource" NOT NULL DEFAULT 'DEVICE',
    "employeeShiftId" TEXT,
    "direction" "AttendancePunchDirection",
    "applicationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AttendancePunch_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "AttendancePunch_employeeId_punchedAt_idx" ON "AttendancePunch"("employeeId", "punchedAt");
CREATE INDEX "AttendancePunch_employeeShiftId_idx" ON "AttendancePunch"("employeeShiftId");
CREATE INDEX "AttendancePunch_applicationId_idx" ON "AttendancePunch"("applicationId");

-- Foreign keys
ALTER TABLE "AttendancePunch" ADD CONSTRAINT "AttendancePunch_employeeId_fkey"
    FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "AttendancePunch" ADD CONSTRAINT "AttendancePunch_employeeShiftId_fkey"
    FOREIGN KEY ("employeeShiftId") REFERENCES "EmployeeShift"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AttendancePunch" ADD CONSTRAINT "AttendancePunch_applicationId_fkey"
    FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE SET NULL ON UPDATE CASCADE;
