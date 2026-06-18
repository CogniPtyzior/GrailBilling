/**
 * Stores the current token epoch used to invalidate all previously issued JWTs.
 */
export interface TokenEpochStorePort {
  currentEpoch(): Promise<string>;
  rotateEpoch(now?: Date): Promise<string>;
}
