import {
  connectMongo,
  disconnectMongo
} from "../../src/shared/infrastructure/database/mongoose.connection.js";
import { syncMongoIndexes } from "../../src/shared/infrastructure/database/mongo-indexes.js";

await connectMongo();
await syncMongoIndexes();
console.info("MongoDB indexes synchronized.");
await disconnectMongo();
