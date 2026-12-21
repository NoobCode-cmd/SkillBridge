# Three-person project plan

The goal is to reduce the time clubs spend finding qualified contributors and give students a single place to discover relevant projects. The scope ends at recruitment decisions. Event scheduling, chat and payments are outside this prototype.

Use this as a reference. Follow the lecturer's rules for AI use. Each member should design, implement, test and explain their own substantive logic. Record actual work and give credit for tools and dependencies. Do not present generated work as individual contributions.

## Proposed backlog

Replace member numbers with real names, set calendar dates from the course deadline and track the issues in GitHub Projects. These are proposed tasks, not a record of completed work.

| Owner | By | Work | Acceptance check |
|---|---|---|---|
| All | Week 1 | Confirm topic approval, interview clubs and agree on requirements, wireframes and data model | Lecturer approval and problem evidence recorded |
| Member 1 | Week 2 | Student profile, discovery, bookmarks and validation | Edit skill levels, reload, search and filter on a phone |
| Member 2 | Week 2 | Club opening CRUD and matching logic | Demonstrate partial overlap, no overlap, expiry and owner restrictions |
| Member 3 | Week 2 | Authentication, verification and catalogue | Prevent self-verification and deletion of referenced skills |
| Members 1 and 2 | Week 3 | Applications, invitations and status history | Demonstrate both directions and duplicate prevention |
| Member 3 with reviewers | Week 3 | Integration tests and hosting | Test fresh database, restart and HTTPS sign-in |
| All | Week 4 | Report, deployment checks and rehearsal | Each person explains and demonstrates their changes |

## Collaboration

1. Each member needs Git, Node.js 24 and their own GitHub account. Accept the invitation to the private repository. In VS Code, use **Git: Clone** from the Command Palette and paste the repository URL from GitHub. Open the cloned folder. Keep credentials, local databases and installed packages private.
2. Run `npm ci` in the clone. Follow [the Atlas guide](ATLAS.md) for your personal connection file. Before starting each task, run `git switch main` and `git pull --ff-only`. Keep your changes on a new branch. Avoid editing a shared copy of the same folder through OneDrive.
3. Create issues with requirements and acceptance checks. Move cards through To do, In progress, Review and Done. Use a separate branch per issue, for example `git switch -c feature/profile-validation`. Make small meaningful commits using your own identity. Push and open pull requests linked to issues. Have another member review and run tests before merging.
4. Meet weekly. Record dates, decisions, blockers, issue links, pull requests, test results and next actions. Keep screenshots and a contribution table linked to real commits.

## Risks and mitigations

- Schedule conflicts — agree on a weekly check-in and a backup reviewer.
- Incorrect matches — test known skill overlaps and display the scoring rule.
- Privacy or misuse — use fictional records, restrict roles and verify accounts manually.
- Hosting outage — rehearse the local demo and save a backup of report evidence.
- Merge conflicts — divide React views into separate components as members implement their features and review small changes regularly.

## Presentation and report

1. Explain the recruiting problem using evidence gathered from a club.
2. Show the React → Express → MongoDB request path and relationships.
3. As admin, create and rename a test skill. Verify a newly registered student and club.
4. As student, add skills. As club, create an opening. Compare the calculated score with the required tags.
5. Apply as student, accept as club and confirm the updated status. Invite the student to another opening and decline as student.
6. Edit and delete the test opening. Remove the test skill from the profile and delete the unused category. Reload to demonstrate persistence.
7. Show test results, the deployed URL, issue board, reviews and each student's contribution. Discuss limitations.

The report should include the actual project title, members, problem evidence, scope, requirements, process, architecture, database diagram, screenshots, test cases with expected and observed outcomes, limitations, credits, GitHub and deployment links and contribution evidence. Confirm deployment expectations with your lecturer because the brief labels it optional but also lists a URL as a deliverable.
