import type { CommonDictionary } from "../vi/common"

/** English common UI strings matching `viCommon` keys strictly. */
export const enCommon: CommonDictionary = {
  actions: {
    confirm: "Confirm",
    cancel: "Cancel",
    retry: "Retry",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    close: "Close",
    back: "Back",
    reset: "Reset",
    apply: "Apply",
    clear: "Clear",
    viewDetail: "View details",
    processing: "Processing...",
    actions: "Actions",
  },
  search: {
    placeholder: "Search...",
    ariaLabel: "Search",
    triggerAriaLabel: "Trigger search",
    clearAriaLabel: "Clear search",
  },
  pagination: {
    show: "Show",
    of: "of",
    previous: "Previous",
    next: "Next",
    previousAriaLabel: "Go to previous page",
    nextAriaLabel: "Go to next page",
    previousTitle: "Previous page",
    nextTitle: "Next page",
  },
  table: {
    noSearchResultsTitle: "No matching results",
    noSearchResultsDescription: 'No records match the keyword "{{keyword}}".',
    emptyTitle: "No data",
    emptyDescription: "No records have been recorded yet.",
  },
  datePicker: {
    selectDate: "Select date...",
    selectRange: "Select date range...",
    fromDate: "From {{date}}",
    toDate: "To {{date}}",
  },
  dialog: {
    defaultTitle: "Dialog",
    defaultDescription: "Interactive dialog",
    drawerTitle: "Detail panel",
    drawerDescription: "Detailed content panel",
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
