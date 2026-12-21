import { MongoMemoryServer } from "mongodb-memory-server-core";
import { start } from "./app.js";
import fs from "node:fs";
import path from "node:path";
const dbPath = path.resolve(".local/campus");
fs.mkdirSync(dbPath, { recursive: true });
const mongo = await MongoMemoryServer.create({
  instance: { dbPath, storageEngine: "wiredTiger" },
});
await start(mongo.getUri("campus"), true);
