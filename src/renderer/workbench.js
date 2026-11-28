const appearanceQuery = matchMedia('(prefers-color-scheme: dark)');
const appearanceKey = 'desktop-lappland:appearance';
let appearance = localStorage.getItem(appearanceKey) || 'system';
const homeOperatorKey = 'desktop-lappland:home-operator';
let homeOperatorId = localStorage.getItem(homeOperatorKey) || 'lappland';
let feedbackTimeout;
const focusSaved = loadJson('desktop-lappland:focus', {});
let focusTimer = new FocusTimer(1500, focusSaved.timer);
let focusTotals = focusSaved.totals || {};
let focusGoal = Number(focusSaved.goal) || 3;

function applyAppearance() {
  const dark = appearance === 'dark' || (appearance === 'system' && appearanceQuery.matches);
  document.documentElement.dataset.appearance = dark ? 'dark' : 'light';
  document.querySelectorAll('[data-theme-choice]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === appearance));
  });
}
document.querySelectorAll('[data-theme-choice]').forEach(button => button.addEventListener('click', () => {
  appearance = button.dataset.themeChoice;
  localStorage.setItem(appearanceKey, appearance);
  applyAppearance();
  window.desktopPet.setPreferences({appearance}).catch(() => workbenchFeedback('外观偏好保存失败，请重试。'));
}));
appearanceQuery.addEventListener('change', applyAppearance);
applyAppearance();
function syncPreferences(preferences) {
  appearance = preferences.appearance;
  localStorage.setItem(appearanceKey, appearance);
  applyAppearance();
  document.querySelector('#settings-top').checked = preferences.petAlwaysOnTop;
}
window.desktopPet.onPreferences(syncPreferences);
window.desktopPet.getPreferences().then(async preferences => {
  const previous = localStorage.getItem(appearanceKey);
  if (!preferences.hasSavedPreferences && ['system','light','dark'].includes(previous)) {
    preferences = await window.desktopPet.setPreferences({appearance:previous});
  }
  syncPreferences(preferences);
}).catch(() => workbenchFeedback('无法读取外观偏好。'));
document.querySelector('#settings-top').addEventListener('change', async event => {
  try { await window.desktopPet.setPreferences({petAlwaysOnTop:event.target.checked}); }
  catch { event.target.checked = !event.target.checked; workbenchFeedback('置顶设置保存失败，请重试。'); }
});

const sidebarToggle = document.querySelector('#sidebar-toggle');
function applySidebar(collapsed) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  document.querySelector('#settings-sidebar').checked = collapsed;
  sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  sidebarToggle.setAttribute('aria-label', collapsed ? '展开侧栏' : '收起侧栏');
  document.querySelectorAll('.nav-item').forEach(button => button.setAttribute('aria-label', button.textContent.trim()));
}
applySidebar(localStorage.getItem('desktop-lappland:sidebar-collapsed') === 'true');
sidebarToggle.addEventListener('click', () => {
  const collapsed = !document.body.classList.contains('sidebar-collapsed');
  applySidebar(collapsed);
  localStorage.setItem('desktop-lappland:sidebar-collapsed', String(collapsed));
});

document.querySelector('#settings-sidebar').addEventListener('change', event => {
  applySidebar(event.target.checked);
  localStorage.setItem('desktop-lappland:sidebar-collapsed', String(event.target.checked));
});

