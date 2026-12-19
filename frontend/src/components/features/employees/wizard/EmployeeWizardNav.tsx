import { useLocale } from "@/hooks/use-locale"
import type { WizardTab } from "@/types/employee-wizard.types"

export interface IEmployeeWizardNavProps {
  activeTab: WizardTab
  onTabChange: (tab: WizardTab) => void
}

interface ITabOption {
  id: WizardTab
  labelKey:
    | "employees:directoryWizard.wizard.tabs.bio"
    | "employees:directoryWizard.wizard.tabs.job"
    | "employees:directoryWizard.wizard.tabs.family"
}

const WIZARD_TABS: ITabOption[] = [
  { id: "bio", labelKey: "employees:directoryWizard.wizard.tabs.bio" },
  { id: "job", labelKey: "employees:directoryWizard.wizard.tabs.job" },
  { id: "family", labelKey: "employees:directoryWizard.wizard.tabs.family" },
]

/**
 * Top pill-shaped tab navigation bar for the multi-step employee wizard.
 * Pure UI presentational component.
 */
export function EmployeeWizardNav({ activeTab, onTabChange }: IEmployeeWizardNavProps) {
  const { t } = useLocale()

  return (
    <div className="border border-border rounded-full bg-card overflow-hidden p-1 flex items-center gap-1 shadow-none">
      {WIZARD_TABS.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              onTabChange(tab.id)
            }}
            className={`flex-1 py-2 px-5 text-sm font-medium rounded-full transition-all text-center cursor-pointer ${
              isActive
                ? "bg-primary text-primary-foreground shadow-none font-semibold"
                : "text-muted-foreground hover:bg-muted/50"
            }`}
          >
            {t(tab.labelKey)}
          </button>
        )
      })}
    </div>
  )
}
