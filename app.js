const COLUMNS = [
  { id: "todo", title: "📋 To Do", color: "#38bdf8" },
  { id: "inprogress", title: "⚡ In Progress", color: "#fbbf24" },
  { id: "review", title: "🔍 In Review", color: "#c084fc" },
  { id: "done", title: "✅ Done", color: "#34d399" }
];

const DEFAULT_USERS = [
  { id: "u1", name: "Sai Kalyan", role: "Team Lead", email: "sai@demo.com", pass: "1234", avatar: "🧑‍💻", bg: "linear-gradient(135deg,#0284c7,#4f46e5)" },
  { id: "u2", name: "Ananya Sharma", role: "UI/UX Designer", email: "ananya@demo.com", pass: "1234", avatar: "👩‍🎨", bg: "linear-gradient(135deg,#db2777,#7c3aed)" },
  { id: "u3", name: "Rohan Verma", role: "Backend Dev", email: "rohan@demo.com", pass: "1234", avatar: "⚡", bg: "linear-gradient(135deg,#059669,#0f766e)" },
  { id: "u4", name: "Meera Nair", role: "QA & Testing", email: "meera@demo.com", pass: "1234", avatar: "👩‍🚀", bg: "linear-gradient(135deg,#ea580c,#db2777)" }
];

const DEFAULT_PROJECTS = [
  { id: "p1", name: "CodeAlpha Web Portal", desc: "Full stack internship platform with real-time task boards & team collaboration.", color: "#38bdf8", members: ["u1", "u2", "u3", "u4"] },
  { id: "p2", name: "TechKart Mobile UI", desc: "Responsive shopping experience & checkout optimization sprint.", color: "#a855f7", members: ["u1", "u2", "u4"] }
];

const DEFAULT_TASKS = [
  { id: 1001, projectId: "p1", title: "Design Glassmorphic Dashboard", desc: "Create dark mode layout with responsive Kanban columns and smooth card hover states.", status: "done", priority: "High", assignee: "u2", due: "2026-12-08", comments: [{ user: "Sai Kalyan", text: "Approved! The contrast looks super sharp.", time: "2h ago" }] },
  { id: 1002, projectId: "p1", title: "Build Role-Based Auth Flow", desc: "Implement login, account creation, and active session handling for workspace members.", status: "review", priority: "High", assignee: "u1", due: "2026-12-10", comments: [{ user: "Meera Nair", text: "Testing edge cases now.", time: "1h ago" }] },
  { id: 1003, projectId: "p1", title: "Task Assignment & Notification Engine", desc: "Trigger live alerts whenever tasks are assigned, moved across boards, or commented on.", status: "inprogress", priority: "Medium", assignee: "u3", due: "2026-12-12", comments: [] },
  { id: 1004, projectId: "p1", title: "Write API & README Documentation", desc: "Document setup steps and architecture before pushing to GitHub.", status: "todo", priority: "Low", assignee: "u4", due: "2026-12-14", comments: [] },
  { id: 2001, projectId: "p2", title: "Optimize Cart & Order Summary", desc: "Streamline shipping form validation and order confirmation view.", status: "inprogress", priority: "High", assignee: "u1", due: "2026-12-11", comments: [] },
  { id: 2002, projectId: "p2", title: "Product Filter & Search Bar", desc: "Instant category filtering with zero page reload.", status: "todo", priority: "Medium", assignee: "u2", due: "2026-12-13", comments: [] }
];

const DEFAULT_NOTIFS = [
  { id: 1, text: "Ananya Sharma moved 'Design Glassmorphic Dashboard' to Done", time: "2h ago" },
  { id: 2, text: "Meera Nair commented on 'Build Role-Based Auth Flow'", time: "1h ago" }
];

if (!localStorage.getItem("fb_users")) localStorage.setItem("fb_users", JSON.stringify(DEFAULT_USERS));
if (!localStorage.getItem("fb_projects")) localStorage.setItem("fb_projects", JSON.stringify(DEFAULT_PROJECTS));
if (!localStorage.getItem("fb_tasks")) localStorage.setItem("fb_tasks", JSON.stringify(DEFAULT_TASKS));
if (!localStorage.getItem("fb_notifs")) localStorage.setItem("fb_notifs", JSON.stringify(DEFAULT_NOTIFS));

const getUsers = () => JSON.parse(localStorage.getItem("fb_users") || "[]");
const saveUsers = (u) => localStorage.setItem("fb_users", JSON.stringify(u));
const getProjects = () => JSON.parse(localStorage.getItem("fb_projects") || "[]");
const saveProjects = (p) => localStorage.setItem("fb_projects", JSON.stringify(p));
const getTasks = () => JSON.parse(localStorage.getItem("fb_tasks") || "[]");
const saveTasks = (t) => localStorage.setItem("fb_tasks", JSON.stringify(t));
const getNotifs = () => JSON.parse(localStorage.getItem("fb_notifs") || "[]");
const saveNotifs = (n) => localStorage.setItem("fb_notifs", JSON.stringify(n));
const getCurrentId = () => localStorage.getItem("fb_current");
const getCurrentUser = () => getUsers().find(u => u.id === getCurrentId()) || null;

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showToast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(window._t);
  window._t = setTimeout(() => t.style.display = "none", 2200);
}

function pushNotif(text) {
  const list = getNotifs();
  list.unshift({ id: Date.now(), text, time: "Just now" });
  saveNotifs(list.slice(0, 15));
}

function requireAuth() {
  const me = getCurrentUser();
  if (!me) { location.href = "auth.html"; return null; }
  return me;
}

function logout() {
  localStorage.removeItem("fb_current");
  location.href = "auth.html";
}

function toggleNotifPop() {
  const pop = document.getElementById("notif-pop");
  if (!pop) return;
  pop.style.display = pop.style.display === "block" ? "none" : "block";
}

function clearNotifs() {
  saveNotifs([]);
  renderBoard();
}

function renderNav(withTools = false) {
  const el = document.getElementById("navbar");
  if (!el) return;
  const me = getCurrentUser();
  const notifs = getNotifs();
  el.innerHTML = `
    <a href="index.html" class="logo">❖ FlowBoard</a>
    <div class="nav-right">
      ${withTools ? `<input type="text" id="task-search" class="nav-search" placeholder="Search tasks..." oninput="renderBoard()">` : ""}
      ${withTools ? `
        <button class="notif-btn" onclick="toggleNotifPop()" title="Notifications">
          🔔 ${notifs.length ? `<span class="notif-badge">${notifs.length}</span>` : ""}
        </button>
        <div class="notif-pop" id="notif-pop">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:13.5px;">Live Updates</strong>
            ${notifs.length ? `<button class="mini-btn" onclick="clearNotifs()">Clear</button>` : ""}
          </div>
          ${notifs.length ? notifs.map(n => `<div class="notif-item">${esc(n.text)}<div class="notif-time">${esc(n.time)}</div></div>`).join("") : `<div style="color:#94a3b8;font-size:12.5px;text-align:center;padding:16px 0;">No new notifications</div>`}
        </div>` : ""}
      ${me
        ? `<span style="font-size:13px;color:#cbd5e1;">${me.avatar} <strong>${esc(me.name.split(" ")[0])}</strong></span>
           <button class="btn btn-outline" onclick="logout()">Logout</button>`
        : `<a href="auth.html" class="btn btn-primary">Sign In</a>`}
    </div>`;
}