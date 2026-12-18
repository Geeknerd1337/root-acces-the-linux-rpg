import type { SourceFile, SourceId, SourceFailure } from './sources'
import type { Result } from './protocol'
export type ContractId = 'C01' | 'C02' | 'C03' | 'C04' | 'C05' | 'C06' | 'C07'
export interface GuestRuntime {
  exercise(): Promise<Result>
  boot(): Promise<void>
  dispose(): void
  run(action: 'setup' | 'validate', id: ContractId, reset?: boolean): Promise<Result>
  capture(id: SourceId): Promise<SourceFile | SourceFailure>
  restore(id: SourceId, file: SourceFile, fresh: boolean): Promise<'stored' | SourceFailure>
  onOutput(write: (data: Uint8Array) => void): () => void
  input(text: string): void
  resize(rows: number, cols: number): void
}
