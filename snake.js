const STORAGE_KEY = "alyssa-period-calendar";

const nameInput = document.getElementById("name-input");
const dateInput = document.getElementById("date-input");
const cycleInput = document.getElementById("cycle-input");
const profileForm = document.getElementById("profile-form");
const signoutBtn = document.getElementById("signout");
const settingsPanel = document.getElementById("settings-panel");

const signinModal = document.getElementById("signin-modal");
const signinForm = document.getElementById("signin-form");
const signinName = document.getElementById("signin-name");
const signinDate = document.getElementById("signin-date");
const signinCycle = document.getElementById("signin-cycle");
const signinError = document.getElementById("signin-error");

const heroName = document.getElementById("hero-name");
const heroMeta = document.getElementById("hero-meta");
const heroBadge = document.getElementById("hero-badge");
const dailyPoemEl = document.getElementById("daily-poem");
const monthLabel = document.getElementById("month-label");
const calendarStatus = document.getElementById("calendar-status");
const calendarEl = document.getElementById("calendar");

const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
const todayBtn = document.getElementById("today");

const state = {
  profile: {
    name: "Alyssa",
    periodStart: null,
    cycleLength: 28,
    signedIn: false,
    lastPoemDate: null,
    poem: null,
  },
  viewDate: startOfMonth(new Date()),
};

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDateInput(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function todayKey() {
  return formatDateInput(new Date());
}

function diffDays(a, b) {
  const ms = startOfDay(b).getTime() - startOfDay(a).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function getProfile() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

function loadProfile() {
  const saved = getProfile();
  if (saved) {
    state.profile = {
      name: saved.name || "Alyssa",
      periodStart: saved.periodStart || null,
      cycleLength: Number(saved.cycleLength) || 28,
      signedIn: Boolean(saved.signedIn),
      lastPoemDate: saved.lastPoemDate || null,
      poem: saved.poem || null,
    };
  }
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function generatePoem(name) {
  const firstName = name.split(" ")[0] || "Alyssa";
  const lines = [
    [
      `${firstName}, sweet nurse in gentle light,`,
      `Caring for babies, you shine so bright.`,
    ],
    [
      `${firstName} Thompson, beautiful and kind,`,
      `With newborns in your care, joy fills the mind.`,
    ],
    [
      `Sweet ${firstName}, hearts feel safe today,`,
      `With every tiny smile you guide the way.`,
    ],
    [
      `${firstName}, you soothe each baby's cry,`,
      `Grace in the ward, you lift hearts high.`,
    ],
  ];

  const closing = pick([
    "Have a great day, in every little way.",
    "Wishing you a great day, in work and play.",
    "Have a great day, you brighten every way.",
  ]);

  const [line1, line2] = pick(lines);
  return `${line1}\n${line2}\n${closing}`;
}

function ensureDailyPoem() {
  if (!state.profile.signedIn) return;
  const today = todayKey();
  if (state.profile.lastPoemDate === today && state.profile.poem) return;
  state.profile.poem = generatePoem(state.profile.name || "Alyssa");
  state.profile.lastPoemDate = today;
  saveProfile(state.profile);
}

function toggleModal(show) {
  if (show) {
    signinModal.classList.add("show");
    document.body.classList.add("modal-open");
    settingsPanel.classList.add("panel-hidden");
    settingsPanel.setAttribute("aria-hidden", "true");
  } else {
    signinModal.classList.remove("show");
    document.body.classList.remove("modal-open");
    settingsPanel.classList.remove("panel-hidden");
    settingsPanel.setAttribute("aria-hidden", "false");
  }
}

function updateHero() {
  heroName.textContent = state.profile.name || "Alyssa";
  heroBadge.textContent = state.profile.signedIn ? "Signed in" : "Signed out";
  if (state.profile.signedIn && state.profile.periodStart) {
    const start = new Date(state.profile.periodStart);
    heroMeta.textContent = `Next start: ${start.toLocaleDateString()}`;
  } else {
    heroMeta.textContent = "Period start not set yet.";
  }

  if (state.profile.signedIn && state.profile.poem) {
    dailyPoemEl.textContent = state.profile.poem;
  } else {
    dailyPoemEl.textContent = "Sign in to see a daily poem.";
  }
}

function updateForm() {
  nameInput.value = state.profile.name || "";
  cycleInput.value = String(state.profile.cycleLength || 28);
  if (state.profile.periodStart) {
    dateInput.value = state.profile.periodStart;
  } else {
    dateInput.value = "";
  }

  signinName.value = state.profile.name || "";
  signinCycle.value = String(state.profile.cycleLength || 28);
  signinDate.value = state.profile.periodStart || "";
}

function nextPeriodFrom(date, startDate, cycleLength) {
  const start = startOfDay(startDate);
  const target = startOfDay(date);
  const daysBetween = diffDays(start, target);
  if (daysBetween <= 0) {
    return start;
  }
  const cycles = Math.ceil(daysBetween / cycleLength);
  const next = new Date(start);
  next.setDate(start.getDate() + cycles * cycleLength);
  return next;
}

function buildCalendar() {
  calendarEl.innerHTML = "";

  const view = startOfMonth(state.viewDate);
  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  monthLabel.textContent = view.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const totalCells = 42;
  for (let i = 0; i < totalCells; i += 1) {
    const dayNumber = i - startWeekday + 1;
    const cell = document.createElement("div");
    cell.className = "calendar-cell";

    if (dayNumber < 1 || dayNumber > daysInMonth) {
      cell.classList.add("is-outside");
      calendarEl.appendChild(cell);
      continue;
    }

    const cellDate = new Date(year, month, dayNumber);
    const label = document.createElement("div");
    label.className = "day-label";
    label.textContent = String(dayNumber);

    const badge = document.createElement("div");
    badge.className = "countdown";

    if (state.profile.signedIn && state.profile.periodStart) {
      const startDate = new Date(state.profile.periodStart);
      const next = nextPeriodFrom(cellDate, startDate, state.profile.cycleLength);
      const countdown = diffDays(cellDate, next);
      badge.textContent = `${countdown}`;
      if (countdown === 0) {
        cell.classList.add("is-period");
      }
    } else {
      badge.textContent = "";
    }

    cell.appendChild(label);
    cell.appendChild(badge);
    calendarEl.appendChild(cell);
  }

  if (state.profile.signedIn && state.profile.periodStart) {
    calendarStatus.textContent = "Countdowns show days until the next period start.";
  } else {
    calendarStatus.textContent = "Set a period date to see countdowns.";
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const name = nameInput.value.trim() || "Alyssa";
  const cycleLength = Number(cycleInput.value) || 28;
  const periodStart = dateInput.value || null;

  state.profile = {
    name,
    periodStart,
    cycleLength,
    signedIn: true,
    lastPoemDate: state.profile.lastPoemDate,
    poem: state.profile.poem,
  };

  ensureDailyPoem();
  saveProfile(state.profile);
  updateHero();
  buildCalendar();
}

function handleSignIn(event) {
  event.preventDefault();
  const name = signinName.value.trim() || "Alyssa";
  const cycleLength = Number(signinCycle.value) || 28;
  const periodStart = signinDate.value || null;

  if (!periodStart) {
    signinError.textContent = "Please select a period start date.";
    return;
  }

  signinError.textContent = "";
  state.profile = {
    name,
    periodStart,
    cycleLength,
    signedIn: true,
    lastPoemDate: state.profile.lastPoemDate,
    poem: state.profile.poem,
  };

  ensureDailyPoem();
  saveProfile(state.profile);
  updateHero();
  updateForm();
  buildCalendar();
  toggleModal(false);
}

function handleSignOut() {
  state.profile.signedIn = false;
  saveProfile(state.profile);
  updateHero();
  buildCalendar();
  toggleModal(true);
}

function bindEvents() {
  profileForm.addEventListener("submit", handleSubmit);
  signoutBtn.addEventListener("click", handleSignOut);
  signinForm.addEventListener("submit", handleSignIn);

  prevMonthBtn.addEventListener("click", () => {
    const view = new Date(state.viewDate);
    view.setMonth(view.getMonth() - 1);
    state.viewDate = startOfMonth(view);
    buildCalendar();
  });

  nextMonthBtn.addEventListener("click", () => {
    const view = new Date(state.viewDate);
    view.setMonth(view.getMonth() + 1);
    state.viewDate = startOfMonth(view);
    buildCalendar();
  });

  todayBtn.addEventListener("click", () => {
    state.viewDate = startOfMonth(new Date());
    buildCalendar();
  });
}

function init() {
  loadProfile();
  ensureDailyPoem();
  updateHero();
  updateForm();
  buildCalendar();
  bindEvents();
  toggleModal(!(state.profile.signedIn && state.profile.periodStart));
}

init();
