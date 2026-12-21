import test from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { MongoClient } from "mongodb";
import { createApp, today } from "../server/app.js";
test("Three app servers sharing one isolated MongoDB database", async (t) => {
  const db = await MongoMemoryServer.create();
  t.after(() => db.stop());
  const urls = [];
  for (let i = 0; i < 3; i++) {
    const client = await new MongoClient(db.getUri("skillbridge")).connect();
    t.after(() => client.close());
    const app = await createApp(client.db(), true);
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => server.close());
    urls.push("http://127.0.0.1:" + server.address().port + "/api/");
  }
  function session(url) {
    let cookie = "";
    return async (
      path = "state",
      method = "GET",
      body = {},
      expected = 200,
    ) => {
      const r = await fetch(url + path, {
        method,
        headers: { cookie, "Content-Type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify(body),
      });
      if (r.headers.has("set-cookie"))
        cookie = r.headers.get("set-cookie").split(";")[0];
      const data = await r.json();
      assert.equal(r.status, expected, path + ": " + data.error);
      return data;
    };
  }
  const [s, c, a] = urls.map(session);
  await t.test(
    "Hosting health check confirms database connectivity",
    async () => {
      const response = await fetch(new URL("/healthz", urls[0]));
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
    },
  );
  const other = session(urls[1]),
    newbie = session(urls[0]);
  const login = (fn, name) =>
    fn("login", "POST", {
      email: name + "@campus.test",
      password: "Campus123!",
    });
  await Promise.all([
    login(s, "student"),
    login(c, "club"),
    login(a, "admin"),
    login(other, "club1"),
  ]);
  const u = (await s()).user;
  await t.test("Verification, registration and permissions", async () => {
    await newbie("register", "POST", {
      name: "New user",
      role: "student",
      email: "new@test.com",
      password: "Example55",
    });
    await newbie("matches", "POST", { project: "0" }, 403);
    await s("skills", "POST", { name: "JS" }, 403);
    await a("accounts/" + (await newbie()).user._id, "PATCH", {
      verified: true,
    });
    assert.equal((await newbie()).user.verified, true);
    assert.ok(!u.hash && !u.salt);
    await newbie("logout", "POST");
    assert.ok(!(await newbie()).user);
  });
  await t.test("Skill CRUD and referential checks", async () => {
    await a("skills", "POST", { name: "Printing" });
    const key = (await a()).skills.find((x) => x.name === "Printing")._id;
    await a("skills/" + key, "PUT", { name: "3D printing" });
    assert.ok((await s()).skills.some((x) => x.name === "3D printing"));
    await a("skills/" + key, "DELETE");
    await a("skills/0", "DELETE", {}, 409);
  });
  await t.test("Profile validation and score", async () => {
    assert.equal((await s()).projects.find((p) => p._id === "1").score, 67);
    await s("profile", "PUT", { ...u, portfolio: "javascript:x" }, 400);
    await s("profile", "PUT", { ...u, available: false });
    await s("matches", "POST", { project: "0" }, 400);
    await s("profile", "PUT", { ...u, portfolio: "https://example.org" });
  });
  await t.test("Project CRUD, ownership, bookmarks and decisions", async () => {
    const p = {
      title: "Website",
      description: "Build our new site.",
      tags: ["0"],
      deadline: today(),
      art: "code",
    };
    await c("projects", "POST", { ...p, deadline: "2000-01-01" }, 400);
    await c("projects", "POST", p);
    const key = (await c()).projects.find((x) => x.title === "Website")._id;
    await other("projects/" + key, "PUT", p, 404);
    await c("projects/" + key, "PUT", { ...p, title: "New site" });
    assert.equal(
      (await s()).projects.find((x) => x._id === key).title,
      "New site",
    );
    await s("saved/" + key, "PUT", { saved: true });
    await s("matches", "POST", { project: key });
    await s("matches", "POST", { project: key }, 409);
    const m = (await c()).requests.find((x) => x.project === key)._id;
    await s("matches/" + m, "PATCH", { status: "Accepted" }, 403);
    await c("matches/" + m, "PATCH", { status: "Accepted" });
    assert.equal(
      (await s()).requests.find((x) => x._id === m).status,
      "Accepted",
    );
    await c("matches/" + m, "PATCH", { status: "Declined" }, 409);
    await c("projects/" + key, "DELETE");
    assert.ok(!(await s()).user.saved.includes(key));
    assert.ok(!(await s()).requests.some((x) => x._id === m));
  });
  await t.test("Club invitation and student decline", async () => {
    await c("matches", "POST", { project: "0", student: u._id });
    const m = (await s()).requests.find((x) => x.project === "0")._id;
    await s("matches/" + m, "PATCH", { status: "Declined" });
    assert.equal(
      (await c()).requests.find((x) => x._id === m).status,
      "Declined",
    );
  });
});
