export const GOOGLE_FORM_FIELD_TYPE = {
  SHORT_TEXT: "SHORT_TEXT",
  PARAGRAPH: "PARAGRAPH",
} as const

export const GOOGLE_FORM_FIELD_TYPES = Object.values(GOOGLE_FORM_FIELD_TYPE) as [
  (typeof GOOGLE_FORM_FIELD_TYPE)[keyof typeof GOOGLE_FORM_FIELD_TYPE],
  ...(typeof GOOGLE_FORM_FIELD_TYPE)[keyof typeof GOOGLE_FORM_FIELD_TYPE][],
]

export interface IGoogleFormFieldDefinition {
  key: string
  label: string
  type: (typeof GOOGLE_FORM_FIELD_TYPES)[number]
  required: boolean
}

export const GOOGLE_FORM_QUESTION_PREFIX = "devcore_"
export const GOOGLE_FORM_SOURCE_CODE_PREFIX = "GFORM"

export const GOOGLE_FORM_DEFAULT_FIELDS: readonly IGoogleFormFieldDefinition[] = [
  { key: "full_name", label: "Họ và tên", type: "SHORT_TEXT", required: true },
  { key: "email", label: "Email", type: "SHORT_TEXT", required: true },
  { key: "phone", label: "Số điện thoại", type: "SHORT_TEXT", required: false },
  { key: "cv_url", label: "Đường dẫn CV", type: "SHORT_TEXT", required: false },
] as const

export const googleFormQuestionId = (key: string) => `${GOOGLE_FORM_QUESTION_PREFIX}${key}`
