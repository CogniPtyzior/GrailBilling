/**
 * Mongoose repository for Auth users.
 */
import { User } from "../../../../domain/entities/user.entity.js";
import type { UserRepositoryPort } from "../../../../domain/repositories/user.repository.port.js";
import { ConflictError } from "../../../../../../shared/application/errors/conflict.error.js";
import { UserModel, type UserDocument } from "../schemas/user.schema.js";

export class MongooseUserRepository implements UserRepositoryPort {
  async save(user: User): Promise<void> {
    const data = user.toPersistence();
    try {
      await UserModel.updateOne(
        { _id: data.id },
        {
          $set: {
            username: data.username,
            passwordHash: data.passwordHash,
            role: data.role,
            active: data.active,
            lastLoginAt: data.lastLoginAt
          }
        },
        { upsert: true }
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError("USER_ALREADY_EXISTS", "A user with this username already exists.");
      }
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id).lean();
    return doc ? toDomain(doc) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const doc = await UserModel.findOne({ username }).lean();
    return doc ? toDomain(doc) : null;
  }

  async countActiveAdmins(): Promise<number> {
    return UserModel.countDocuments({ role: "admin", active: true });
  }

  async list(): Promise<User[]> {
    const docs = await UserModel.find().sort({ username: 1 }).lean();
    return docs.map(toDomain);
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function toDomain(doc: UserDocument): User {
  return new User({
    id: doc._id,
    username: doc.username,
    passwordHash: doc.passwordHash,
    role: doc.role,
    active: doc.active,
    lastLoginAt: doc.lastLoginAt
  });
}
