import { start } from "./app.js";
if (process.env.NODE_ENV === "production" && !process.env.MONGODB_URI) {
  throw new Error("Set MONGODB_URI in the hosting service's environment.");
}
try {
  await start(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillbridge",
  );
} catch (error) {
  // Connection errors can include credentials. Keep hosting logs safe.
  console.error(
    "Database startup failed. Check MONGODB_URI and network access.",
    error.name,
  );
  process.exit(1);
}
