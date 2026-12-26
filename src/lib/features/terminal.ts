/**
 * Stage 4 architecture contract — Interactive Developer Terminal.
 *
 * Contracts only. No fake commands or mock responses are registered here.
 */

export type TerminalLineKind = 'input' | 'output' | 'error' | 'system'

export interface TerminalLine {
  readonly id: string
  readonly kind: TerminalLineKind
  readonly content: string
}

export interface TerminalExecutionContext {
  navigateToSection: (sectionId: string) => void
  navigateToRoute: (path: string) => void
  openExternalUrl: (url: string) => void
  clear: () => void
}

export interface TerminalCommand {
  readonly name: string
  readonly description: string
  readonly usage?: string
  readonly aliases?: readonly string[]
  readonly run: (
    args: readonly string[],
    context: TerminalExecutionContext,
  ) => readonly TerminalLine[] | Promise<readonly TerminalLine[]>
}

export interface TerminalRegistry {
  register: (command: TerminalCommand) => () => void
  list: () => readonly TerminalCommand[]
  resolve: (input: string) => TerminalCommand | undefined
}
