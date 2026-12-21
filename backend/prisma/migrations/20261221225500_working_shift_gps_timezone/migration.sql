-- Make gpsRadiusMeters nullable so explicit opt-out (requireGps = false) can clear all GPS fields cleanly.
ALTER TABLE "WorkingShift" ALTER COLUMN "gpsRadiusMeters" DROP NOT NULL;
ALTER TABLE "WorkingShift" ALTER COLUMN "gpsRadiusMeters" DROP DEFAULT;

-- Add explicit GPS enforcement flag; backfill legacy shifts missing coordinates as requireGps = false.
ALTER TABLE "WorkingShift" ADD COLUMN "requireGps" BOOLEAN NOT NULL DEFAULT true;
UPDATE "WorkingShift"
SET "requireGps" = false
WHERE "gpsLat" IS NULL OR "gpsLng" IS NULL OR "gpsRadiusMeters" IS NULL;

-- Add per-shift IANA timezone (auto-suggested from coordinates on shift creation/update).
ALTER TABLE "WorkingShift" ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh';
