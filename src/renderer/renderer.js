const categories = ["全部", "先锋", "近卫", "狙击", "重装", "医疗", "辅助", "术士", "特种"];
const storageKeys = {
  reminders: "desktop-lappland:reminders",
  hideExpired: "desktop-lappland:hide-expired"
};

const views = {
  operator: document.querySelector("#operator-view"),
  reminders: document.querySelector("#reminders-view"),
  settings: document.querySelector("#settings-view")
};

const navItems = document.querySelectorAll(".nav-item");
const operatorListPage = document.querySelector("#operator-list-page");
const operatorDetailPage = document.querySelector("#operator-detail-page");
const categoryTabs = document.querySelector("#category-tabs");
const operatorGrid = document.querySelector("#operator-grid");
const operatorSearch = document.querySelector("#operator-search");
const avatarListMode = document.querySelector("#avatar-list-mode");
const largeListMode = document.querySelector("#large-list-mode");
const backToList = document.querySelector("#back-to-list");
const assetList = document.querySelector("#asset-list");
const previewVideo = document.querySelector("#preview-video");
const selectAction = document.querySelector("#select-action");
const operatorBanner = document.querySelector("#operator-banner");
const operatorSource = document.querySelector("#operator-source");
const addReminder = document.querySelector("#add-reminder");
const editReminders = document.querySelector("#edit-reminders");
const deleteReminders = document.querySelector("#delete-reminders");
const reminderModal = document.querySelector("#reminder-modal");
const reminderForm = document.querySelector("#reminder-form");
const closeReminder = document.querySelector("#close-reminder");
const reminderDate = document.querySelector("#reminder-date");
const reminderHour = document.querySelector("#reminder-hour");
const reminderMinute = document.querySelector("#reminder-minute");
const dateTrigger = document.querySelector("#date-trigger");
const timeTrigger = document.querySelector("#time-trigger");
const selectedDateLabel = document.querySelector("#selected-date-label");
const selectedTimeLabel = document.querySelector("#selected-time-label");
const datePopover = document.querySelector("#date-popover");
const timePopover = document.querySelector("#time-popover");
const calendarMonth = document.querySelector("#calendar-month");
const calendarGrid = document.querySelector("#calendar-grid");
const prevMonth = document.querySelector("#prev-month");
const nextMonth = document.querySelector("#next-month");
const hourList = document.querySelector("#hour-list");
const minuteList = document.querySelector("#minute-list");
const reminderDaily = document.querySelector("#reminder-daily");
const reminderContent = document.querySelector("#reminder-content");
const reminderList = document.querySelector("#reminder-list");
const hideExpiredToggle = document.querySelector("#hide-expired-toggle");
const contactLinks = document.querySelectorAll(".contact-list a");

let operators = [];
let uiAssets = {};
let selectedOperatorId;
let selectedActionId = "relax";
let selectedCategory = "全部";
let listMode = "large";
let reminders = loadJson(storageKeys.reminders, []);
let isEditingReminders = false;
let selectedReminderIds = new Set();
let triggeredReminderKeys = new Set();
let calendarViewDate = todayStart();

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveReminders() {
  localStorage.setItem(storageKeys.reminders, JSON.stringify(reminders));
}

function getSelectedOperator() {
  return operators.find((operator) => operator.id === selectedOperatorId) || operators[0];
}

function getSelectedAction() {
  const operator = getSelectedOperator();
  return operator.actions.find((action) => action.id === selectedActionId) || operator.actions[0];
}

function getOperatorTitle(operator) {
  return operator.name.split(" ")[0];
}

function getAvatarTitle(operator) {
  return operator.avatarTitle || getOperatorTitle(operator);
}

function setActiveView(viewName) {
  navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });

  Object.entries(views).forEach(([name, view]) => {
    view.classList.toggle("view-active", name === viewName);
  });
}

function showOperatorList() {
  operatorListPage.hidden = false;
  operatorDetailPage.hidden = true;
  selectedOperatorId = "";
  renderOperatorGrid();
}

function showOperatorDetail(operatorId, actionId = selectedActionId) {
  selectedOperatorId = operatorId;
  selectedActionId = actionId;
  operatorListPage.hidden = true;
  operatorDetailPage.hidden = false;
  setActiveView("operator");
  renderDetail();
}

function renderCategoryTabs() {
  categoryTabs.replaceChildren();

  categories.forEach((category) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "category-tab";
    tab.textContent = category;
    tab.classList.toggle("active", category === selectedCategory);
    tab.addEventListener("click", () => {
      selectedCategory = category;
      renderCategoryTabs();
      renderOperatorGrid();
    });
    categoryTabs.append(tab);
  });
}

