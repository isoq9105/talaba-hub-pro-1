let token = localStorage.getItem("token") || "";
let currentUser = JSON.parse(localStorage.getItem("user") || "null");
let chartInstance = null;

const $ = (s) => document.querySelector(s);
const pages = document.querySelectorAll(".page");
const navs = document.querySelectorAll(".nav[data-page]");

function headers() {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {})
  };
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Xatolik yuz berdi");
  }

  return data;
}

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.style.display = "block";
  setTimeout(() => t.style.display = "none", 2500);
}

function updateUserBox() {
  $("#userBox").textContent = currentUser ? `${currentUser.name} (${currentUser.role})` : "Mehmon";
  $("#logoutBtn").classList.toggle("hidden", !currentUser);
  $("#authNav").textContent = currentUser ? "👤 Account" : "🔐 Login";
}

function setPage(name) {
  pages.forEach(p => p.classList.remove("active"));
  $("#" + name).classList.add("active");

  navs.forEach(n => n.classList.toggle("active", n.dataset.page === name));

  const titles = {
    dashboard: "Dashboard",
    notes: "Notes",
    tasks: "Tasks",
    events: "Events",
    profile: "Profile",
    auth: "Login / Register"
  };

  $("#pageTitle").textContent = titles[name];
  render(name);
}

navs.forEach(n => n.onclick = () => setPage(n.dataset.page));

$("#logoutBtn").onclick = () => {
  token = "";
  currentUser = null;
  localStorage.clear();
  updateUserBox();
  setPage("auth");
  toast("Logout qilindi");
};

async function render(name) {
  if (name === "dashboard") await renderDashboard();
  if (name === "auth") renderAuth();
  if (name === "profile") renderProfile();
  if (name === "notes") await renderNotes();
  if (name === "tasks") await renderTasks();
  if (name === "events") await renderEvents();
}

async function renderDashboard() {
  const wrap = $("#dashboard");

  if (!token) {
    wrap.innerHTML = `
      <div class="card">
        <h2>Talaba Hub PRO ga xush kelibsiz</h2>
        <p class="muted">Bu platformada notes, tasks, events, dashboard va authentication mavjud.</p>
        <div class="actions">
          <button class="btn primary" onclick="setPage('auth')">Login qilish</button>
          <button class="btn ghost" onclick="setPage('events')">Eventlarni ko‘rish</button>
        </div>
        <p class="muted">Demo admin: admin@gmail.com / 123456</p>
      </div>`;
    return;
  }

  const data = await request("/api/dashboard");

  wrap.innerHTML = `
    <div class="grid">
      <div class="card stat"><h3>${data.stats.notes}</h3><p>Active notes</p></div>
      <div class="card stat"><h3>${data.stats.tasks}</h3><p>Tasks</p></div>
      <div class="card stat"><h3>${data.stats.events}</h3><p>Events</p></div>
      <div class="card stat"><h3>${data.stats.doneTasks}</h3><p>Done tasks</p></div>
    </div>
    <br>
    <div class="grid2">
      <div class="card">
        <h2>Project Analytics</h2>
        <canvas id="mainChart"></canvas>
      </div>
      <div class="card">
        <h2>Tezkor amallar</h2>
        <p class="muted">Loyiha modullari bitta platformaga birlashtirilgan.</p>
        <div class="actions">
          <button class="btn primary" onclick="setPage('notes')">Note qo‘shish</button>
          <button class="btn green" onclick="setPage('tasks')">Task qo‘shish</button>
          <button class="btn ghost" onclick="setPage('events')">Event yaratish</button>
        </div>
      </div>
    </div>`;

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart($("#mainChart"), {
    type: "bar",
    data: {
      labels: data.chart.labels,
      datasets: [{
        label: "Platform data",
        data: data.chart.values
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#e2e8f0" } } },
      scales: {
        x: { ticks: { color: "#cbd5e1" } },
        y: { ticks: { color: "#cbd5e1" } }
      }
    }
  });
}

function renderAuth() {
  $("#auth").innerHTML = `
    <div class="card auth-wrap">
      <div class="switch">
        <button class="btn primary" onclick="showLogin()">Login</button>
        <button class="btn ghost" onclick="showRegister()">Register</button>
      </div>
      <div id="authForm"></div>
    </div>`;

  showLogin();
}

function showLogin() {
  $("#authForm").innerHTML = `
    <h2>Tizimga kirish</h2>
    <input class="input" id="loginEmail" placeholder="Email" value="admin@gmail.com" />
    <input class="input" id="loginPassword" placeholder="Password" type="password" value="123456" />
    <button class="btn primary" onclick="login()">Login</button>
  `;
}

function showRegister() {
  $("#authForm").innerHTML = `
    <h2>Ro‘yxatdan o‘tish</h2>
    <input class="input" id="regName" placeholder="Ism" />
    <input class="input" id="regEmail" placeholder="Email" />
    <input class="input" id="regPassword" placeholder="Password" type="password" />
    <button class="btn primary" onclick="register()">Register</button>
  `;
}

async function login() {
  try {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: $("#loginEmail").value,
        password: $("#loginPassword").value
      })
    });

    token = data.token;
    currentUser = data.user;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(currentUser));
    updateUserBox();
    toast("Login muvaffaqiyatli");
    setPage("dashboard");
  } catch (e) {
    toast(e.message);
  }
}

