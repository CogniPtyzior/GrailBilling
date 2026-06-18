/**
 * Shared Mongo lifecycle helpers for integration tests.
 *
 * Tests intentionally skip unless MONGODB_URI_TEST is set, keeping the default
 * developer workflow fast and dependency-light.
 */
import mongoose from "mongoose";

export const shouldRunMongoTests = Boolean(process.env.MONGODB_URI_TEST);

function isolatedTestUri(): string {
  const uri = new URL(process.env.MONGODB_URI_TEST!);
  const baseName = uri.pathname.replace(/^\//, "");
  uri.pathname = `/${baseName}-integration-${process.pid}`;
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
