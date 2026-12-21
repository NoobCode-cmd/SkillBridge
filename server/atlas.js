import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { MongoClient } from "mongodb";
import { createServer } from "vite";
import { createApp } from "./app.js";

// Keep individual developer passwords outside the synced project directory.
const file = join(homedir(), ".skillbridge.env");
if (existsSync(file)) process.loadEnvFile(file);
const uri = process.env.MONGODB_URI || "";
if (!/^mongodb\+srv:\/\/[^\s<>]+@(?:[a-z0-9-]+\.)+mongodb\.net(?:\/[^\s<>]*)?$/i.test(uri)) {
  console.error("Set MONGODB_URI to your Atlas Drivers URI in " + file + ". See ATLAS.md.");
  process.exit(1);
}

let client, api, vite;
try {
  client = new MongoClient(uri, {
    appName: "SkillBridge",
    serverSelectionTimeoutMS: 12000,
    tls: true,
  });
  await client.connect();
  const db = client.db("skillbridge");
  await db.command({ ping: 1 });
  const app = await createApp(db, false);
  api = app.listen(0, "127.0.0.1");
  await once(api, "listening");
  vite = await createServer({
    configFile: false,
    envFile: false,
    server: {
      host: "127.0.0.1",
      port: 5174,
      strictPort: true,
      proxy: { "/api": "http://127.0.0.1:" + api.address().port },
    },
  });
  await vite.listen();
  console.log("Connected to MongoDB Atlas / skillbridge. Demo accounts are disabled.");
  vite.printUrls();
} catch (error) {
  // Driver messages can include credentials from a malformed URI.
  console.error("Atlas launch failed. Check ATLAS.md, credentials, IP access and port 5174.", error.name);
  await vite?.close();
  api?.close();
  await client?.close();
  process.exitCode = 1;
}
