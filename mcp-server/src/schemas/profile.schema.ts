/** Editable personal contact, banking, and emergency fields for self-service profile updates. */
export interface IUpdateProfileInput {
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  bankName?: string
  bankAccountNumber?: string
  taxNumber?: string
  emergencyContactName?: string
  emergencyContactPhone?: string
}

/** Credentials payload for updating the authenticated user's password. */
export interface IChangePasswordInput {
  currentPassword?: string
  newPassword: string
}

/** Payload for binding an existing employee profile using an issued access code. */
export interface ILinkEmployeeInput {
  employeeId: string
  accessCode: string
}
