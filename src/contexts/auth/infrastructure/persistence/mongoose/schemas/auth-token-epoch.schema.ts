/**
 * Technical Auth document storing the current JWT invalidation epoch.
 */
import { model, Schema } from "mongoose";

export type AuthTokenEpochDocument = {
  _id: string;
  epoch: Date;
};

const authTokenEpochSchema = new Schema<AuthTokenEpochDocument>(
  {
    _id: { type: String, required: true },
    epoch: { type: Date, required: true }
  },
  { timestamps: true, collection: "authTokenEpochs" }
);

export const AUTH_TOKEN_EPOCH_ID = "auth-token-epoch";

export const AuthTokenEpochModel = model<AuthTokenEpochDocument>(
  "AuthTokenEpoch",
  authTokenEpochSchema
);
