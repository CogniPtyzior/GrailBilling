/**
 * MongoDB-backed token epoch store used for global Bearer token invalidation.
 */
import type { TokenEpochStorePort } from "../../../../application/ports/token-epoch-store.port.js";
import { AUTH_TOKEN_EPOCH_ID, AuthTokenEpochModel } from "../schemas/auth-token-epoch.schema.js";

const initialEpoch = new Date(0);

export class MongooseTokenEpochStore implements TokenEpochStorePort {
  async currentEpoch(): Promise<string> {
    const doc = await AuthTokenEpochModel.findOneAndUpdate(
      { _id: AUTH_TOKEN_EPOCH_ID },
      { $setOnInsert: { epoch: initialEpoch } },
      { new: true, upsert: true }
    ).lean();

    return doc.epoch.toISOString();
  }

  async rotateEpoch(now = new Date()): Promise<string> {
    const doc = await AuthTokenEpochModel.findOneAndUpdate(
      { _id: AUTH_TOKEN_EPOCH_ID },
      { $set: { epoch: now } },
      { new: true, upsert: true }
    ).lean();

    return doc.epoch.toISOString();
  }
}