async function register() {
  try {
    const data = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: $("#regName").value,
        email: $("#regEmail").value,
        password: $("#regPassword").value
      })
    });

    token = data.token;
    currentUser = data.user;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(currentUser));
    updateUserBox();
    toast("Ro‘yxatdan o‘tildi");
    setPage("dashboard");
  } catch (e) {
    toast(e.message);
  }
}

function renderProfile() {
  if (!token) {
    $("#profile").innerHTML = `<div class="card"><h2>Avval login qiling</h2></div>`;
    return;
  }

  $("#profile").innerHTML = `
    <div class="card">
      <h2>Account ma’lumotlari</h2>
      <p><b>Ism:</b> ${currentUser.name}</p>
      <p><b>Email:</b> ${currentUser.email}</p>
      <p><b>Role:</b> ${currentUser.role}</p>
      <p class="muted">Bu qism user profile sifatida ishlaydi.</p>
    </div>
  `;
}

async function renderNotes() {
  if (!token) {
    $("#notes").innerHTML = `<div class="card"><h2>Notes uchun login kerak</h2><button class="btn primary" onclick="setPage('auth')">Login</button></div>`;
    return;
  }

  $("#notes").innerHTML = `
    <div class="card form">
      <h2>Yangi note</h2>
      <input class="input" id="noteTitle" placeholder="Note title" />
      <textarea class="textarea" id="noteContent" placeholder="Note content"></textarea>
      <div class="grid2">
        <input class="input" id="noteCategory" placeholder="Category" value="Study" />
        <input class="input" id="noteTag" placeholder="Tag" value="backend" />
      </div>
      <button class="btn primary" onclick="createNote()">Note qo‘shish</button>
    </div>
    <br>
    <div class="toolbar">
      <input class="input" style="max-width:300px" id="noteSearch" placeholder="Search note..." />
      <select class="select" style="max-width:220px" id="noteArchived">
        <option value="false">Active</option>
        <option value="true">Archive</option>
      </select>
      <button class="btn ghost" onclick="loadNotes()">Filter</button>
    </div>
    <div id="noteList" class="list"></div>
  `;

  await loadNotes();
}