function getFilteredOperators() {
  const keyword = operatorSearch.value.trim().toLowerCase();
  return operators.filter((operator) => {
    const matchesCategory = selectedCategory === "全部" || operator.category === selectedCategory;
    const matchesSearch = !keyword || operator.name.toLowerCase().includes(keyword);
    return matchesCategory && matchesSearch;
  });
}

function renderOperatorGrid() {
  operatorGrid.replaceChildren();
  operatorGrid.classList.toggle("avatar-mode", listMode === "avatar");
  operatorGrid.classList.toggle("large-mode", listMode === "large");

  const filtered = getFilteredOperators();
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "没有匹配的干员";
    operatorGrid.append(empty);
    return;
  }

  filtered.forEach((operator) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "operator-card";
    card.dataset.operatorId = operator.id;
    card.setAttribute("aria-label", operator.name);
    if (listMode === "avatar") {
      card.innerHTML = `
        <img src="${operator.portraitSrc}" alt="">
        ${uiAssets.avatarHover ? `<img class="hover-art" src="${uiAssets.avatarHover}" alt="">` : ""}
        <span class="operator-title">${getAvatarTitle(operator)}</span>
        ${operator.avatarSubtitle ? `<span class="operator-subtitle">${operator.avatarSubtitle}</span>` : ""}
      `;
    } else {
      card.innerHTML = `<img src="${operator.largeSrc}" alt="">`;
    }
    card.addEventListener("click", () => showOperatorDetail(operator.id, "relax"));
    operatorGrid.append(card);
  });

  const divider = document.createElement("p");
  divider.className = "more-divider";
  divider.textContent = "更多干员 敬请期待";
  operatorGrid.append(divider);
}

function setListMode(mode) {
  listMode = mode;
  avatarListMode.classList.toggle("active", mode === "avatar");
  largeListMode.classList.toggle("active", mode === "large");
  renderOperatorGrid();
}

function updatePreview() {
  const action = getSelectedAction();
  previewVideo.src = action.src;
  previewVideo.loop = action.playback === "Loop";
  previewVideo.play().catch(() => {});

  document.querySelectorAll(".asset-row").forEach((row) => {
    row.classList.toggle("active", row.dataset.actionId === selectedActionId);
  });
}

function renderDetail() {
  const operator = getSelectedOperator();
  operatorSource.textContent = operator.source;
  operatorBanner.style.backgroundImage = `url("${operator.bannerSrc || operator.largeSrc}")`;
  document.documentElement.style.setProperty("--theme-color", operator.theme);
  document.documentElement.style.setProperty("--theme-soft", operator.themeSoft || "rgba(122, 17, 17, 0.14)");

  assetList.replaceChildren();
  operator.actions.forEach((action) => {
    const row = document.createElement("button");
    row.className = "asset-row";
    row.type = "button";
    row.dataset.actionId = action.id;
    row.innerHTML = `
      <span class="status-dot" aria-hidden="true"></span>
      <span class="action-name">${action.name}</span>
      <span class="action-label">${action.label}</span>
      <span class="action-playback">${action.playback}</span>
    `;
    row.addEventListener("click", () => {
      selectedActionId = action.id;
      updatePreview();
      window.desktopPet.setPetSelection({
        operatorId: selectedOperatorId,
        actionId: selectedActionId
      });
    });
    assetList.append(row);
  });
  updatePreview();
}

function todayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateValue(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[char]);
}

function getDateLabel(value) {
  const date = parseDateValue(value);
  const dayDiff = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - todayStart()) / 86400000);
  if (dayDiff === 0) {
    return "今天";
  }
  if (dayDiff === 1) {
    return "明天";
  }
  return value;
}

function updateReminderDateTimeLabels() {
  selectedDateLabel.textContent = reminderDaily.checked ? "每日" : getDateLabel(reminderDate.value);
  selectedTimeLabel.textContent = `${reminderHour.value}:${reminderMinute.value}`;
  dateTrigger.disabled = reminderDaily.checked;
  dateTrigger.setAttribute("aria-expanded", String(!datePopover.hidden));
  timeTrigger.setAttribute("aria-expanded", String(!timePopover.hidden));
}

function getReminderMeta(reminder) {
  if (reminder.daily) {
    return { label: "每日", expired: false };
  }

  const target = new Date(`${reminder.date}T${reminder.time || "00:00"}`);
  const dayDiff = Math.round((new Date(target.getFullYear(), target.getMonth(), target.getDate()) - todayStart()) / 86400000);
  const expired = target.getTime() < Date.now();

  if (dayDiff === 0) {
    return { label: "今日", expired };
  }
  if (dayDiff === 1) {
    return { label: "明天", expired };
  }
  if (dayDiff === -1) {
    return { label: "昨天", expired };
  }
  return { label: reminder.date, expired };
}

