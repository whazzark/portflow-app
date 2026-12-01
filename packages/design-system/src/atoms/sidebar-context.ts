import * as React from 'react'

/** What `SidebarProvider` gives the parts of the sidebar and the layout around it. */
export type SidebarContextProps = {
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
  /** The trigger: the sheet gives it the focus back when it closes. */
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

/** Set by `SidebarProvider`. */
export const SidebarContext = React.createContext<SidebarContextProps | null>(null)

/** The state of the sidebar around the part that calls it, and what changes it. */
export function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.')
  }

  return context
}