async function loadNotes() {
  const search = $("#noteSearch")?.value || "";
  const archived = $("#noteArchived")?.value || "false";

  const data = await request(`/api/notes?search=${encodeURIComponent(search)}&archived=${archived}`);

  $("#noteList").innerHTML = data.notes.map(n => `
    <div class="card">
      <div>
        ${n.pinned ? '<span class="badge">Pinned</span>' : ''}
        <span class="badge">${n.category}</span>
        <span class="badge">#${n.tag}</span>
      </div>
      <h2>${n.title}</h2>
      <p class="muted">${n.content}</p>
      <div class="actions">
        <button class="btn ghost" onclick="toggleNote('${n.id}', 'pinned', ${!n.pinned})">${n.pinned ? "Unpin" : "Pin"}</button>
        <button class="btn green" onclick="toggleNote('${n.id}', 'archived', ${!n.archived})">${n.archived ? "Restore" : "Archive"}</button>
        <button class="btn red" onclick="deleteNote('${n.id}')">Delete</button>
      </div>
    </div>
  `).join("") || `<div class="card">Note topilmadi</div>`;
}

async function createNote() {
  try {
    await request("/api/notes", {
      method: "POST",
      body: JSON.stringify({
        title: $("#noteTitle").value,
        content: $("#noteContent").value,
        category: $("#noteCategory").value,
        tag: $("#noteTag").value
      })
    });

    toast("Note qo‘shildi");
    await renderNotes();
  } catch (e) {
    toast(e.message);
  }
}

async function toggleNote(id, key, value) {
  try {
    await request("/api/notes/" + id, {
      method: "PUT",
      body: JSON.stringify({ [key]: value })
    });

    await loadNotes();
  } catch (e) {
    toast(e.message);
  }
}

async function deleteNote(id) {
  if (!confirm("Note o‘chirilsinmi?")) return;

  try {
    await request("/api/notes/" + id, { method: "DELETE" });
    toast("Note o‘chirildi");
    await loadNotes();
  } catch (e) {
    toast(e.message);
  }
}

async function renderTasks() {
  if (!token) {
    $("#tasks").innerHTML = `<div class="card"><h2>Tasks uchun login kerak</h2><button class="btn primary" onclick="setPage('auth')">Login</button></div>`;
    return;
  }

  $("#tasks").innerHTML = `
    <div class="card form">
      <h2>Yangi task</h2>
      <input class="input" id="taskTitle" placeholder="Task title" />
      <div class="grid3">
        <select class="select" id="taskPriority">
          <option>Low</option>
          <option selected>Medium</option>
          <option>High</option>
        </select>
        <select class="select" id="taskStatus">
          <option value="todo">Todo</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
        </select>
        <input class="input" id="taskDueDate" type="date" />
      </div>
      <button class="btn primary" onclick="createTask()">Task qo‘shish</button>
    </div>
    <br>
    <div class="toolbar">
      <input class="input" style="max-width:300px" id="taskSearch" placeholder="Search task..." />
      <select class="select" style="max-width:180px" id="taskFilterStatus">
        <option value="">All status</option>
        <option value="todo">Todo</option>
        <option value="doing">Doing</option>
        <option value="done">Done</option>
      </select>
      <button class="btn ghost" onclick="loadTasks()">Filter</button>
    </div>
    <div id="taskList" class="list"></div>
  `;

  await loadTasks();
}

async function loadTasks() {
  const search = $("#taskSearch")?.value || "";
  const status = $("#taskFilterStatus")?.value || "";

  const data = await request(`/api/tasks?search=${encodeURIComponent(search)}&status=${status}`);

  $("#taskList").innerHTML = data.tasks.map(t => `
    <div class="card">
      <span class="badge">${t.priority}</span>
      <span class="badge">${t.status}</span>
      <h2>${t.title}</h2>
      <p class="muted">Deadline: ${t.dueDate || "yo‘q"}</p>
      <div class="actions">
        <button class="btn ghost" onclick="updateTaskStatus('${t.id}', 'todo')">Todo</button>
        <button class="btn primary" onclick="updateTaskStatus('${t.id}', 'doing')">Doing</button>
        <button class="btn green" onclick="updateTaskStatus('${t.id}', 'done')">Done</button>
        <button class="btn red" onclick="deleteTask('${t.id}')">Delete</button>
      </div>
    </div>
  `).join("") || `<div class="card">Task topilmadi</div>`;
}

