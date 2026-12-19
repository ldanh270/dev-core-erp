import { SUBSYSTEMS } from "@/config/subsystem.config"
import type { ISubsystemConfig, SubsystemId } from "@/config/subsystem.config"

import { create } from "zustand"

/** Zustand store state tracking the currently active ERP subsystem. */
interface ISubsystemState {
  activeSubsystem: SubsystemId
  setActiveSubsystem: (id: SubsystemId) => void
  getActiveSubsystemConfig: () => ISubsystemConfig | undefined
}

/** Client store tracking active subsystem navigation selection. */
export const useSubsystemStore = create<ISubsystemState>((set, get) => ({
  activeSubsystem: "attendance",

  setActiveSubsystem: (id) => {
    set({ activeSubsystem: id })
  },

  getActiveSubsystemConfig: () => {
    const { activeSubsystem } = get()
    return SUBSYSTEMS.find((s) => s.id === activeSubsystem)
  },
}))
