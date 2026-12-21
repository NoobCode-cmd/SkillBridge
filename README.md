# SkillBridge

[**Open SkillBridge live**](https://skillbridge-production-0d12cc0f.up.railway.app/)

A campus project recruitment app for CSC 1051. Students publish skills and find openings. Clubs review matches and invite people. Administrators verify accounts and maintain a shared vocabulary of skills.

The live site runs on Railway with its own private MongoDB database. Create a student or club account to get started. An administrator must verify your account before you can apply or publish openings.

For local development with MongoDB Atlas, follow the [Atlas setup guide](ATLAS.md). The **SkillBridge - Shared Atlas** task runs on port 5174 and uses a separate database.

## Run a private demo

For live editing, install Node.js 24, run `npm ci` once and use `npm run dev:local` or the VS Code task **SkillBridge - React + Node + MongoDB**. Open http://127.0.0.1:5173. React reloads on edits. The task starts the local demo API on port 3100 and a persistent MongoDB process, or reuses an existing demo on 3100. Stop any demo running on a different port first to avoid a locked database. This mode uses fictional accounts and ignores Atlas credentials. For your own database use the normal server instructions below.

Open this folder in VS Code. Install Node.js 24 with npm. In the terminal run

```sh
npm ci
npm run demo
```

Open http://127.0.0.1:3000 and use the initials at top right to switch roles. Windows users can also run the **SkillBridge demo** task in VS Code. If PowerShell blocks scripts, use the terminal commands above with npm.cmd. Stop the server with Ctrl+C before restarting.

The demo starts a real MongoDB process on loopback. Its initial binary download may be large. Data persists under `.local/campus`. Only run one demo against that directory at a time. The demo seeds relative deadlines once, so old openings eventually close. Change the demo data directory in server/demo.js to start a separate dataset. Never expose demo mode publicly.

| Demo role | Email |
|---|---|
| Student | student@campus.test |
| Computing Society | club@campus.test |
| Administrator | admin@campus.test |

All demo passwords are `Campus123!`. The demo signs into the student account on first visit. Sign out to register a new account or use the role buttons. Ordinary mode has no automatic sign-in or demo accounts.

## Normal server

1. Provide a local MongoDB server or a MongoDB Atlas connection with its own database name. Copy .env.example to .env. Set MONGODB_URI and a private ADMIN_EMAIL and ADMIN_PASSWORD for first startup. Use a long unique password. Remove the bootstrap variables once the admin exists. Keep .env out of Git.
2. Run `npm ci`, `npm run build`, then `npm start`. Visit http://127.0.0.1:3000. For live React edits use `npm run api` and `npm run dev` in separate terminals. The development proxy expects API port 3000.
3. Sign in as admin and create categories first. Register a club and a student separately. Check their identities against campus records before verifying them in Accounts. A change to a student's name triggers a new review.
4. Run `npm test` for isolated integration tests. No real campus data is needed.

## Workflows and design

- **Student** — Open the availability badge to add, update or remove skills, set a level per skill, add a public portfolio and control availability. Use Discover to search by title, club or tag. Filter by skill or sort by deadline or match. Bookmarks appear under Saved. Open a card to apply. Review invitations under My activity.
- **Club** — Post a title, description, deadline, cover and one to five skills. Open your project to edit or delete it and see candidates. Invite a student or use Requests to review incoming applications. The refresh button reloads decisions.
- **Administrator** — Verify or revoke accounts and create, rename or delete unused skills. Renaming preserves references.

Each shared skill contributes equally. Score = round(100 × shared skills / required skills). Students need verification, availability and at least one matching skill to apply or be invited. Proficiency is visible for human assessment. Deadlines include the full UTC day. Existing requests can be answered after applications close. Each student/project pair allows one request. Only its recipient can change Pending to Accepted or Declined. Accepted students' contact emails become visible to the club. Deleting an opening removes associated requests and bookmarks.

## Implementation map

| File | Purpose |
|---|---|
| src/main.jsx | React views, forms, filters and API calls |
| src/Art.jsx and src/style.css | Original SVG artwork and responsive styling alongside Bootstrap |
| server/app.js | Express API, Zod validation, authorization, match scoring, MongoDB access |
| server/index.js | Normal server startup |
| server/demo.js and server/seed.js | Local-only database and fictional sample records |
| tests/api.test.js | Integration tests against temporary MongoDB |

MongoDB collections use string _id keys. accounts stores unique email, salted scrypt password hash, role, availability, saved project IDs and embedded proficiency records referencing skills. projects references its club by owner and skills by tags. matches references project and student with a unique compound index. sessions references accounts and expires after 24 hours. The server checks expiry on every request. Sessions use HTTP-only cookies.

| Endpoint under /api | Purpose |
|---|---|
| POST register, login, logout | Account creation and sessions |
| GET state | Role-specific dashboard data |
| PUT profile, PUT saved/:id | Profile and bookmarks |
| PATCH accounts/:id | Verification |
| POST skills, PUT or DELETE skills/:id | Skill catalogue |
| POST projects, PUT or DELETE projects/:id | Club-owned openings |
| POST matches, PATCH matches/:id | Application, invitation or decision |

## Deployment and limitations

Railway automatically builds and deploys pushes to `main` in `NoobCode-cmd/SkillBridge`. Run `npm test` and `npm run build` before merging. After deployment, open the [production health check](https://skillbridge-production-0d12cc0f.up.railway.app/healthz) to verify database connectivity. A healthy response returns `{"ok":true}`. Forks need their own hosting configuration.

Use a Node web service with HTTPS and a separate managed MongoDB database. Configure the server's environment variables in the host. Build with `npm ci --include=dev && npm run build`, start with `npm start`, and set NODE_ENV=production at runtime for secure cookies. Restrict database access to the host and use a dedicated database user. Test registration, verification, persistence after restart and all roles on the deployed URL. Record the real URL and test evidence in your report.

This is a course-scale reference implementation. Verification is manual. There is no university SSO, password recovery or email delivery. Dashboard data reloads on actions or refresh. Before a real campus rollout, review privacy and retention rules, add pagination and transactional multi-collection writes, and arrange backups. Use fictional data for demonstrations.

See [the team plan](TEAM.md) for suggested ownership, GitHub workflow and presentation steps.
