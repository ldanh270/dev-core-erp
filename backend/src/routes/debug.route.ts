import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { ROUTE_MANIFEST } from "@/configs/system/route-manifest.config.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"

import express from "express"

/** Express router exposing internal RBAC route-manifest diagnostics for authorized admins. */
const debugRoutes = express.Router()

debugRoutes.get(
  "/route-manifest",
  authenticate,
  requirePermission(PERMISSION_CODE.ROLE_READ),
  (_req, res) => {
    res.json({ data: ROUTE_MANIFEST })
  },
)

export default debugRoutes
