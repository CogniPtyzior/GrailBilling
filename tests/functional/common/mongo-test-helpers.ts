/**
 * Shared Mongo lifecycle helpers for functional HTTP tests.
 */
import mongoose from "mongoose";
import request from "supertest";
import type { Express } from "express";
import { User } from "../../../src/contexts/auth/domain/entities/user.entity.js";
import type { UserRole } from "../../../src/contexts/auth/domain/entities/user.entity.js";
import { MongooseUserRepository } from "../../../src/contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-user.repository.js";
import { BcryptPasswordHasher } from "../../../src/contexts/auth/infrastructure/security/bcrypt-password-hasher.js";

export const shouldRunMongoTests = Boolean(process.env.MONGODB_URI_TEST);

function isolatedTestUri(): string {
  const uri = new URL(process.env.MONGODB_URI_TEST!);
  const baseName = uri.pathname.replace(/^\//, "");
  uri.pathname = `/${baseName}-functional-${process.pid}`;
  return uri.toString();
}

function ensureSafeTestDatabase(): void {
  const dbName = mongoose.connection.db?.databaseName ?? "";
  if (!/test/i.test(dbName)) {
    throw new Error(`Refusing to drop non-test MongoDB database "${dbName}".`);
  }
}

export async function connectTestMongo(): Promise<void> {
  if (shouldRunMongoTests && mongoose.connection.readyState === 0) {
    await mongoose.connect(isolatedTestUri());
  }
}

export async function resetTestMongo(): Promise<void> {
  if (shouldRunMongoTests) {
    ensureSafeTestDatabase();
    await mongoose.connection.db?.dropDatabase();
  }
}

export async function disconnectTestMongo(): Promise<void> {
  if (shouldRunMongoTests) {
    await mongoose.disconnect();
  }
}

export async function authHeader(app: Express, role: UserRole = "demo"): Promise<string> {
  const username = role === "admin" ? "admin" : "demo";
  const password = role === "admin" ? "admin-password" : "demo-password";
  await seedAuthUser({ id: `user-${role}`, username, password, role });

  const response = await request(app).post("/api/auth/token").send({ username, password });
  return `Bearer ${response.body.accessToken}`;
}

async function seedAuthUser(input: { id: string; username: string; password: string; role: UserRole }): Promise<void> {
  const users = new MongooseUserRepository();
  const passwords = new BcryptPasswordHasher();
  await users.save(new User({
    id: input.id,
    username: input.username,
    passwordHash: await passwords.hash(input.password),
    role: input.role,
    active: true
  }));
}