function updateReminderEditActions() {
  editReminders.textContent = isEditingReminders ? "完成" : "编辑";
  deleteReminders.hidden = !isEditingReminders || selectedReminderIds.size === 0;
}

function renderReminders() {
  reminderList.replaceChildren();
  const hideExpired = hideExpiredToggle.checked;
  const visibleReminders = reminders.filter((reminder) => !hideExpired || !getReminderMeta(reminder).expired);

  if (!visibleReminders.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "暂无提醒";
    reminderList.append(empty);
    updateReminderEditActions();
    return;
  }

  visibleReminders.forEach((reminder) => {
    const meta = getReminderMeta(reminder);
    const badgeClass = meta.expired ? "expired-badge" : reminder.daily ? "repeat-badge" : "single-badge";
    const badgeText = meta.expired ? "到期" : reminder.daily ? "重复" : "单次";
    const item = document.createElement("article");
    item.className = "reminder-item";
    item.classList.toggle("editing", isEditingReminders);
    item.classList.toggle("selected", selectedReminderIds.has(reminder.id));
    item.innerHTML = `
      ${isEditingReminders ? `<label class="reminder-check"><input type="checkbox" data-reminder-id="${reminder.id}" ${selectedReminderIds.has(reminder.id) ? "checked" : ""}><span></span></label>` : ""}
      <span class="${badgeClass}">${badgeText}</span>
      <span class="time-tag">${meta.label}</span>
      <span>${reminder.time || "--:--"}</span>
      <strong>${escapeHtml(reminder.content)}</strong>
    `;
    reminderList.append(item);
  });
  updateReminderEditActions();
}

function closeDateTimePopovers() {
  datePopover.hidden = true;
  timePopover.hidden = true;
  updateReminderDateTimeLabels();
}

function setReminderDateValue(value) {
  reminderDate.value = value;
  calendarViewDate = parseDateValue(value);
  renderCalendar();
  updateReminderDateTimeLabels();
}

function setReminderTimeValue(hour, minute) {
  reminderHour.value = String(hour).padStart(2, "0");
  reminderMinute.value = String(minute).padStart(2, "0");
  renderTimeOptions();
  updateReminderDateTimeLabels();
}

function renderCalendar() {
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const selectedValue = reminderDate.value;
  const todayValue = formatDateValue(new Date());
  const firstDay = new Date(year, month, 1);
  const start = new Date(year, month, 1 - firstDay.getDay());

  calendarMonth.textContent = `${year}年${month + 1}月`;
  calendarGrid.replaceChildren();
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const value = formatDateValue(date);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(date.getDate());
    button.className = "calendar-day";
    button.classList.toggle("muted", date.getMonth() !== month);
    button.classList.toggle("today", value === todayValue);
    button.classList.toggle("selected", value === selectedValue);
    button.addEventListener("click", () => {
      setReminderDateValue(value);
      closeDateTimePopovers();
    });
    calendarGrid.append(button);
  }
}

function renderTimeOptions() {
  hourList.replaceChildren();
  minuteList.replaceChildren();
  for (let hour = 0; hour < 24; hour += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(hour).padStart(2, "0");
    button.classList.toggle("active", button.textContent === reminderHour.value);
    button.addEventListener("click", () => setReminderTimeValue(hour, Number(reminderMinute.value)));
    hourList.append(button);
  }
  for (let minute = 0; minute < 60; minute += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(minute).padStart(2, "0");
    button.classList.toggle("active", button.textContent === reminderMinute.value);
    button.addEventListener("click", () => setReminderTimeValue(Number(reminderHour.value), minute));
    minuteList.append(button);
  }
}

function setDefaultReminderDate() {
  const now = new Date();
  reminderDate.value = formatDateValue(now);
  calendarViewDate = todayStart();
  setReminderTimeValue(now.getHours(), now.getMinutes());
  renderCalendar();
  updateReminderDateTimeLabels();
}

function getReminderTriggerKey(reminder, now) {
  if (reminder.daily) {
    return `${reminder.id}:${formatDateValue(now)}`;
  }
  return reminder.id;
}

function checkTriggeredReminders() {
  const now = new Date();
  let didTrigger = false;
  reminders.forEach((reminder) => {
    const key = getReminderTriggerKey(reminder, now);
    if (triggeredReminderKeys.has(key)) {
      return;
    }

    const targetDate = reminder.daily ? formatDateValue(now) : reminder.date;
    const target = new Date(`${targetDate}T${reminder.time || "00:00"}`);
    if (target.getTime() > now.getTime() || now.getTime() - target.getTime() > 60000) {
      return;
    }

    triggeredReminderKeys.add(key);
    didTrigger = true;
    window.desktopPet.showReminder({
      operatorId: selectedOperatorId || operators[0]?.id,
      actionId: selectedActionId || "relax",
      content: reminder.content
    });
  });
  if (didTrigger) {
    renderReminders();
  }
}