function workbenchFeedback(message) {
  const feedback = document.querySelector('#workbench-feedback');
  feedback.textContent = message;
  feedback.hidden = false;
  clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => { feedback.hidden = true; }, 5000);
}
function homeOperator() {
  return resolveHomeOperator(operators, homeOperatorId);
}
function renderWorkbenchReminders() {
  const today = formatDateValue(new Date());
  const list = reminders.filter(item => (item.daily || item.date === today) && !ReminderModel.isCompleted(item))
    .filter(item => !hideExpiredToggle.checked || !getReminderMeta(item).expired)
    .sort((a, b) => a.time.localeCompare(b.time)).slice(0, 2);
  const container = document.querySelector('#home-reminders');
  container.replaceChildren();
  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'wb-muted today-empty';
    empty.textContent = '今天暂无提醒，安心做自己的事。';
    container.append(empty);
  }
  for (const reminder of list) {
    const row = document.createElement('div');
    row.className = 'today-row';
    const time = document.createElement('time');
    time.textContent = reminder.time;
    const detail = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = reminder.content;
    const note = document.createElement('small');
    note.textContent = reminder.daily ? '每日提醒' : (getReminderMeta(reminder).expired ? '已到期' : '今日提醒');
    detail.append(title, note);
    row.append(time, detail);
    container.append(row);
  }
}
function renderWorkbench() {
  const hour = new Date().getHours();
  document.querySelector('#home-greeting').textContent = hour < 12 ? '早上好，' : hour < 18 ? '下午好，' : '晚上好，';
  const operator = homeOperator();
  if (!operator) return;
  homeOperatorId = operator.id;
  localStorage.setItem(homeOperatorKey, homeOperatorId);
  document.querySelector('.home-art').style.setProperty('--operator-artwork', `url("${operator.artworkSrc}")`);
  document.querySelector('.home-art').classList.toggle('artwork-missing', operator.artworkMissing);
  const notice = document.querySelector('#home-resource-notice');
  notice.textContent = operator.resourceNotice;
  notice.hidden = !operator.resourceNotice;
  document.querySelector('#home-name').textContent = getAvatarTitle(operator);
  document.querySelector('#home-english').textContent = operator.subtitle;
  document.querySelector('#home-quote').textContent = operator.id === 'lappland'
    ? '哟，博士。\n就算我把武器带进这里，你也会原谅我的对吧。' : `${getAvatarTitle(operator)}，准备好陪伴博士。`;
  const portraits = document.querySelector('#home-portraits');
  portraits.replaceChildren();
  const choices = getHomeQuickChoices(operators, operator.id);
  for (const item of choices) {
    const button = document.createElement('button');
    button.className = 'home-portrait';
    button.dataset.operatorId = item.id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(item.id === operator.id));
    button.setAttribute('aria-label', [getAvatarTitle(item), item.avatarSubtitle].filter(Boolean).join(' · '));
    button.tabIndex = item.id === operator.id ? 0 : -1;
    const img = document.createElement('img');
    img.src = item.portraitSrc;
    img.alt = '';
    const avatar = document.createElement('span');
    avatar.className = 'home-avatar';
    const check = document.createElement('span');
    check.className = 'home-avatar-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="m3 8 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    avatar.append(img, check);
    const label = document.createElement('span');
    label.className = 'home-portrait-label';
    label.textContent = getAvatarTitle(item);
    button.append(avatar, label);
    button.addEventListener('click', () => {
      homeOperatorId = item.id;
      renderWorkbench();
      document.querySelector(`.home-portrait[data-operator-id="${item.id}"]`).focus();
    });
    portraits.append(button);
  }
  document.querySelector('#home-show-pet').disabled = false;
  renderWorkbenchReminders();
}
const homePicker = document.querySelector('#home-picker');
const homePickerSearch = document.querySelector('#home-picker-search');
function renderHomePicker() {
  const keyword = homePickerSearch.value.trim().toLowerCase();
  const matches = operators.filter(operator => `${operator.name} ${operator.subtitle} ${operator.avatarSubtitle} ${operator.id}`.toLowerCase().includes(keyword));
  const options = document.querySelector('#home-picker-options');
  options.replaceChildren();
  for (const operator of matches) {
    const button = document.createElement('button');
    button.className = 'home-picker-choice';
    button.setAttribute('aria-pressed', String(operator.id === homeOperatorId));
    const img = document.createElement('img');
    img.src = operator.portraitSrc;
    img.alt = '';
    const label = document.createElement('span');
    label.textContent = getAvatarTitle(operator);
    button.append(img, label);
    if (operator.avatarSubtitle) {
      const skin = document.createElement('small');
      skin.textContent = operator.avatarSubtitle;
      button.append(skin);
    }
    button.addEventListener('click', () => {
      homeOperatorId = operator.id;
      renderWorkbench();
      homePicker.close('selected');
    });
    options.append(button);
  }
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'home-picker-empty';
    empty.textContent = '没有找到这位干员';
    options.append(empty);
  }
  document.querySelector('#home-picker-status').textContent = `找到 ${matches.length} 位干员`;
}
function positionHomePicker() {
  const anchor = document.querySelector('#home-portraits').closest('.wb-panel').getBoundingClientRect();
  homePicker.style.width = `${Math.min(440, anchor.width)}px`;
  homePicker.style.left = `${Math.max(16, Math.min(anchor.left, innerWidth - homePicker.offsetWidth - 16))}px`;
  homePicker.style.top = `${Math.max(16, anchor.top - homePicker.offsetHeight - 12)}px`;
}
document.querySelector('#home-browse').addEventListener('click', () => {
  homePickerSearch.value = '';
  renderHomePicker();
  homePicker.returnValue = '';
  homePicker.showModal();
  positionHomePicker();
  document.querySelector('#home-browse').setAttribute('aria-expanded', 'true');
  homePickerSearch.focus();
});
homePickerSearch.addEventListener('input', renderHomePicker);
// Search inputs otherwise consume the first Escape to clear their query.
homePicker.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  homePicker.close();
});
document.querySelector('#home-picker-close').addEventListener('click', () => homePicker.close());
homePicker.addEventListener('close', () => {
  const browse = document.querySelector('#home-browse');
  browse.setAttribute('aria-expanded', 'false');
  const target = homePicker.returnValue === 'selected'
    ? document.querySelector('.home-portrait[aria-checked="true"]') : browse;
  target.focus();
});
homePicker.addEventListener('click', event => {
  const rect = homePicker.getBoundingClientRect();
  if (event.target === homePicker && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) homePicker.close();
});
window.addEventListener('resize', () => { if (homePicker.open) positionHomePicker(); });
document.querySelector('#home-portraits').addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const buttons = [...document.querySelectorAll('.home-portrait')];
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  buttons[next].click();
});
document.querySelector('#home-all-reminders').addEventListener('click', () => setActiveView('reminders'));
document.querySelector('#home-detail').addEventListener('click', () => {
  if (homeOperator()) showOperatorDetail(homeOperator().id, 'relax');
});
document.querySelector('#home-show-pet').addEventListener('click', async event => {
  const operator = homeOperator();
  if (!operator) return;
  const button = event.currentTarget;
  button.disabled = true;
  button.textContent = '正在设置…';
  try {
    await window.desktopPet.showPet({ operatorId: operator.id, actionId: 'relax' });
    workbenchFeedback(operator.resourceNotice ? `已设置桌宠 · ${operator.resourceNotice}` : `${getAvatarTitle(operator)}已设为桌宠`);
  } catch {
    workbenchFeedback('桌宠启动失败，请重试。');
  } finally { button.disabled = false; button.textContent = '设为桌宠'; }
});
hideExpiredToggle.addEventListener('change', renderWorkbenchReminders);

