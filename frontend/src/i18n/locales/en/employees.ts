import type { EmployeesDictionary } from "../vi/employees"
import { enEmployeesContractsInsurance } from "./employees/contracts-insurance"
import { enEmployeesDirectoryWizard } from "./employees/directory-wizard"

/** English employees, contracts, and social insurance domain dictionary matching `viEmployees`. */
export const enEmployees: EmployeesDictionary = {
  directoryWizard: enEmployeesDirectoryWizard,
  contractsInsurance: enEmployeesContractsInsurance,
}
