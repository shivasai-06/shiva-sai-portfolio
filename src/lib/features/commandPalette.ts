/**
 * Stage 4 architecture contract — Ctrl + K Command Palette.
 *
 * Types and registry helpers only. UI and keyboard binding are intentionally
 * deferred until explicitly requested.
 */

export type CommandCategory =
  | 'navigation'
  | 'pages'
  | 'projects'
  | 'social'
  | 'resume'
  | 'system'

export interface CommandItem {
  readonly id: string
  readonly label: string
  readonly description?: string
  readonly category: CommandCategory
  readonly shortcut?: string
  readonly keywords?: readonly string[]
  readonly external?: boolean
  readonly execute: () => void
}

export interface CommandGroup {
  readonly id: CommandCategory
  readonly label: string
  readonly items: readonly CommandItem[]
}

export interface CommandPaletteController {
  readonly isOpen: boolean
  readonly query: string
  open: () => void
  close: () => void
  toggle: () => void
  setQuery: (next: string) => void
  register: (item: CommandItem) => () => void
  getGroups: (filter?: string) => readonly CommandGroup[]
}
