/** Education history entry captured in the employee onboarding wizard. */
export interface IEducationItem {
  id: string
  fromMonthYear: string
  toMonthYear: string
  degree: string
  trainingType: string
  major: string
  school: string
}

export interface IExperienceItem {
  id: string
  fromMonthYear: string
  toMonthYear: string
  company: string
  position: string
  description: string
}

export interface IFamilyMemberItem {
  id: string
  nationalId: string
  gender: string
  dateOfBirth: string
  nationality: string
  ethnicity: string
  relationship: string
  birthAddress: string
  isDependent: boolean
}

export interface IEmployeeWizardFormData {
  // Tab 1: Biography & personal profile
  fullName: string
  gender: string
  dateOfBirth: string
  placeOfBirth: string
  nationality: string
  ethnicity: string
  religion: string
  nationalId: string
  idIssueDate: string
  idIssuePlace: string
  permanentAddress: string
  province: string
  district: string
  maritalStatus: string
  idFrontUrl?: string
  idBackUrl?: string

  // Contact details
  phone: string
  email: string
  currentAddress: string
  currentProvince: string
  currentDistrict: string

  // Education & work history
  educations: IEducationItem[]
  experiences: IExperienceItem[]

  // Tab 2: Employment details
  employeeCode: string
  workLocation: string
  department: string
  positionId: string
  startDate: string
  employeeType: string
  workScheduleType: string
  managerId: string
  salaryTemplateId?: string
  baseSalary?: number

  // Account credentials
  username: string
  password?: string
  role: string
  autoGenUsername: boolean
  autoGenPassword: boolean

  // Tab 3: Family & household members
  familyCode: string
  headFullName: string
  headPhone: string
  headNationalId: string
  householdAddress: string
  householdProvince: string
  householdDistrict: string
  familyMembers: IFamilyMemberItem[]
}

export type WizardTab = "bio" | "job" | "family"
