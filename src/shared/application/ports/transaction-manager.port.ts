/**
 * Application-level transaction abstraction independent from MongoDB.
 */
export interface TransactionContext {
  readonly native?: unknown;
}

export interface TransactionManagerPort {
  runInTransaction<T>(callback: (context: TransactionContext) => Promise<T>): Promise<T>;
}
