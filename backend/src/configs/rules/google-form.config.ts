/** Supported Google Forms input field types for candidate intake questionnaires. */
export const GOOGLE_FORM_FIELD_TYPE = {
  SHORT_TEXT: "SHORT_TEXT",
  PARAGRAPH: "PARAGRAPH",
} as const

/** Tuple of allowed Google Forms field types for Zod schema validation. */
export const GOOGLE_FORM_FIELD_TYPES = Object.values(GOOGLE_FORM_FIELD_TYPE) as [
  (typeof GOOGLE_FORM_FIELD_TYPE)[keyof typeof GOOGLE_FORM_FIELD_TYPE],
  ...(typeof GOOGLE_FORM_FIELD_TYPE)[keyof typeof GOOGLE_FORM_FIELD_TYPE][],
]

/** Schema definition describing one generated Google Form question field. */
export interface IGoogleFormFieldDefinition {
  key: string
  label: string
  type: (typeof GOOGLE_FORM_FIELD_TYPES)[number]
  required: boolean
}

export const GOOGLE_FORM_QUESTION_PREFIX = "devcore_"
export const GOOGLE_FORM_SOURCE_CODE_PREFIX = "GFORM"

/** Default candidate intake fields provisioned when a requisition omits a custom schema. */
export const GOOGLE_FORM_DEFAULT_FIELDS: readonly IGoogleFormFieldDefinition[] = [
  { key: "full_name", label: "Họ và tên", type: "SHORT_TEXT", required: true },
  { key: "email", label: "Email", type: "SHORT_TEXT", required: true },
  { key: "phone", label: "Số điện thoại", type: "SHORT_TEXT", required: false },
  { key: "cv_url", label: "Đường dẫn CV", type: "SHORT_TEXT", required: false },
] as const

/** Builds the deterministic Google Form question ID for a candidate field key. */
export const googleFormQuestionId = (key: string) => `${GOOGLE_FORM_QUESTION_PREFIX}${key}`
