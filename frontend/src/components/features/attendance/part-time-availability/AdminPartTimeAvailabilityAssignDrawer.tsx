/**
 * Drawer shell for assigning one employee's submitted availability.
 * Form state remains in the panel so opening and closing the drawer has no persistence side effect.
 */
import { AppDrawer } from "@/components/common/AppDrawer"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeEmployeeSuggestion,
} from "@/types/part-time-availability.types"

import { AdminPartTimeAvailabilityAssignPanel } from "./AdminPartTimeAvailabilityAssignPanel"

interface IAdminPartTimeAvailabilityAssignDrawerProps {
  availability: IPartTimeWeeklyAvailability | null
  weekStart: Date
  weekStartKey: string
  isOpen: boolean
  onClose: () => void
  suggestion?: ISuggestPartTimeEmployeeSuggestion
}

/** Wide drawer shell for admin shift assignment (wraps assign panel). */
export function AdminPartTimeAvailabilityAssignDrawer({
  availability,
  weekStart,
  weekStartKey,
  isOpen,
  onClose,
  suggestion,
}: IAdminPartTimeAvailabilityAssignDrawerProps) {
  if (!availability) return null

  return (
    <AppDrawer isOpen={isOpen} onClose={onClose} widthClassName="w-full sm:max-w-[72vw]">
      <AdminPartTimeAvailabilityAssignPanel
        availability={availability}
        weekStart={weekStart}
        weekStartKey={weekStartKey}
        // Close drawer after successful assign so admin sees refreshed roster.
        onAssigned={onClose}
        suggestion={suggestion}
      />
    </AppDrawer>
  )
}