function tickReminders() {
  checkTriggeredReminders();
  renderReminders();
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (item.dataset.view === "operator") {
      showOperatorList();
    }
    setActiveView(item.dataset.view);
  });
});

operatorSearch.addEventListener("input", renderOperatorGrid);
avatarListMode.addEventListener("click", () => setListMode("avatar"));
largeListMode.addEventListener("click", () => setListMode("large"));
backToList.addEventListener("click", showOperatorList);

selectAction.addEventListener("click", () => {
  window.desktopPet.showPet({
    operatorId: selectedOperatorId,
    actionId: selectedActionId
  });
});

addReminder.addEventListener("click", () => {
  reminderModal.hidden = false;
  reminderDaily.checked = false;
  reminderContent.value = "";
  setDefaultReminderDate();
  reminderContent.focus();
});

closeReminder.addEventListener("click", () => {
  reminderModal.hidden = true;
  closeDateTimePopovers();
});

reminderModal.addEventListener("click", (event) => {
  if (event.target === reminderModal) {
    reminderModal.hidden = true;
    closeDateTimePopovers();
  }
});

reminderDaily.addEventListener("change", () => {
  if (reminderDaily.checked) {
    datePopover.hidden = true;
  }
  updateReminderDateTimeLabels();
});

dateTrigger.addEventListener("click", () => {
  timePopover.hidden = true;
  datePopover.hidden = !datePopover.hidden;
  renderCalendar();
  updateReminderDateTimeLabels();
});

timeTrigger.addEventListener("click", () => {
  datePopover.hidden = true;
  timePopover.hidden = !timePopover.hidden;
  renderTimeOptions();
  updateReminderDateTimeLabels();
});

prevMonth.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1);
  renderCalendar();
});

nextMonth.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1);
  renderCalendar();
});

reminderForm.addEventListener("click", (event) => {
  if (!event.target.closest(".date-time-fields")) {
    closeDateTimePopovers();
  }
});

editReminders.addEventListener("click", () => {
  isEditingReminders = !isEditingReminders;
  selectedReminderIds = new Set();
  renderReminders();
});

deleteReminders.addEventListener("click", () => {
  reminders = reminders.filter((reminder) => !selectedReminderIds.has(reminder.id));
  selectedReminderIds = new Set();
  saveReminders();
  renderReminders();
});

reminderList.addEventListener("change", (event) => {
  const checkbox = event.target.closest("input[data-reminder-id]");
  if (!checkbox) {
    return;
  }

  if (checkbox.checked) {
    selectedReminderIds.add(checkbox.dataset.reminderId);
  } else {
    selectedReminderIds.delete(checkbox.dataset.reminderId);
  }
  renderReminders();
});

reminderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const content = reminderContent.value.trim();
  if (!content) {
    return;
  }

  reminders.unshift({
    id: crypto.randomUUID(),
    date: reminderDate.value || formatDateValue(new Date()),
    time: `${reminderHour.value}:${reminderMinute.value}`,
    daily: reminderDaily.checked,
    content
  });
  saveReminders();
  reminderContent.value = "";
  reminderModal.hidden = true;
  closeDateTimePopovers();
  renderReminders();
  checkTriggeredReminders();
});

hideExpiredToggle.checked = localStorage.getItem(storageKeys.hideExpired) === "true";
hideExpiredToggle.addEventListener("change", () => {
  localStorage.setItem(storageKeys.hideExpired, String(hideExpiredToggle.checked));
  renderReminders();
});

window.desktopPet.onOpenOperatorDetail((selection) => {
  showOperatorDetail(selection.operatorId, selection.actionId);
});

window.desktopPet.getOperators().then((data) => {
  operators = data.operators;
  uiAssets = data.assets || {};
  selectedOperatorId = data.selectedOperatorId || operators[0].id;
  selectedActionId = data.selectedActionId || "relax";
  const contactIcons = [uiAssets.xiaohongshu, uiAssets.gmail, uiAssets.github];
  contactLinks.forEach((link, index) => {
    if (!contactIcons[index]) {
      return;
    }
    link.insertAdjacentHTML("afterbegin", `<img src="${contactIcons[index]}" alt="">`);
  });
  renderCategoryTabs();
  renderOperatorGrid();
  renderDetail();
  renderReminders();
  checkTriggeredReminders();
  setInterval(checkTriggeredReminders, 1000);
  setInterval(tickReminders, 30000);
});