function saveFocus() {
  localStorage.setItem('desktop-lappland:focus', JSON.stringify({ timer: focusTimer, totals: focusTotals, goal: focusGoal }));
}
function creditFocus(seconds) {
  const day = formatDateValue(new Date());
  focusTotals = { [day]: (Number(focusTotals[day]) || 0) + seconds };
  saveFocus();
}
function renderFocus() {
  const completed = focusTimer.finish();
  if (completed) {
    creditFocus(completed);
    workbenchFeedback('本次专注已完成，休息一下吧。');
  }
  const remaining = focusTimer.remaining();
  const progress = Math.round((1 - remaining / focusTimer.duration) * 100);
  document.querySelectorAll('.focus-ring').forEach(ring => {
    ring.style.setProperty('--focus-progress', `${progress}%`);
    ring.setAttribute('aria-valuenow', String(progress));
    ring.setAttribute('aria-valuetext', `${progress}%，${{ ready: '准备开始', running: '专注中', paused: '已暂停', finished: '已完成' }[focusTimer.status]}`);
  });
  document.querySelector('#focus-clock').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  const status = focusTimer.status;
  document.querySelector('#focus-status').textContent = { ready: '准备开始', running: '专注中', paused: '已暂停', finished: '已完成' }[status];
  document.querySelector('#focus-start').textContent = { ready: '开始专注', running: '暂停', paused: '继续专注', finished: '再次开始' }[status];
  document.querySelector('#focus-end').hidden = status !== 'running' && status !== 'paused';
  document.querySelector('#focus-settings').textContent = ['running','paused'].includes(status) ? '查看专注' : '设置时长';
  renderFocusPage();
  document.querySelector('#home-focus-goal').textContent = focusGoal;
  document.querySelector('#focus-total').textContent = ((Number(focusTotals[formatDateValue(new Date())]) || 0) / 3600).toFixed(1).replace(/\.0$/, '');
}
document.querySelector('#focus-start').addEventListener('click', () => {
  renderFocus();
  if (focusTimer.status === 'running') focusTimer.pause();
  else focusTimer.start();
  saveFocus();
  renderFocus();
});
document.querySelector('#focus-settings').addEventListener('click', () => {
  setActiveView('focus');
  renderFocusPage();
});
const endDialog = document.querySelector('#focus-end-dialog');
document.querySelector('#focus-end').addEventListener('click', () => endDialog.showModal());
endDialog.addEventListener('close', () => {
  if (endDialog.returnValue !== 'end') return;
  renderFocus();
  creditFocus(focusTimer.end());
  renderFocus();
  workbenchFeedback('已结束本次专注');
});
setActiveView('home');
renderFocus();
setInterval(renderFocus, 1000);
setInterval(renderWorkbenchReminders, 30000);

