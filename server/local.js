import { createServer } from "vite";

// Reuse the local demo when it's already serving this workspace's database.
process.env.PORT = "3100";
const api = "http://127.0.0.1:3100";
const response = await fetch(api + "/api/state", {
  signal: AbortSignal.timeout(3000),
  redirect: "error",
}).catch((error) => {
  if (error.cause?.code !== "ECONNREFUSED") throw error;
});
if (!response) {
  await import("./demo.js");
} else if (!response.ok || !(await response.json()).demo) {
  throw new Error("Port 3100 is in use by another application.");
}

const vite = await createServer({
  configFile: false,
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: { "/api": api },
  },
});
await vite.listen();
console.log("React development server → " + api + " → local MongoDB");
vite.printUrls();
