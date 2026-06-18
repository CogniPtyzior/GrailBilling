/**
 * MongoDB transaction adapter implementing the application transaction port.
 */
import mongoose, { type ClientSession } from "mongoose";
import type {
  TransactionContext,
  TransactionManagerPort
} from "../../application/ports/transaction-manager.port.js";

export type MongooseTransactionContext = TransactionContext & {
  native: ClientSession;
};

export class MongooseTransactionManager implements TransactionManagerPort {
  async runInTransaction<T>(callback: (context: TransactionContext) => Promise<T>): Promise<T> {
    try {
      return await mongoose.connection.transaction(async (session) => {
        return callback({ native: session });
      });
    } catch (error) {
      if (!isUnsupportedTransactionError(error)) throw error;

      // Local standalone MongoDB does not support transactions. The fallback
      // keeps the demo API usable while replica-set deployments still get real
      // atomicity through the branch above.
      return callback({});
    }
  }
}

function isUnsupportedTransactionError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 20 &&
    "codeName" in error &&
    error.codeName === "IllegalOperation"
  );
}
