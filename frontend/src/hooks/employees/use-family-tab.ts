import { useCallback, useState } from "react"

/**
 * Encapsulates accordion collapse state for the household and family-member sections in `FamilyTab`.
 *
 * @returns Expansion flags and memoized toggle callbacks for both wizard cards.
 */
export function useFamilyTab() {
  const [openHouseholdInfo, setOpenHouseholdInfo] = useState(true)
  const [openMembers, setOpenMembers] = useState(true)

  const toggleHouseholdInfo = useCallback(() => {
    setOpenHouseholdInfo((prev) => !prev)
  }, [])

  const toggleMembers = useCallback(() => {
    setOpenMembers((prev) => !prev)
  }, [])

  return {
    openHouseholdInfo,
    toggleHouseholdInfo,
    openMembers,
    toggleMembers,
  }
}