function renderFocusPage() {
  const active = ['running','paused'].includes(focusTimer.status);
  document.querySelector('#focus-page-clock').textContent = document.querySelector('#focus-clock').textContent;
  document.querySelector('#focus-page-status').textContent = {ready:'本次时长',running:'剩余时间',paused:'已暂停',finished:'已完成'}[focusTimer.status];
  document.querySelector('#focus-page-title').textContent = active ? `${getAvatarTitle(homeOperator() || {name:'干员'})}正在陪伴你` : focusTimer.status === 'finished' ? '本次专注已完成' : '开始一段专注';
  document.querySelector('#focus-page-fields').hidden = active;
  document.querySelector('#focus-page-hint').hidden = !active;
  document.querySelector('#focus-page-end').hidden = !active;
  document.querySelector('#focus-page-start').textContent = document.querySelector('#focus-start').textContent;
  document.querySelector('#focus-goal-caption').textContent = `今日目标 ${focusGoal} 小时`;
  document.querySelector('#focus-goal').value = String(focusGoal);
  const duration = document.querySelector('#focus-duration');
  const minutes = String(focusTimer.duration / 60);
  if (![...duration.options].some(option => option.value === minutes)) duration.add(new Option(`${minutes} 分钟`, minutes));
  duration.value = minutes;
}
document.querySelector('#focus-page-start').addEventListener('click', () => document.querySelector('#focus-start').click());
document.querySelector('#focus-page-end').addEventListener('click', () => endDialog.showModal());
document.querySelector('#focus-duration').addEventListener('change', event => {
  focusTimer = new FocusTimer(Number(event.target.value) * 60); saveFocus(); renderFocus();
});
document.querySelector('#focus-goal').addEventListener('change', event => {
  focusGoal = Number(event.target.value); saveFocus(); renderFocus();
});

document.querySelector('#focus-back').addEventListener('click', () => {
  setActiveView('home');
  document.querySelector('#focus-settings').focus();
});
