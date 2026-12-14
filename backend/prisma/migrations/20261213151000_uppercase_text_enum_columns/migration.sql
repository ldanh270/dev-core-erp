-- Standardize remaining text-column enum values to UPPER_SNAKE_CASE.
-- Keeps existing persisted rows synchronized with backend/frontend constants.

UPDATE "Notification"
SET "type" = UPPER("type"),
    "priority" = UPPER("priority")
WHERE "type" <> UPPER("type") OR "priority" <> UPPER("priority");

UPDATE "CustomQuery"
SET "type" = UPPER("type")
WHERE "type" <> UPPER("type");

ALTER TABLE "CustomQuery"
ALTER COLUMN "type" SET DEFAULT 'GANTT';

UPDATE "SpentTime"
SET "workTimeType" = UPPER("workTimeType")
WHERE "workTimeType" <> UPPER("workTimeType");

ALTER TABLE "SpentTime"
ALTER COLUMN "workTimeType" SET DEFAULT 'WORKING_DAY';
