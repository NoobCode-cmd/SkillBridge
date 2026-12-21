import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { MongoClient } from "mongodb";
import { z } from "zod";
import { randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { seed } from "./seed.js";

const derive = promisify(scrypt);
export const today = () => new Date().toISOString().slice(0, 10);
const check = (ok, message, status = 400) => {
  if (!ok) throw Object.assign(new Error(message), { status });
};
const name = z.string().trim().min(2).max(60);
const credentials = z.object({
  email: z.string().trim().email().max(200).toLowerCase(),
  password: z.string().min(8).max(128),
});
const registration = credentials.extend({
  role: z.enum(["student", "club"]),
  name,
});
const profile = z.object({
  name,
  available: z.boolean(),
  portfolio: z.union([
    z.literal(""),
    z
      .string()
      .url()
      .max(500)
      .regex(/^https?:\/\//i),
  ]),
  skills: z
    .array(
      z.object({
        id: z.string(),
        level: z.enum(["Beginner", "Intermediate", "Advanced"]),
      }),
    )
    .max(30),
});
const project = z.object({
  title: name,
  description: z.string().trim().min(15).max(2000),
  deadline: z
    .string()
    .date()
    .refine((d) => d >= today(), "Use today or a future date"),
  tags: z.array(z.string()).min(1).max(5),
  art: z.enum(["code", "design", "camera", "film", "sound", "planet"]),
});
export function score(p, u) {
  return Math.round(
    (100 * p.tags.filter((t) => u.skills.some((s) => s.id === t)).length) /
      p.tags.length,
  );
}
const publicFields = { hash: 0, salt: 0 };
export async function createApp(db, demo = false) {
  const cookieName = demo ? "campus" : "skillbridge_session";
  const app = express(),
    users = db.collection("accounts"),
    skills = db.collection("skills"),
    projects = db.collection("projects"),
    matches = db.collection("matches"),
    sessions = db.collection("sessions");
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    skills.createIndex(
      { name: 1 },
      { unique: true, collation: { locale: "en", strength: 2 } },
    ),
    matches.createIndex({ project: 1, student: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
  ]);
  async function account(data, verified = false) {
    const { password, ...fields } = data,
      salt = randomUUID(),
      hash = (await derive(password, salt, 64)).toString("hex");
    const user = {
      _id: randomUUID(),
      skills: [],
      ...fields,
      salt,
      hash,
      verified,
      saved: [],
      available: true,
      portfolio: "",
    };
    await users.insertOne(user);
    return user;
  }
  if (demo && !(await users.countDocuments()))
    await seed({ account, skills, projects, matches });
  if (
    !demo &&
    process.env.ADMIN_EMAIL &&
    !(await users.findOne({ role: "admin" }))
  )
    await account(
      {
        ...credentials.parse({
          email: process.env.ADMIN_EMAIL,
          password: process.env.ADMIN_PASSWORD,
        }),
        name: "Campus Admin",
        role: "admin",
      },
      true,
    );
  if (
    !demo &&
    process.env.NODE_ENV === "production" &&
    (process.env.RENDER === "true" || process.env.TRUST_PROXY === "1")
  ) {
    app.set("trust proxy", 1);
  }
  app.use(helmet(), express.json({ limit: "32kb" }));
  app.get("/healthz", async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      await db.command({ ping: 1 }, { timeoutMS: 3500 });
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  });
  app.use("/api", async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET")
      check(req.is("application/json"), "JSON required", 415);
    req.sid = req.headers.cookie
      ?.split(/; */)
      .find((pair) => pair.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    const session =
      req.sid &&
      (await sessions.findOne({ _id: req.sid, expires: { $gt: new Date() } }));
    if (session)
      req.user = await users.findOne(
        { _id: session.uid },
        { projection: publicFields },
      );
    next();
  });
  const done = (res) => res.json({ ok: true });
  async function login(req, res, user) {
    if (req.sid) await sessions.deleteOne({ _id: req.sid });
    const sid = randomUUID(),
      maxAge = 86400000;
    await sessions.insertOne({
      _id: sid,
      uid: user._id,
      expires: new Date(Date.now() + maxAge),
    });
    res.cookie(cookieName, sid, {
      httpOnly: true,
      sameSite: "lax",
      secure: !demo && process.env.NODE_ENV === "production",
      maxAge,
    });
    done(res);
  }
  app.use(
    ["/api/login", "/api/register"],
    rateLimit({
      windowMs: 600000,
      limit: 40,
      message: { error: "Try again in ten minutes." },
    }),
  );
  app.post("/api/register", async (req, res) =>
    login(req, res, await account(registration.parse(req.body))),
  );
  app.post("/api/login", async (req, res) => {
    const { email, password } = credentials.parse(req.body);
    const u = await users.findOne({ email });
    check(
      u &&
        timingSafeEqual(
          Buffer.from(u.hash, "hex"),
          await derive(password, u.salt, 64),
        ),
      "Incorrect email or password",
      401,
    );
    await login(req, res, u);
  });
  app.post("/api/logout", async (req, res) => {
    if (req.sid) await sessions.deleteOne({ _id: req.sid });
    res.clearCookie(cookieName);
    done(res);
  });
  app.get("/api/state", async ({ user: u }, res) => {
    if (!u) return res.json({ demo });
    const admin = u.role === "admin",
      club = u.role === "club";
    const clubs = await users
      .find({ role: "club", verified: true }, { projection: { name: 1 } })
      .toArray();
    const list = await projects
      .find(
        club
          ? { owner: u._id }
          : admin
            ? {}
            : { owner: { $in: clubs.map((c) => c._id) } },
      )
      .sort({ created: -1 })
      .toArray();
    const requests = await matches
      .find(
        admin
          ? {}
          : club
            ? { project: { $in: list.map((p) => p._id) } }
            : { student: u._id },
      )
      .toArray();
    const people = admin
      ? await users
          .find({ role: { $ne: "admin" } }, { projection: publicFields })
          .toArray()
      : club && u.verified
        ? await users
            .find(
              {
                role: "student",
                verified: true,
                $or: [
                  { _id: { $in: requests.map((r) => r.student) } },
                  {
                    available: true,
                    "skills.id": {
                      $in: list
                        .filter((p) => p.deadline >= today())
                        .flatMap((p) => p.tags),
                    },
                  },
                ],
              },
              {
                projection: {
                  name: 1,
                  portfolio: 1,
                  skills: 1,
                  available: 1,
                  email: 1,
                },
              },
            )
            .toArray()
        : [];
    if (club)
      for (const s of people)
        if (
          !requests.some((r) => r.student === s._id && r.status === "Accepted")
        )
          delete s.email;
    res.json({
      demo,
      user: u,
      today: today(),
      skills: await skills.find().sort({ name: 1 }).toArray(),
      people,
      requests,
      projects: list.map((p) => ({
        ...p,
        club: clubs.find((c) => c._id === p.owner)?.name || u.name,
        score: score(p, u),
        candidates: club
          ? people
              .filter((s) => s.available && score(p, s))
              .map((s) => ({ id: s._id, score: score(p, s) }))
              .sort((a, b) => b.score - a.score)
          : [],
      })),
    });
  });
  const allow =
    (role, verified = true) =>
    (req, res, next) => {
      check(req.user?.role === role, "Access denied", 403);
      check(
        !verified || req.user.verified,
        "Account awaiting verification",
        403,
      );
      next();
    };
  async function validate(ids) {
    check(
      new Set(ids).size === ids.length &&
        (await skills.countDocuments({ _id: { $in: ids } })) === ids.length,
      "Select distinct, current skills",
    );
  }
  app.put(
    "/api/profile",
    allow("student", false),
    async ({ body, user }, res) => {
      const data = profile.parse(body);
      await validate(data.skills.map((s) => s.id));
      if (data.name !== user.name) data.verified = false;
      await users.updateOne({ _id: user._id }, { $set: data });
      done(res);
    },
  );
  app.patch(
    "/api/accounts/:id",
    allow("admin"),
    async ({ params, body }, res) => {
      const result = await users.updateOne(
        { _id: params.id, role: { $ne: "admin" } },
        { $set: { verified: z.boolean().parse(body.verified) } },
      );
      check(result.matchedCount, "Account missing", 404);
      done(res);
    },
  );
  app.post("/api/skills", allow("admin"), async ({ body }, res) => {
    await skills.insertOne({ _id: randomUUID(), name: name.parse(body.name) });
    done(res);
  });
  app.put("/api/skills/:id", allow("admin"), async ({ params, body }, res) => {
    check(
      (
        await skills.updateOne(
          { _id: params.id },
          { $set: { name: name.parse(body.name) } },
        )
      ).matchedCount,
      "Skill missing",
      404,
    );
    done(res);
  });
  app.delete(
    "/api/skills/:id",
    allow("admin"),
    async ({ params: { id } }, res) => {
      check(
        !(await users.findOne({ "skills.id": id })) &&
          !(await projects.findOne({ tags: id })),
        "Skill is still in use",
        409,
      );
      check(
        (await skills.deleteOne({ _id: id })).deletedCount,
        "Skill missing",
        404,
      );
      done(res);
    },
  );
  app.post("/api/projects", allow("club"), async ({ body, user }, res) => {
    const p = project.parse(body);
    await validate(p.tags);
    await projects.insertOne({
      ...p,
      _id: randomUUID(),
      owner: user._id,
      created: Date.now(),
    });
    done(res);
  });
  app.put(
    "/api/projects/:id",
    allow("club"),
    async ({ params, body, user }, res) => {
      const p = project.parse(body);
      await validate(p.tags);
      check(
        (
          await projects.updateOne(
            { _id: params.id, owner: user._id },
            { $set: p },
          )
        ).matchedCount,
        "Project missing",
        404,
      );
      done(res);
    },
  );
  app.delete(
    "/api/projects/:id",
    allow("club"),
    async ({ params: { id }, user }, res) => {
      check(
        (await projects.deleteOne({ _id: id, owner: user._id })).deletedCount,
        "Project missing",
        404,
      );
      await matches.deleteMany({ project: id });
      await users.updateMany({ saved: id }, { $pull: { saved: id } });
      done(res);
    },
  );
  app.put(
    "/api/saved/:id",
    allow("student", false),
    async ({ params: { id }, user, body }, res) => {
      check(await projects.findOne({ _id: id }), "Project missing", 404);
      await users.updateOne(
        { _id: user._id },
        {
          [z.boolean().parse(body.saved) ? "$addToSet" : "$pull"]: {
            saved: id,
          },
        },
      );
      done(res);
    },
  );
  app.post("/api/matches", async ({ user, body }, res) => {
    check(
      user?.verified && user.role !== "admin",
      "Verification required",
      403,
    );
    const invite = user.role === "club",
      p = await projects.findOne({ _id: z.string().parse(body.project) });
    check(
      p && p.deadline >= today() && (!invite || p.owner === user._id),
      "Opening unavailable",
      403,
    );
    check(
      await users.findOne({ _id: p.owner, verified: true }),
      "Club unavailable",
    );
    const s = invite
      ? await users.findOne({
          _id: z.string().parse(body.student),
          role: "student",
          verified: true,
        })
      : user;
    check(
      s?.available && score(p, s) > 0,
      "Student must be available with at least one matching skill",
    );
    await matches.insertOne({
      _id: randomUUID(),
      project: p._id,
      student: s._id,
      kind: invite ? "Invitation" : "Application",
      status: "Pending",
    });
    done(res);
  });
  app.patch("/api/matches/:id", async ({ user, params, body }, res) => {
    const m = await matches.findOne({ _id: params.id });
    check(
      user?.verified &&
        m &&
        (m.kind === "Invitation"
          ? m.student === user._id
          : await projects.findOne({ _id: m.project, owner: user._id })),
      "Only the recipient can respond",
      403,
    );
    check(
      (
        await matches.updateOne(
          { _id: m._id, status: "Pending" },
          {
            $set: {
              status: z.enum(["Accepted", "Declined"]).parse(body.status),
            },
          },
        )
      ).matchedCount,
      "Already answered",
      409,
    );
    done(res);
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown endpoint" }),
  );
  app.use(express.static("dist"));
  app.use((e, req, res, next) => {
    if (e instanceof z.ZodError)
      return res.status(400).json({
        error: e.issues[0].path.join(" ") + " · " + e.issues[0].message,
      });
    if (e.code === 11000)
      return res.status(409).json({ error: "This record already exists." });
    if (!e.status) console.error(e);
    res
      .status(e.status || 500)
      .json({ error: e.status ? e.message : "Server error. Please retry." });
  });
  return app;
}
export async function start(uri, demo = false) {
  const client = await new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  }).connect();
  const app = await createApp(client.db(), demo);
  const port = Number(process.env.PORT || 3000);
  app.listen(
    port,
    demo ? "127.0.0.1" : process.env.BIND_HOST || "0.0.0.0",
    () => console.log("SkillBridge listening on port " + port),
  );
}
