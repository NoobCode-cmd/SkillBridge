import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import "./themes.css";
import { Campus, Cover } from "./Art";
import {
  Bookmark,
  Compass,
  Inbox,
  Bell,
  ChevronDown,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  BadgeCheck,
  CalendarDays,
  Sparkles,
  Plus,
  X,
  Trash2,
  Pencil,
  LogOut,
  UserRound,
  Check,
  ArrowRight,
  Users,
  Layers3,
  RefreshCw,
  Palette,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
} from "lucide-react";

const id = (x) => x._id;
const initials = (n) =>
  n
    .split(" ")
    .slice(0, 2)
    .map((a) => a[0])
    .join("");
const date = (d) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const values = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
async function api(url, method = "GET", data) {
  const r = await fetch("/api/" + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(data || {}),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Please retry.");
  return result;
}
function Brand() {
  return (
    <strong className="brand">
      <svg width="38" height="38" viewBox="0 0 40 40">
        <rect width="40" height="40" rx="12" fill="#6945ef" />
        <path
          fill="none"
          stroke="white"
          strokeWidth="4.6"
          strokeLinecap="round"
          d="M9 26V17a6 6 0 0 1 12 0v6a5 5 0 0 0 10 0V13M15 26v-6M26 19v-6"
        />
      </svg>
      SkillBridge
    </strong>
  );
}
function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input className="form-control" required {...props} />
    </label>
  );
}
function Modal({ close, title, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="between">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
const themes = [
  ["iris", "Iris", "#6945ef", "#e7e0ff"],
  ["lagoon", "Lagoon", "#007e76", "#c1f3ea"],
  ["midnight", "Midnight", "#191c38", "#b49cff"],
];
function applyTheme(value) {
  const root = document.documentElement;
  root.dataset.theme = themes.some(([id]) => id === value) ? value : "iris";
  root.dataset.bsTheme = root.dataset.theme === "midnight" ? "dark" : "light";
}
try {
  applyTheme(localStorage.getItem("skillbridge-theme"));
} catch {
  applyTheme("iris");
}
function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  function choose(id) {
    applyTheme(id);
    setTheme(id);
    try {
      localStorage.setItem("skillbridge-theme", id);
    } catch {
      // The active theme still works when browser storage is disabled.
    }
  }
  return (
    <>
      <button
        className="appearance"
        type="button"
        title="Change theme"
        aria-label="Change theme"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Palette />
      </button>
      {open && (
        <Modal title="Choose a theme" close={() => setOpen(false)}>
          <div className="theme-list">
            {themes.map(([id, label, a, b]) => (
              <button
                key={id}
                type="button"
                aria-pressed={theme === id}
                onClick={() => choose(id)}
              >
                <span
                  style={{
                    background: `linear-gradient(135deg,${a} 50%,${b} 50%)`,
                  }}
                />
                {label}
                {theme === id && <Check />}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
function Auth({ run, demo, login }) {
  const [signup, set] = useState(false);
  const [visible, reveal] = useState(false);
  return (
    <div className="welcome">
      <main className="auth">
        <div className="hero">
          <div className="between">
            <Brand />
            <ThemePicker />
          </div>
          <h1>
            Find your next
            <br />
            <span>campus project.</span>
          </h1>
          <p>Meet student teams looking for your skills.</p>
          <Campus />
        </div>
        <form
          onSubmit={(e) =>
            run(signup ? "register" : "login", "POST", values(e), "Welcome!")
          }
        >
          <div className="auth-heading" key={String(signup)}>
            <h2>{signup ? "Create account" : "Welcome back"}</h2>
            <p>
              {signup
                ? "Join as a student or represent your club."
                : "Sign in to your SkillBridge account."}
            </p>
          </div>
          {signup && (
            <>
              <label>
                Account type
                <select name="role" className="form-select">
                  <option value="student">Student</option>
                  <option value="club">Club representative</option>
                </select>
              </label>
              <Field
                label="Student or club name"
                name="name"
                minLength={2}
                maxLength={60}
              />
            </>
          )}
          <div className="auth-field">
            <Field
              label="University email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@university.edu"
            />
            <Mail />
          </div>
          <div className="auth-field">
            <Field
              label="Password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={8}
              maxLength={128}
              placeholder={
                signup ? "At least 8 characters" : "Enter your password"
              }
            />
            <LockKeyhole />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => reveal(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <button className="primary">
            {signup ? "Register" : "Sign in"} <ArrowRight />
          </button>
          <p className="auth-switch">
            {signup ? "Already registered? " : "New to SkillBridge? "}
            <button
              type="button"
              onClick={() => {
                set(!signup);
                reveal(false);
              }}
            >
              {signup ? "Sign in" : "Create an account"}
            </button>
          </p>
          {demo && (
            <>
              <hr />
              Try a demo account
              <div className="line">
                {["student", "club", "admin"].map((r) => (
                  <button
                    type="button"
                    className="outline"
                    key={r}
                    onClick={() => login(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}
function Profile({ u, skills, run }) {
  const [list, set] = useState(u.skills);
  function change(i, k, v) {
    set(list.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  }
  return (
    <form
      onSubmit={(e) => {
        const f = values(e);
        run(
          "profile",
          "PUT",
          { ...f, skills: list, available: !!f.available },
          "Profile updated",
        );
      }}
    >
      <Field
        label="Full name"
        name="name"
        defaultValue={u.name}
        minLength={2}
        maxLength={60}
      />
      <small>Name changes require verification again.</small>
      <Field
        label="Portfolio URL (optional)"
        type="url"
        name="portfolio"
        defaultValue={u.portfolio}
        required={false}
        placeholder="https://"
        pattern="https?://.+"
      />
      <label className="line">
        <input type="checkbox" name="available" defaultChecked={u.available} />
        Available for projects
      </label>
      <b>My skills</b>
      {list.map((s, i) => (
        <div key={i} className="line">
          <select
            aria-label="Skill"
            className="form-select"
            value={s.id}
            onChange={(e) => change(i, "id", e.target.value)}
          >
            {skills.map((t) => (
              <option
                key={id(t)}
                value={id(t)}
                disabled={list.some((a) => a.id === id(t) && a !== s)}
              >
                {t.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Proficiency"
            className="form-select"
            value={s.level}
            onChange={(e) => change(i, "level", e.target.value)}
          >
            {["Beginner", "Intermediate", "Advanced"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button
            aria-label="Remove skill"
            type="button"
            onClick={() => set(list.filter((_, j) => i !== j))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <button
        className="outline"
        type="button"
        disabled={list.length >= Math.min(30, skills.length)}
        onClick={() =>
          set([
            ...list,
            {
              id: id(skills.find((t) => !list.some((a) => a.id === id(t)))),
              level: "Beginner",
            },
          ])
        }
      >
        <Plus /> Add skill
      </button>
      <button className="primary">Save profile</button>
    </form>
  );
}
function Editor({ p = {}, skills, run, today }) {
  const [tags, set] = useState(p.tags || []),
    [art, style] = useState(p.art || "code");
  return (
    <form
      onSubmit={(e) =>
        run(
          p._id ? "projects/" + id(p) : "projects",
          p._id ? "PUT" : "POST",
          { ...values(e), art, tags },
          "Opening saved",
        )
      }
    >
      <Field
        name="title"
        label="Project title"
        defaultValue={p.title}
        minLength={2}
        maxLength={60}
      />
      <label>
        Description
        <textarea
          className="form-control"
          name="description"
          required
          minLength={15}
          maxLength={2000}
          defaultValue={p.description}
        />
      </label>
      <Field
        name="deadline"
        label="Application deadline (UTC)"
        type="date"
        min={today}
        defaultValue={p.deadline}
      />
      <b>Required skills (1–5)</b>
      <div className="tags">
        {skills.map((s) => (
          <button
            className={tags.includes(id(s)) ? "chosen" : ""}
            type="button"
            key={id(s)}
            onClick={() =>
              set(
                tags.includes(id(s))
                  ? tags.filter((t) => t !== id(s))
                  : [...tags, id(s)].slice(0, 5),
              )
            }
          >
            {s.name}
          </button>
        ))}
      </div>
      <label>
        Cover
        <select
          className="form-select"
          value={art}
          onChange={(e) => style(e.target.value)}
        >
          {["code", "design", "camera", "film", "sound", "planet"].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      <Cover art={art} />
      <button className="primary" disabled={!tags.length}>
        {p._id ? "Save changes" : "Publish opening"}
      </button>
    </form>
  );
}
function App() {
  const [data, set] = useState(null),
    [page, nav] = useState(0),
    [modal, show] = useState(null),
    [msg, notify] = useState(""),
    [error, warn] = useState(""),
    [q, search] = useState(""),
    [filter, select] = useState(""),
    [order, sort] = useState("Newest"),
    [menu, toggle] = useState(false);
  const busy = useRef(false);
  function go(n) {
    nav(n);
    search("");
    select("");
    toggle(false);
    show(null);
    warn("");
  }
  function open(m) {
    warn("");
    toggle(false);
    show(m);
  }
  async function run(url, method, body, message, stay = false) {
    if (busy.current) return;
    busy.current = true;
    warn("");
    try {
      if (url) await api(url, method, body);
      const d = await api("state");
      set(d);
      if (d.user?._id !== data?.user?._id) {
        go(0);
        sort("Newest");
      } else if (!stay) open(null);
      if (message) notify(message);
    } catch (e) {
      warn(e.message);
    } finally {
      busy.current = false;
    }
  }
  const login = (r) =>
    run("login", "POST", { email: r + "@campus.test", password: "Campus123!" });
  useEffect(() => {
    api("state")
      .then((d) => {
        if (!d.user && d.demo && !sessionStorage.signedOut) login("student");
        else set(d);
      })
      .catch((e) => warn(e.message));
  }, []);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => notify(""), 2600);
      return () => clearTimeout(t);
    }
  }, [msg]);
  const alert = error && (
    <div className="alert alert-danger" role="alert">
      {error}
    </div>
  );
  if (!data)
    return (
      <main>
        {alert || "Loading SkillBridge…"}
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </main>
    );
  const { user: u, projects, requests, people, skills, today, demo } = data;
  if (!u)
    return (
      <>
        {alert}
        <Auth {...{ demo, login, run }} />
      </>
    );
  const student = u.role === "student",
    admin = u.role === "admin",
    club = u.role === "club";
  const tabs = student
    ? ["Discover", "My activity", "Saved"]
    : club
      ? ["My projects", "Requests"]
      : ["Accounts", "Skills"];
  const icons = admin ? [Users, Layers3] : [Compass, Inbox, Bookmark];
  const skill = (t) => skills.find((s) => id(s) === t)?.name;
  const findP = (t) => projects.find((p) => id(p) === t);
  const person = (t) => people.find((s) => id(s) === t);
  const incoming = (r) =>
    r.kind === (club ? "Application" : "Invitation") && r.status === "Pending";
  const count = admin
    ? people.filter((a) => !a.verified).length
    : requests.filter(incoming).length;
  const current = findP(modal?.pid);
  const saved = (p) => u.saved.includes(id(p));
  const request = (p) => requests.find((r) => r.project === id(p));
  const save = (p) =>
    run(
      "saved/" + id(p),
      "PUT",
      { saved: !saved(p) },
      saved(p) ? "Removed from saved" : "Project saved",
      true,
    );
  const matches = (s) => s.toLowerCase().includes(q.trim().toLowerCase());
  const list = projects
    .filter(
      (p) =>
        (club || (page === 2 ? saved(p) : p.deadline >= today)) &&
        matches([p.title, p.club, ...p.tags.map(skill)].join(" ")) &&
        (!filter || p.tags.includes(filter)),
    )
    .sort((a, b) =>
      order === "Best match"
        ? b.score - a.score
        : order === "Deadline"
          ? a.deadline.localeCompare(b.deadline)
          : b.created - a.created,
    );
  const tags = (p) => (
    <div className="tags">
      {p.tags.map((t) => (
        <span key={t}>{skill(t)}</span>
      ))}
    </div>
  );
  const score = (p) => (
    <span className="score">
      <Sparkles />
      {p.score}% match
    </span>
  );
  const clubName = (p) => (
    <span className="club">
      {p.club}
      {(student || u.verified) && <BadgeCheck />}
    </span>
  );
  const details = (p) => open({ title: p.title, pid: id(p), type: "details" });
  function response(r) {
    return (
      <div className="line wrap">
        <span className={"status " + r.status}>{r.status}</span>
        {incoming(r) &&
          ["Accepted", "Declined"].map((s, i) => (
            <button
              key={s}
              className={i ? "outline" : "primary"}
              onClick={() =>
                run("matches/" + id(r), "PATCH", { status: s }, s, true)
              }
            >
              {i ? "Decline" : "Accept"}
            </button>
          ))}
      </div>
    );
  }
  function candidate(s, p, r) {
    return s ? (
      <div className="entry" key={id(s)}>
        <b>{s.name}</b>
        <div>
          {s.skills.map((a) => skill(a.id) + " (" + a.level + ")").join(", ")}
        </div>
        {s.portfolio && (
          <a href={s.portfolio} target="_blank" rel="noreferrer">
            Portfolio ↗
          </a>
        )}{" "}
        {s.email && <a href={"mailto:" + s.email}>{s.email}</a>}
        {r ? (
          <>
            {r.kind}
            {response(r)}
          </>
        ) : (
          <button
            className="primary"
            onClick={() =>
              run(
                "matches",
                "POST",
                { student: id(s), project: id(p) },
                "Invitation sent",
                true,
              )
            }
          >
            Send invitation
          </button>
        )}
      </div>
    ) : (
      <small>Account awaiting verification</small>
    );
  }
  const empty = (
    <div className="empty">
      No results here yet.{" "}
      {student && <button onClick={() => go(0)}>Explore all projects</button>}
    </div>
  );
  const rows = admin
    ? (page ? skills : people).filter(
        (a) =>
          matches([a.name, a.email, a.role].join(" ")) &&
          (!filter || !a.verified),
      )
    : requests
        .filter(
          (r) =>
            matches(
              [
                findP(r.project)?.title,
                r.kind,
                r.status,
                person(r.student)?.name,
              ].join(" "),
            ) &&
            (!filter || incoming(r)),
        )
        .sort((a, b) => Number(incoming(b)) - Number(incoming(a)));
  const edit = (p) =>
    open({
      title: p ? "Edit opening" : "New opening",
      type: "editor",
      pid: p?._id,
    });
  const category = (s) =>
    open({ title: s ? "Edit skill" : "New skill", type: "category", s });
  const listing = !admin && page !== 1;
  return (
    <>
      <header>
        <div className="shell bar">
          <button onClick={() => go(0)}>
            <Brand />
          </button>
          <nav>
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  className={page === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </nav>
          <div className="line account">
            <ThemePicker />
            <button
              title="Pending reviews"
              aria-label="Pending reviews"
              className="bell"
              onClick={() => {
                go(admin ? 0 : 1);
                select("pending");
                run();
              }}
            >
              <Bell />
              {!!count && <i />}
            </button>
            <button
              className="line"
              onClick={() => toggle(!menu)}
              aria-expanded={menu}
            >
              <span className="avatar">{initials(u.name)}</span>
              <strong>{u.name.split(" ")[0]}</strong>
              <ChevronDown size={16} />
            </button>
            {menu && (
              <>
                <div className="shade" onClick={() => toggle(false)} />
                <aside>
                  <b>{u.name}</b>
                  <small>{u.email}</small>
                  {student && (
                    <button
                      onClick={() =>
                        open({ type: "profile", title: "Skill profile" })
                      }
                    >
                      <UserRound /> Edit profile
                    </button>
                  )}
                  {demo && (
                    <>
                      <small>Demo • switch account</small>
                      {["student", "club", "admin"]
                        .filter((r) => r !== u.role)
                        .map((r) => (
                          <button key={r} onClick={() => login(r)}>
                            {r === "club" ? "Club representative" : r}
                          </button>
                        ))}
                    </>
                  )}
                  <button
                    onClick={() => {
                      sessionStorage.signedOut = "yes";
                      run("logout", "POST");
                    }}
                  >
                    <LogOut />
                    Sign out
                  </button>
                </aside>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="shell">
        {!modal && alert}
        {!u.verified && (
          <div className="alert alert-warning">
            Waiting for administrator verification.{" "}
            {student
              ? "You can edit your profile and save projects."
              : "Publishing is available after verification."}
          </div>
        )}
        {student && page === 0 ? (
          <div className="hero">
            <Campus />
            <div>
              <h1>Discover projects</h1>
              <p>Find campus opportunities that match your skills.</p>
              <button
                className="profile"
                onClick={() =>
                  open({ type: "profile", title: "Skill profile" })
                }
              >
                <span className={u.available ? "green" : ""} />
                {u.available ? "Available" : "Unavailable"} <em />{" "}
                {u.skills.length} skills <Pencil size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="between">
            <h1>{tabs[page]}</h1>
            {club && !page ? (
              <button
                className="primary"
                disabled={!u.verified}
                onClick={() => edit()}
              >
                <Plus />
                Post project
              </button>
            ) : admin && page ? (
              <button className="primary" onClick={() => category()}>
                <Plus />
                Add skill
              </button>
            ) : (
              <button
                title="Refresh"
                onClick={() => run(null, null, null, "Up to date")}
              >
                <RefreshCw />
              </button>
            )}
          </div>
        )}
        <div className="tools">
          <div className="search">
            <Search />
            <input
              placeholder={
                listing
                  ? "Search projects, clubs, or skills…"
                  : "Search " + tabs[page].toLowerCase()
              }
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {q && (
              <button aria-label="Clear search" onClick={() => search("")}>
                <X />
              </button>
            )}
          </div>
          {!(admin && page) && (
            <div className="picker">
              <SlidersHorizontal />
              <select
                aria-label="Filter"
                value={filter}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">
                  {listing ? "All skills" : "All statuses"}
                </option>
                {listing ? (
                  skills.map((s) => (
                    <option key={id(s)} value={id(s)}>
                      {s.name}
                    </option>
                  ))
                ) : (
                  <option value="pending">Needs review</option>
                )}
              </select>
              <ChevronDown />
            </div>
          )}
          {listing && (
            <div className="picker">
              <ArrowUpDown />
              <select
                aria-label="Sort"
                value={order}
                onChange={(e) => sort(e.target.value)}
              >
                <option>Newest</option>
                {student && <option>Best match</option>}
                <option>Deadline</option>
              </select>
              <ChevronDown />
            </div>
          )}
        </div>
        {listing ? (
          <>
            <div className="between heading">
              <h2>
                {page === 2
                  ? "Saved projects"
                  : club
                    ? "Project openings"
                    : "Open projects"}{" "}
                <small>{list.length}</small>
              </h2>
              {student && (
                <button
                  className="linkbtn"
                  onClick={() =>
                    open({ type: "info", title: "How matching works" })
                  }
                >
                  <Sparkles /> How matching works
                </button>
              )}
            </div>
            <div className="grid">
              {list.map((p, i) => (
                <article
                  key={id(p)}
                  style={{ "--delay": Math.min(i, 5) * 55 + "ms" }}
                >
                  <button
                    className="full"
                    aria-label={p.title}
                    onClick={() => details(p)}
                  />
                  <Cover art={p.art} />
                  {student && (
                    <button
                      className={"save " + (saved(p) ? "marked" : "")}
                      aria-label={
                        saved(p) ? "Unsave " + p.title : "Save " + p.title
                      }
                      onClick={() => save(p)}
                    >
                      <Bookmark />
                    </button>
                  )}
                  <div className="body">
                    {clubName(p)}
                    <h3>{p.title}</h3>
                    {tags(p)}
                    <footer>
                      <span>
                        <CalendarDays />
                        {p.deadline < today ? "Closed" : date(p.deadline)}
                      </span>
                      {student ? (
                        score(p)
                      ) : (
                        <span>{p.candidates.length} matches</span>
                      )}
                    </footer>
                  </div>
                </article>
              ))}
            </div>
            {!list.length && empty}
          </>
        ) : (
          <>
            {rows.map((a, i) => (
              <div
                className="rowbox"
                key={id(a)}
                style={{ "--delay": Math.min(i, 5) * 40 + "ms" }}
              >
                {admin ? (
                  <>
                    <div>
                      <b>{a.name}</b>
                      {!page && (
                        <p>
                          {a.role} · {a.email}
                        </p>
                      )}
                    </div>
                    {page ? (
                      <div className="line">
                        <button aria-label="Edit" onClick={() => category(a)}>
                          <Pencil />
                        </button>
                        <button
                          aria-label="Delete"
                          onClick={() =>
                            open({
                              type: "delete",
                              url: "skills/" + id(a),
                              title: "Delete " + a.name + "?",
                            })
                          }
                        >
                          <Trash2 />
                        </button>
                      </div>
                    ) : (
                      <button
                        className={a.verified ? "outline" : "primary"}
                        onClick={() =>
                          run(
                            "accounts/" + id(a),
                            "PATCH",
                            { verified: !a.verified },
                            "Verification updated",
                          )
                        }
                      >
                        {a.verified ? "Revoke verification" : "Verify"}
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <small>
                        {a.kind} ·{" "}
                        {student
                          ? findP(a.project)?.club
                          : person(a.student)?.name}
                      </small>
                      <h3>{findP(a.project)?.title || "Club unavailable"}</h3>
                      {findP(a.project) && (
                        <button
                          className="linkbtn"
                          onClick={() =>
                            open({
                              type: "details",
                              pid: a.project,
                              title: findP(a.project).title,
                              r: a,
                            })
                          }
                        >
                          View details <ArrowRight />
                        </button>
                      )}
                    </div>
                    {response(a)}
                  </>
                )}
              </div>
            ))}
            {!rows.length && empty}
          </>
        )}
      </main>
      {modal && (
        <Modal close={() => open(null)} title={modal.title}>
          {modal.type === "profile" && <Profile {...{ u, skills, run }} />}
          {modal.type === "editor" && (
            <Editor {...{ p: current, skills, run, today }} />
          )}
          {modal.type === "category" && (
            <form
              onSubmit={(e) =>
                run(
                  modal.s ? "skills/" + id(modal.s) : "skills",
                  modal.s ? "PUT" : "POST",
                  values(e),
                  "Skill saved",
                )
              }
            >
              <Field
                label="Skill name"
                name="name"
                minLength={2}
                maxLength={60}
                defaultValue={modal.s?.name}
              />
              <button className="primary">Save skill</button>
            </form>
          )}
          {modal.type === "delete" && (
            <>
              <p>
                This permanently removes the record and any linked requests.
              </p>
              <button
                className="danger"
                onClick={() => run(modal.url, "DELETE", {}, "Deleted")}
              >
                Confirm deletion
              </button>
            </>
          )}
          {modal.type === "info" && (
            <p>
              Your match is the percentage of required skills listed on your
              profile. Two of three gives you 67%. Proficiency is shown
              separately to clubs. You need a verified account, availability and
              at least one matching skill to apply.
            </p>
          )}
          {modal.type === "details" &&
            current &&
            (() => {
              const p = current,
                r = request(p);
              return (
                <>
                  <Cover art={p.art} />
                  <div className="between">
                    {clubName(p)}
                    {student && score(p)}
                  </div>
                  <p className="description">{p.description}</p>
                  {tags(p)}
                  <small>Apply by {date(p.deadline)} (UTC)</small>
                  {student ? (
                    r ? (
                      <>
                        <b>{r.kind}</b>
                        {response(r)}
                      </>
                    ) : p.deadline < today ? (
                      "Closed"
                    ) : !u.verified ? (
                      "Verification required"
                    ) : !p.score || !u.available ? (
                      <button
                        className="outline"
                        onClick={() =>
                          open({ type: "profile", title: "Skill profile" })
                        }
                      >
                        Update skills or availability to apply
                      </button>
                    ) : (
                      <button
                        className="primary"
                        onClick={() =>
                          run(
                            "matches",
                            "POST",
                            { project: id(p) },
                            "Application sent",
                          )
                        }
                      >
                        Apply now <ArrowRight />
                      </button>
                    )
                  ) : (
                    <>
                      <div className="line">
                        <button className="outline" onClick={() => edit(p)}>
                          <Pencil />
                          Edit
                        </button>
                        <button
                          className="outline"
                          onClick={() =>
                            open({
                              type: "delete",
                              url: "projects/" + id(p),
                              title: "Delete opening?",
                            })
                          }
                        >
                          <Trash2 />
                          Delete
                        </button>
                      </div>
                      {modal.r ? (
                        candidate(
                          person(modal.r.student),
                          p,
                          requests.find((a) => id(a) === id(modal.r)),
                        )
                      ) : (
                        <>
                          <b>Matching students</b>
                          {p.deadline < today
                            ? "Applications closed"
                            : p.candidates.length
                              ? p.candidates.map((c) => (
                                  <div key={c.id}>
                                    {c.score}% match
                                    {candidate(
                                      person(c.id),
                                      p,
                                      requests.find(
                                        (a) =>
                                          a.project === id(p) &&
                                          a.student === c.id,
                                      ),
                                    )}
                                  </div>
                                ))
                              : "No available matches yet."}
                        </>
                      )}
                    </>
                  )}
                </>
              );
            })()}
          {alert}
          {msg && <small role="status">{msg}</small>}
        </Modal>
      )}
      {!modal && msg && (
        <div className="notice" role="status">
          <Check />
          {msg}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
