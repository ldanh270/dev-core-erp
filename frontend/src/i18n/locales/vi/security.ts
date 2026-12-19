import type { DeepStringRecord } from "./common"
import { viSecurityAccessLogs } from "./security/access-logs"
import { viSecurityDatabaseReference } from "./security/database-reference"

/** Vietnamese security and system administration dictionary. */
export const viSecurity = {
  accessLogs: viSecurityAccessLogs,
  databaseReference: viSecurityDatabaseReference,
} as const

export type SecurityDictionary = DeepStringRecord<typeof viSecurity>
