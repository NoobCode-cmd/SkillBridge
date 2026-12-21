# Shared MongoDB Atlas development

Use one Atlas cluster for the team. All three development servers use the same database named **skillbridge**. Only use a dedicated course database with fictional records. Developers with database write access can bypass application role checks.

## Joining the existing SkillBridge team

The team cluster is already configured. Each teammate should receive the source ZIP and **only their own** member-N.env file through a private channel. Do not put that file inside the project. On Windows, if you saved it in Downloads, use PowerShell as follows. Member 3 should replace 2 with 3.

```powershell
Copy-Item -LiteralPath "$HOME\Downloads\member-2.env" -Destination "$HOME\.skillbridge.env" -ErrorAction Stop
```

If you already have a .skillbridge.env, preserve it before copying. Install Node.js 24 with npm. Extract the ZIP, open the folder containing package.json in VS Code and run `npm.cmd ci` once in its terminal. On macOS or Linux save the file as ~/.skillbridge.env and use `npm ci`.

Connect to the team's approved Wi-Fi, then run **Terminal → Run Task → SkillBridge - Shared Atlas**. Open http://127.0.0.1:5174 on your own computer and register your own student or club account. Ask the team admin to verify it. The team already has an admin and 14 starter categories. You can skip the provisioning instructions below.

## Provisioning a different cluster from scratch

1. In [Atlas](https://cloud.mongodb.com/), select the project and cluster. If needed, choose a free cluster. Check that the target database is intended for this project.
2. Under Database Access, create a separate database user for each developer. Give each user the specific privilege **readWrite** on **skillbridge** only. Restrict to the chosen cluster. Use a unique random password for each person. Share credentials privately with the intended person.
3. Under Network Access, add each member's current public IP as a single address. Update entries when addresses change. Avoid opening access to the whole internet.
4. Use Connect → Drivers → Node.js to copy the SRV connection template. Give each member the same cluster hostname. Database users and the accounts used to sign into the website are separate.

## On each member's computer

Install Node.js 24 and run `npm ci` in the project once. On Windows, open PowerShell and run `notepad "$HOME\.skillbridge.env"`. Save the file as **All files** with no .txt extension. On macOS or Linux use ~/.skillbridge.env. This file belongs in your home directory, outside the project and OneDrive.

```dotenv
MONGODB_URI="mongodb+srv://USERNAME:PASSWORD@HOST.mongodb.net/skillbridge?retryWrites=true&w=majority"
```

Replace the example with the actual Atlas URI for your user. Percent-encode special characters in credentials. Never post the URI in chat, commit it, put it in a VITE_ variable or add it to a screenshot.

For the first launch only, one team member adds ADMIN_EMAIL and ADMIN_PASSWORD on separate lines in that same file using a real team email and a long unique password. Start that person's app first. Once the first admin can sign in, remove the two bootstrap lines and restart. The admin account remains in MongoDB.

Run **Terminal → Run Task → SkillBridge - Shared Atlas** in VS Code or `npm run dev:atlas`. Open http://127.0.0.1:5174 on each member's own computer. The server checks connectivity and sets up indexes before opening the page. If startup fails, check the filename, SRV URI, IP access, database permissions and whether port 5174 is occupied. An existing MONGODB_URI environment variable takes precedence over the file.

## Verify sharing

Have the admin create a skill. Have a second member register a club and a third register a student. Verify both in Accounts. Refresh the other browsers and confirm the new skill appears. Post an opening and apply from the student account. Refresh Requests as the club. Changes appear on reload or refresh.

The local demo on ports 3100 and 5173 has a separate database. No demo data, passwords or sessions are copied. Use the Atlas task for team work.

[MongoDB database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/) · [Driver connections](https://www.mongodb.com/docs/atlas/driver-connection/)