async function createTask() {
  try {
    await request("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: $("#taskTitle").value,
        priority: $("#taskPriority").value,
        status: $("#taskStatus").value,
        dueDate: $("#taskDueDate").value
      })
    });

    toast("Task qo‘shildi");
    await renderTasks();
  } catch (e) {
    toast(e.message);
  }
}

async function updateTaskStatus(id, status) {
  try {
    await request("/api/tasks/" + id, {
      method: "PUT",
      body: JSON.stringify({ status })
    });

    await loadTasks();
  } catch (e) {
    toast(e.message);
  }
}

async function deleteTask(id) {
  if (!confirm("Task o‘chirilsinmi?")) return;

  try {
    await request("/api/tasks/" + id, { method: "DELETE" });
    toast("Task o‘chirildi");
    await loadTasks();
  } catch (e) {
    toast(e.message);
  }
}

async function renderEvents() {
  $("#events").innerHTML = `
    ${token ? `
    <div class="card form">
      <h2>Yangi event</h2>
      <input class="input" id="eventTitle" placeholder="Event title" />
      <textarea class="textarea" id="eventDescription" placeholder="Description"></textarea>
      <div class="grid3">
        <input class="input" id="eventCategory" placeholder="Category" value="IT" />
        <input class="input" id="eventDate" type="date" />
        <input class="input" id="eventTime" type="time" />
      </div>
      <div class="grid2">
        <input class="input" id="eventLocation" placeholder="Location" />
        <input class="input" id="eventSeats" type="number" placeholder="Seats" />
      </div>
      <button class="btn primary" onclick="createEvent()">Event yaratish</button>
    </div>
    <br>` : ""}
    <div class="toolbar">
      <input class="input" style="max-width:300px" id="eventSearch" placeholder="Search event..." />
      <button class="btn ghost" onclick="loadEvents()">Search</button>
    </div>
    <div id="eventList" class="list"></div>
  `;

  await loadEvents();
}

async function loadEvents() {
  const search = $("#eventSearch")?.value || "";
  const data = await request(`/api/events?search=${encodeURIComponent(search)}`);

  $("#eventList").innerHTML = data.events.map(e => `
    <div class="card">
      <span class="badge">${e.category}</span>
      <h2>${e.title}</h2>
      <p class="muted">${e.description}</p>
      <p>📍 ${e.location}</p>
      <p>📅 ${e.date} ${e.time}</p>
      <p>💺 ${e.freeSeats}/${e.seats} joy bo‘sh</p>
      <div class="actions">
        <button class="btn primary" onclick="bookEvent('${e.id}')">Book</button>
        ${token ? `<button class="btn red" onclick="deleteEvent('${e.id}')">Delete</button>` : ""}
      </div>
    </div>
  `).join("") || `<div class="card">Event topilmadi</div>`;
}

async function createEvent() {
  try {
    await request("/api/events", {
      method: "POST",
      body: JSON.stringify({
        title: $("#eventTitle").value,
        description: $("#eventDescription").value,
        category: $("#eventCategory").value,
        date: $("#eventDate").value,
        time: $("#eventTime").value,
        location: $("#eventLocation").value,
        seats: $("#eventSeats").value
      })
    });

    toast("Event yaratildi");
    await renderEvents();
  } catch (e) {
    toast(e.message);
  }
}

async function bookEvent(id) {
  if (!token) {
    toast("Avval login qiling");
    setPage("auth");
    return;
  }

  try {
    await request("/api/events/" + id + "/book", { method: "PATCH" });
    toast("Eventga yozildingiz");
    await loadEvents();
  } catch (e) {
    toast(e.message);
  }
}

async function deleteEvent(id) {
  if (!confirm("Event o‘chirilsinmi?")) return;

  try {
    await request("/api/events/" + id, { method: "DELETE" });
    toast("Event o‘chirildi");
    await loadEvents();
  } catch (e) {
    toast(e.message);
  }
}

updateUserBox();
renderDashboard();
