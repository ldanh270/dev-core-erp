import type { CommonDictionary } from "../vi/common"

/** English common UI strings matching `viCommon` keys strictly. */
export const enCommon: CommonDictionary = {
  actions: {
    confirm: "Confirm",
    cancel: "Cancel",
    retry: "Retry",
    save: "Save",
    delete: "Delete",
    close: "Close",
  },
  states: {
    loading: "Loading...",
    emptyTitle: "No data found",
    emptyDescription: "No records have been created yet.",
    errorTitle: "Failed to load data",
    errorDescription: "Something went wrong while loading data. Please try again.",
  },
  confirm: {
    defaultTitle: "Confirm action",
    defaultDescription: "Are you sure you want to proceed with this action?",
  },
  prompt: {
    defaultTitle: "Enter value",
  },
  language: {
    label: "Language",
    switchAriaLabel: "Switch language",
  },
}
