// StudySpace: all data is saved in this browser using Local Storage.
const STORAGE_KEY = "studyspace-data-v1";
const $ = (selector) => document.querySelector(selector);

const todayISO = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};
const dateLabel = (value) => value ? new Date(value + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const sampleData = {
  tasks: [
    { id: makeId(), title: "Revise C programming loops", subject: "Programming in C", date: todayISO(), time: "10:00", priority: "High", completed: false },
    { id: makeId(), title: "Read digital electronics notes", subject: "Digital Electronics", date: todayISO(), time: "12:30", priority: "Medium", completed: false },
    { id: makeId(), title: "Practice mathematics problems", subject: "Engineering Mathematics", date: todayISO(), time: "16:00", priority: "Low", completed: true }
  ],
  classes: [
    { id: makeId(), day: "Monday", subject: "Programming in C", time: "09:00 - 10:00", room: "Lab 02" },
    { id: makeId(), day: "Tuesday", subject: "Engineering Mathematics", time: "10:00 - 11:00", room: "Room 104" },
    { id: makeId(), day: "Wednesday", subject: "Digital Electronics", time: "11:00 - 12:00", room: "Room 206" }
  ],
  exams: [
    { id: makeId(), subject: "Engineering Mathematics", date: futureDate(8), note: "Unit test" },
    { id: makeId(), subject: "Digital Electronics", date: futureDate(15), note: "Internal assessment" }
  ],
  assignments: [
    { id: makeId(), title: "C programming worksheet", subject: "Programming in C", due: futureDate(3), completed: false },
    { id: makeId(), title: "Logic gates practical file", subject: "Digital Electronics", due: futureDate(6), completed: true }
  ]
};
function futureDate(days) { const d = new Date(); d.setDate(d.getDate() + days); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,10); }

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...sampleData, ...JSON.parse(saved) } : structuredCloneSafe(sampleData);
  } catch (error) {
    console.warn("Could not load saved data:", error);
    return structuredCloneSafe(sampleData);
  }
}
function structuredCloneSafe(value) { return JSON.parse(JSON.stringify(value)); }
let data = loadData();
let currentFilter = "all";
let editing = null;
let toastTimer;

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  renderAll();
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
}
function renderAll() {
  renderTasks(); renderStats(); renderTimetable(); renderExams(); renderAssignments();
}
function renderTasks() {
  const list = $("#taskList");
  const todaysTasks = data.tasks.filter(task => task.date === todayISO());
  const filtered = data.tasks.filter(task => currentFilter === "all" || (currentFilter === "completed" ? task.completed : !task.completed));
  list.innerHTML = filtered.length ? filtered.map(task => `
    <div class="task-row ${task.completed ? "is-complete" : ""}">
      <input class="check-task" type="checkbox" aria-label="Mark ${escapeHTML(task.title)} complete" data-action="toggle-task" data-id="${task.id}" ${task.completed ? "checked" : ""}>
      <div class="task-copy"><strong>${escapeHTML(task.title)}</strong><small>${escapeHTML(task.subject)} · ${task.date === todayISO() ? "Today" : dateLabel(task.date)}${task.time ? " · " + escapeHTML(task.time) : ""}</small></div>
      <span class="priority ${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
      <div class="row-actions"><button class="mini-action" data-action="edit-task" data-id="${task.id}" aria-label="Edit task">✎</button><button class="mini-action" data-action="delete-task" data-id="${task.id}" aria-label="Delete task">×</button></div>
    </div>`).join("") : "";
  $("#taskEmpty").hidden = filtered.length > 0;
  $("#tasksToday").textContent = todaysTasks.length;
  $("#tasksDone").textContent = `${todaysTasks.filter(t => t.completed).length} completed`;
  const done = todaysTasks.filter(t => t.completed).length;
  const percent = todaysTasks.length ? Math.round(done / todaysTasks.length * 100) : 0;
  $("#progressPercent").textContent = percent;
  $("#progressFill").style.width = percent + "%";
  $("#circlePercent").textContent = percent + "%";
  $("#progressCircle").style.background = `conic-gradient(var(--green) ${percent * 3.6}deg, var(--line) 0deg)`;
  $("#progressCircle").style.setProperty("--progress", `${percent * 3.6}deg`);
  $("#miniDone").textContent = done;
  $("#miniPending").textContent = todaysTasks.length - done;
  $("#progressMessage").textContent = percent === 100 ? "You did it! All today's tasks are complete." : percent > 0 ? "Nice work. Keep your momentum going." : "Every task you finish is a win.";
}
function renderStats() {
  $("#examCount").textContent = data.exams.filter(e => e.date >= todayISO()).length;
  $("#assignmentCount").textContent = data.assignments.filter(a => !a.completed).length;
}
function renderTimetable() {
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const classes = [...data.classes].sort((a,b) => days.indexOf(a.day)-days.indexOf(b.day) || a.time.localeCompare(b.time));
  $("#timetableBody").innerHTML = classes.map(item => `<tr><td>${escapeHTML(item.day.slice(0,3))}</td><td>${escapeHTML(item.subject)}</td><td>${escapeHTML(item.time)}</td><td>${escapeHTML(item.room || "—")}</td><td><button class="mini-action" data-action="delete-class" data-id="${item.id}" aria-label="Delete class">×</button></td></tr>`).join("");
  $("#timetableEmpty").hidden = classes.length > 0;
}
function renderExams() {
  const exams = [...data.exams].filter(e => e.date >= todayISO()).sort((a,b) => a.date.localeCompare(b.date));
  $("#examList").innerHTML = exams.map(exam => {
    const date = new Date(exam.date + "T00:00:00");
    const days = Math.ceil((date - new Date(todayISO() + "T00:00:00")) / 86400000);
    return `<div class="exam-row"><div class="date-box"><strong>${date.getDate()}</strong><small>${date.toLocaleDateString("en-IN",{month:"short"})}</small></div><div class="exam-copy"><strong>${escapeHTML(exam.subject)}</strong><small>${escapeHTML(exam.note || "Examination")}</small></div><span class="days-left">${days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`}</span><button class="mini-action" data-action="delete-exam" data-id="${exam.id}" aria-label="Delete exam">×</button></div>`;
  }).join("");
  $("#examEmpty").hidden = exams.length > 0;
  $("#examCount").textContent = exams.length;
}
function renderAssignments() {
  const assignments = [...data.assignments].sort((a,b) => a.due.localeCompare(b.due));
  $("#assignmentList").innerHTML = assignments.map(item => `<div class="assignment-row"><div class="assignment-name"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.subject)}</small></div><span class="due-date">Due ${dateLabel(item.due)}</span><div><span class="status-pill ${item.completed ? "done" : ""}">${item.completed ? "Completed" : "Pending"}</span><button class="mini-action" data-action="toggle-assignment" data-id="${item.id}" aria-label="Toggle assignment status">✓</button><button class="mini-action" data-action="edit-assignment" data-id="${item.id}" aria-label="Edit assignment">✎</button><button class="mini-action" data-action="delete-assignment" data-id="${item.id}" aria-label="Delete assignment">×</button></div></div>`).join("");
  $("#assignmentEmpty").hidden = assignments.length > 0;
  $("#assignmentCount").textContent = assignments.filter(a => !a.completed).length;
}

const field = (label, name, type="text", value="", required=true, options=null) => {
  let control = options
    ? `<select name="${name}" ${required ? "required" : ""}>${options.map(o => `<option value="${escapeHTML(o)}" ${o===value?"selected":""}>${escapeHTML(o)}</option>`).join("")}</select>`
    : `<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${required ? "required" : ""} ${type==="date" ? `min="${todayISO()}"` : ""}>`;
  return `<div class="form-field"><label>${label}</label>${control}</div>`;
};
function openModal(type, item=null) {
  editing = item ? { type, id: item.id } : { type, id: null };
  const formFields = $("#formFields");
  const title = item ? "Edit " : "Add ";
  let html = "";
  if (type === "task") {
    $("#modalTitle").textContent = title + "task";
    html = `<div class="field-grid">${field("TASK NAME","title","text",item?.title||"")}${field("SUBJECT","subject","text",item?.subject||"")}${field("DATE","date","date",item?.date||todayISO())}${field("TIME (OPTIONAL)","time","time",item?.time||"",false)}${field("PRIORITY","priority","text",item?.priority||"Medium",true,["Low","Medium","High"])}</div>`;
  } else if (type === "class") {
    $("#modalTitle").textContent = "Add class";
    html = `<div class="field-grid">${field("DAY","day","text",item?.day||"Monday",true,["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"])}${field("SUBJECT","subject","text",item?.subject||"")}${field("TIME","time","text",item?.time||"09:00 - 10:00")}${field("ROOM","room","text",item?.room||"",false)}</div>`;
  } else if (type === "exam") {
    $("#modalTitle").textContent = "Add exam";
    html = `<div class="field-grid">${field("SUBJECT / EXAM NAME","subject","text",item?.subject||"")}${field("EXAM DATE","date","date",item?.date||todayISO())}<div class="form-field full"><label>NOTE (OPTIONAL)</label><input name="note" value="${escapeHTML(item?.note||"")}" placeholder="e.g. Unit test"></div></div>`;
  } else if (type === "assignment") {
    $("#modalTitle").textContent = title + "assignment";
    html = `<div class="field-grid">${field("ASSIGNMENT NAME","title","text",item?.title||"")}${field("SUBJECT","subject","text",item?.subject||"")}${field("DUE DATE","due","date",item?.due||todayISO())}</div>`;
  }
  formFields.innerHTML = html;
  $("#formError").textContent = "";
  $("#modalBackdrop").hidden = false;
  const first = formFields.querySelector("input,select");
  if (first) first.focus();
}
function closeModal() { $("#modalBackdrop").hidden = true; editing = null; }
function handleFormSubmit(event) {
  event.preventDefault();
  if (!editing) return;
  const values = Object.fromEntries(new FormData(event.currentTarget).entries());
  const type = editing.type;
  if (type === "task" && !values.title.trim()) return $("#formError").textContent = "Please enter a task name.";
  const collection = { task:"tasks", class:"classes", exam:"exams", assignment:"assignments" }[type];
  if (editing.id) {
    const index = data[collection].findIndex(item => item.id === editing.id);
    if (index !== -1) data[collection][index] = { ...data[collection][index], ...values };
  } else {
    data[collection].push({ id: makeId(), ...values, ...(type === "task" ? { completed:false } : {}), ...(type === "assignment" ? { completed:false } : {}) });
  }
  closeModal(); saveData(); showToast(editing ? "Saved successfully" : "Added successfully");
}

// Event delegation keeps the task and assignment buttons working after re-rendering.
document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "toggle-task") {
    const item = data.tasks.find(t => t.id === id); if (item) item.completed = button.checked;
    saveData(); return;
  }
  const actions = {
    "edit-task": ["task","tasks"], "delete-task": [null,"tasks"],
    "delete-class": [null,"classes"], "delete-exam": [null,"exams"],
    "edit-assignment": ["assignment","assignments"], "delete-assignment": [null,"assignments"]
  };
  if (action === "toggle-assignment") {
    const item = data.assignments.find(a => a.id === id); if (item) item.completed = !item.completed;
    saveData(); return;
  }
  if (actions[action]) {
    const [editType, collection] = actions[action];
    const item = data[collection].find(entry => entry.id === id);
    if (editType && item) openModal(editType, item);
    else { data[collection] = data[collection].filter(entry => entry.id !== id); saveData(); showToast("Item deleted"); }
  }
});

$("#itemForm").addEventListener("submit", handleFormSubmit);
$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", event => { if (event.target === $("#modalBackdrop")) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#modalBackdrop").hidden) closeModal(); });
$("#quickAddTask").addEventListener("click", () => openModal("task"));
$("#emptyAddTask").addEventListener("click", () => openModal("task"));
$("#addClassButton").addEventListener("click", () => openModal("class"));
$("#addExamButton").addEventListener("click", () => openModal("exam"));
$("#addAssignmentButton").addEventListener("click", () => openModal("assignment"));
$("#viewAllTasks").addEventListener("click", () => { currentFilter = "all"; updateFilters(); $("#tasks").scrollIntoView({behavior:"smooth"}); });
document.querySelectorAll(".filter-button").forEach(button => button.addEventListener("click", () => { currentFilter = button.dataset.filter; updateFilters(); }));
function updateFilters() { document.querySelectorAll(".filter-button").forEach(b => b.classList.toggle("active", b.dataset.filter === currentFilter)); renderTasks(); }

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  localStorage.setItem("studyspace-theme", theme);
  $("#themeIcon").textContent = theme === "dark" ? "☀" : "☾";
  $("#themeText").textContent = theme === "dark" ? "Light mode" : "Dark mode";
  $("#topThemeToggle").textContent = theme === "dark" ? "☀" : "☾";
}
function toggleTheme() { setTheme(document.body.classList.contains("dark") ? "light" : "dark"); }
$("#themeToggle").addEventListener("click", toggleTheme);
$("#topThemeToggle").addEventListener("click", toggleTheme);
setTheme(localStorage.getItem("studyspace-theme") || "light");

$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => {
  document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
  link.classList.add("active");
  $("#sidebar").classList.remove("open");
}));
const now = new Date();
$("#todayLabel").textContent = now.toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
$("#greeting").textContent = now.getHours() < 12 ? "GOOD MORNING · YOUR PERSONAL STUDY SPACE" : now.getHours() < 17 ? "GOOD AFTERNOON · YOUR PERSONAL STUDY SPACE" : "GOOD EVENING · YOUR PERSONAL STUDY SPACE";
renderAll();
