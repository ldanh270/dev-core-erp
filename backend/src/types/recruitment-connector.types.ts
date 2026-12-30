import type { ImportRecruitmentIntakeInput } from "@/schemas/recruitment.schema.ts"

/** Normalized candidate response row produced by an external recruitment channel connector. */
export type ConnectorIntakeRow = ImportRecruitmentIntakeInput["rows"][number] & {
  externalResponseId: string
  responseData: Record<string, string>
}

export interface IConnectorRowError {
  row: number
  email: string
  code: string
  message: string
  sourceRef: string
  responseData: Record<string, string>
}

export interface IConnectorSyncResult {
  rows: ConnectorIntakeRow[]
  errors: IConnectorRowError[]
  totalFetched: number
}

export interface IConnectorImportInput extends Omit<ImportRecruitmentIntakeInput, "rows"> {
  postingId: string
  rows: ConnectorIntakeRow[]
  connectorErrors: IConnectorRowError[]
}
