import type { DeepStringRecord } from "./common"
import { viEmployeesContractsInsurance } from "./employees/contracts-insurance"
import { viEmployeesDirectoryWizard } from "./employees/directory-wizard"

/** Vietnamese employees, contracts, and social insurance domain dictionary. */
export const viEmployees = {
  directoryWizard: viEmployeesDirectoryWizard,
  contractsInsurance: viEmployeesContractsInsurance,
} as const

export type EmployeesDictionary = DeepStringRecord<typeof viEmployees>
