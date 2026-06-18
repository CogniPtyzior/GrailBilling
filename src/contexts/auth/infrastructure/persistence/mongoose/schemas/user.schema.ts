/**
 * MongoDB schema for API users managed by the Auth context.
 */
import { model, Schema } from "mongoose";
import type { UserRole } from "../../../../domain/entities/user.entity.js";

export type UserDocument = {
  _id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  lastLoginAt?: Date;
};

const userSchema = new Schema<UserDocument>({
  _id: { type: String, required: true },
  username: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "demo"], required: true },
  active: { type: Boolean, required: true, default: true },
  lastLoginAt: { type: Date }
}, { timestamps: true, collection: "users" });

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ role: 1, active: 1 });

export const UserModel = model<UserDocument>("User", userSchema);
