import type { SecurityDictionary } from "../vi/security"
import { enSecurityAccessLogs } from "./security/access-logs"
import { enSecurityDatabaseReference } from "./security/database-reference"

/** English security and system administration dictionary matching `viSecurity` keys strictly. */
export const enSecurity: SecurityDictionary = {
  accessLogs: enSecurityAccessLogs,
  databaseReference: enSecurityDatabaseReference,
}
