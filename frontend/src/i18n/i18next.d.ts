import type { i18nResources } from "./index"

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common"
    resources: (typeof i18nResources)["vi"]
  }
}
