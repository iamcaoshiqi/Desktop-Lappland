document.addEventListener('pointerdown', () => { document.body.dataset.input = 'pointer'; });
document.addEventListener('keydown', () => { document.body.dataset.input = 'keyboard'; });
const categories = ['全部','先锋','近卫','狙击','重装','医疗','辅助','术士','特种','未分类'];
const storageKeys = { reminders:'desktop-lappland:reminders', hideExpired:'desktop-lappland:hide-expired' };
const $ = selector => document.querySelector(selector);
const views = Object.fromEntries(['home','operator','reminders','settings','focus'].map(name=>[name,$(`#${name}-view`)]));
const navItems = document.querySelectorAll('.nav-item');
const operatorListPage = $('#operator-list-page');
const operatorDetailPage = $('#operator-detail-page');
const operatorSearch = $('#operator-search');
const operatorGrid = $('#operator-grid');
const assetList = $('#asset-list');
const previewVideo = $('#preview-video');
const operatorBanner = $('#operator-banner');
const hideExpiredToggle = $('#hide-expired-toggle');
let operators = [];
let uiAssets = {};
let selectedOperatorId;
let appliedOperatorId = null;
let selectedActionId = 'relax';
let selectedCategory = '全部';
let listMode = 'large';
let reminders = loadJson(storageKeys.reminders, []);
if (!Array.isArray(reminders)) reminders = [];
let editingReminderId = null;
let deletingReminderId = null;
const pendingNotifications = new Set();

function loadJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function formatDateValue(date) { return ReminderModel.dayKey(date); }
function getSelectedOperator() { return operators.find(item=>item.id === selectedOperatorId) || operators[0]; }
function getSelectedAction() { return getSelectedOperator()?.actions.find(item=>item.id===selectedActionId) || getSelectedOperator()?.actions[0]; }
function getAvatarTitle(operator) { return operator.avatarTitle || operator.name; }
function getReminderMeta(item) {
  const target = ReminderModel.targetDate(item);
  return {expired: !item.daily && Boolean(target && target < new Date()),label:item.daily?'每天':item.date===formatDateValue(new Date())?'今天':item.date};
}
function saveReminders() {
  localStorage.setItem(storageKeys.reminders, JSON.stringify(reminders));
  renderReminders();
  renderWorkbenchReminders();
}
function setActiveView(viewName) {
  previewVideo.pause();
  document.body.dataset.view = viewName;
  if (viewName === 'home') renderWorkbench();
  if (viewName === 'reminders') renderReminders();
  navItems.forEach(item => {
    const active = item.dataset.view === (viewName === 'focus' ? 'home' : viewName);
    item.classList.toggle('active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  Object.entries(views).forEach(([name,view])=>view.classList.toggle('view-active',name===viewName));
}
function showOperatorList() {
  setActiveView('operator');
  document.body.classList.remove('detail-visible');
  operatorListPage.hidden = false; operatorDetailPage.hidden = true;
  renderOperatorGrid();
}
function showOperatorDetail(id, actionId='relax') {
  selectedOperatorId=id; selectedActionId=actionId;
  setActiveView('operator');
  document.body.classList.add('detail-visible');
  operatorListPage.hidden=true; operatorDetailPage.hidden=false;
  renderDetail();
  document.querySelector('.detail-scroll').scrollTop=0;
}
function renderCategoryTabs() {
  $('#category-tabs').replaceChildren(...categories.map(category=>{
    const button=document.createElement('button');button.textContent=category;
    button.className='category-tab';button.setAttribute('aria-pressed',String(category===selectedCategory));
    button.addEventListener('click',()=>{selectedCategory=category;renderCategoryTabs();renderOperatorGrid();});return button;
  }));
}
function updateCurrentPetBadges() {
  document.querySelectorAll('.operator-card').forEach(card => {
    const current = card.dataset.operatorId === appliedOperatorId;
    if (current) card.setAttribute('aria-current', 'true');
    else card.removeAttribute('aria-current');
    card.querySelector('.operator-current').hidden = !current;
  });
}
window.desktopPet.onPetSelection(selection => {
  appliedOperatorId = selection.petActive ? selection.operatorId : null;
  updateCurrentPetBadges();
});
function renderOperatorGrid() {
  const keyword=operatorSearch.value.trim().toLowerCase();
  const filtered=operators.filter(op=>(selectedCategory==='全部'||op.category===selectedCategory)&&(!keyword||`${op.name} ${op.id} ${op.subtitle} ${op.avatarSubtitle}`.toLowerCase().includes(keyword)));
  operatorGrid.className=`operator-grid ${listMode}-mode`;
  operatorGrid.replaceChildren();
  if (!filtered.length) {
    const empty=document.createElement('section');empty.className='empty-state wb-panel';
    empty.innerHTML='<h2>没有找到这位干员</h2><p>试试其他名字，或清空当前筛选。你的现有桌宠不会受到影响。</p><button class="wb-button">清空筛选</button>';
    empty.querySelector('button').onclick=()=>{operatorSearch.value='';selectedCategory='全部';renderCategoryTabs();renderOperatorGrid();};
    operatorGrid.append(empty);return;
  }
  for (const op of filtered) {
    const card=document.createElement('button');card.className='operator-card';card.dataset.operatorId=op.id;
    const img=document.createElement('img');img.src=listMode==='avatar'?op.portraitSrc:op.largeSrc;img.alt='';img.loading='lazy';
    const art=document.createElement('span');art.className='operator-art';art.append(img);
    const copy=document.createElement('span');copy.className='operator-copy';
    const title=document.createElement('strong');title.textContent=getAvatarTitle(op);
    copy.append(title);
    if(op.avatarSubtitle){const subtitle=document.createElement('small');subtitle.textContent=op.avatarSubtitle;copy.append(subtitle);}
    card.classList.toggle('artwork-missing',op.artworkMissing);
    if(op.artworkMissing){const note=document.createElement('span');note.className='artwork-note';note.textContent='立绘待补充';copy.append(note);}
    const current = document.createElement('span');
    current.className = 'operator-current';
    current.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>当前桌宠';
    const hint = document.createElement('span');
    hint.className = 'operator-preview-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    card.append(art,copy,current,hint);card.onclick=()=>showOperatorDetail(op.id);operatorGrid.append(card);
  }
  updateCurrentPetBadges();
}
function updatePreview(show=true) {
  const action=getSelectedAction();if (!action) return;
  $('#action-preview').hidden=!show;
  $('#preview-status').textContent='正在加载动作…';$('#preview-retry').hidden=true;
  previewVideo.src=action.src;previewVideo.loop=action.playback==='Loop';
  if (show) previewVideo.play().catch(()=>{});
  document.querySelectorAll('.asset-row').forEach(row=>{const active=row.dataset.actionId===action.id;row.classList.toggle('active',active);row.setAttribute('aria-pressed',String(active));});
}
function renderDetail() {
  const op=getSelectedOperator();if(!op) return;
  $('#detail-name').textContent=getAvatarTitle(op);$('#detail-english').textContent=op.subtitle;
  $('#detail-english').hidden=!op.subtitle;
  $('#detail-skin').textContent=op.avatarSubtitle;
  $('#detail-skin').hidden=!op.avatarSubtitle;
  $('#operator-source').textContent=op.source;
  $('#detail-resource-notice').textContent=op.resourceNotice;
  $('#detail-resource-notice').hidden=!op.resourceNotice;
  operatorBanner.style.backgroundImage=`url("${op.artworkSrc}")`;
  operatorBanner.classList.toggle('full-art',op.id==='lappland');
  assetList.replaceChildren();
  for(const action of [...op.actions].sort((a,b)=>['relax','interact','sit','sleep'].indexOf(a.id)-['relax','interact','sit','sleep'].indexOf(b.id))) {
    const row=document.createElement('button');row.className='asset-row';row.dataset.actionId=action.id;
    const media=document.createElement('img');media.src=action.previewSrc;media.alt='';
    const copy=document.createElement('span');const name=document.createElement('strong');name.textContent=action.id==='relax'?'休闲':action.name;
    const label=document.createElement('small');label.textContent=action.label;copy.append(name,label);row.append(media,copy);
    row.onclick=()=>{selectedActionId=action.id;updatePreview();};assetList.append(row);
  }
  updatePreview(false);
}
previewVideo.addEventListener('loadeddata',()=>{$('#preview-status').textContent=`${getSelectedAction()?.name||''} · 动作预览`;});
previewVideo.addEventListener('error',()=>{$('#action-preview').hidden=false;$('#preview-status').textContent='动作资源加载失败，请重试。';$('#preview-retry').hidden=false;});
$('#preview-retry').onclick=()=>updatePreview();
$('#back-to-list').onclick=showOperatorList;
operatorSearch.addEventListener('input',renderOperatorGrid);
for(const mode of ['large','avatar']) $(`#${mode}-list-mode`).onclick=()=>{listMode=mode;for(const m of ['large','avatar'])$(`#${m}-list-mode`).classList.toggle('active',m===mode);renderOperatorGrid();};
navItems.forEach(item=>item.onclick=()=>item.dataset.view==='operator'?showOperatorList():setActiveView(item.dataset.view));
$('#select-action').onclick=async event=>{
  const button=event.currentTarget;button.disabled=true;button.textContent='正在设置…';
  try{await window.desktopPet.showPet({operatorId:selectedOperatorId,actionId:selectedActionId});workbenchFeedback(getSelectedOperator().resourceNotice ? `已设置桌宠 · ${getSelectedOperator().resourceNotice}` : `${getAvatarTitle(getSelectedOperator())}已设为桌宠`);}
  catch{workbenchFeedback('桌宠启动失败，请重试。');}finally{button.disabled=false;button.textContent='设为桌宠';}
};

function renderReminders() {
  const now=new Date();const today=formatDateValue(now);
  const dailyItems=reminders.filter(item=>item.daily||item.date===today);
  $('#pending-count').textContent=String(dailyItems.filter(item=>!ReminderModel.isCompleted(item,now)).length).padStart(2,'0');
  $('#completed-count').textContent=String(dailyItems.filter(item=>ReminderModel.isCompleted(item,now)).length).padStart(2,'0');
  const visible=reminders.filter(item=>!hideExpiredToggle.checked||!getReminderMeta(item).expired).sort((a,b)=>Number(ReminderModel.isCompleted(a,now))-Number(ReminderModel.isCompleted(b,now))||a.time.localeCompare(b.time));
  const list=$('#reminder-list');list.replaceChildren();
  if(!visible.length){const empty=document.createElement('div');empty.className='empty-state';empty.innerHTML='<h2>今天还没有安排</h2><p>在右侧添加第一条提醒。</p>';list.append(empty);}
  for(const item of visible){
    const done=ReminderModel.isCompleted(item,now);const row=document.createElement('article');row.className=`reminder-item ${done?'done':''}`;
    const toggle=document.createElement('button');toggle.className='completion-toggle';toggle.textContent=done?'✓':'';toggle.setAttribute('aria-label',`${done?'恢复':'完成'} ${item.content}`);toggle.setAttribute('aria-pressed',String(done));
    toggle.onclick=()=>{item.completedOn=done?null:today;saveReminders();};
    const time=document.createElement('strong');time.className='reminder-time';time.textContent=item.time;
    const content=document.createElement('div');content.className='reminder-copy';const title=document.createElement('strong');title.textContent=item.content;const note=document.createElement('small');note.textContent=item.note||(!item.daily?getReminderMeta(item).label:'');content.append(title,note);
    const badge=document.createElement('span');badge.className='badge';badge.textContent=done?'已完成':getReminderMeta(item).expired?'已到期':item.daily?'每天':'单次';
    const edit=document.createElement('button');edit.className='wb-link';edit.textContent='编辑';edit.onclick=()=>editReminder(item);
    const remove=document.createElement('button');remove.className='wb-link danger';remove.textContent='删除';remove.onclick=()=>{deletingReminderId=item.id;$('#delete-reminder-description').textContent=`“${item.content}”将被删除${item.daily?'，之后不会再每日提醒':''}。`;$('#delete-reminder-dialog').showModal();};
    row.append(toggle,time,content,badge,edit,remove);list.append(row);
  }
}
function clearReminderErrors(){for(const field of ['content','time','date']){$(`#reminder-${field}-error`).textContent='';$(`#reminder-${field}`).removeAttribute('aria-invalid');}}
function resetReminderForm(){
  editingReminderId=null;$('#reminder-form').reset();clearReminderErrors();
  const next=new Date(Date.now()+3600000);$('#reminder-date').value=formatDateValue(next);$('#reminder-time').value=`${String(next.getHours()).padStart(2,'0')}:${String(next.getMinutes()).padStart(2,'0')}`;
  $('#reminder-date-field').hidden=false;$('#reminder-form-title').textContent='新增事项';$('#save-reminder').textContent='添加提醒';$('#cancel-reminder-edit').hidden=true;
}
function editReminder(item){
  editingReminderId=item.id;clearReminderErrors();$('#reminder-content').value=item.content;$('#reminder-note').value=item.note||'';$('#reminder-time').value=item.time;$('#reminder-date').value=item.date;
  $('#reminder-repeat').value=item.daily?'daily':'once';$('#reminder-date-field').hidden=item.daily;$('#reminder-form-title').textContent='编辑事项';$('#save-reminder').textContent='保存修改';$('#cancel-reminder-edit').hidden=false;$('#reminder-content').focus();
}
$('#reminder-repeat').onchange=()=>{$('#reminder-date-field').hidden=$('#reminder-repeat').value==='daily';};
$('#cancel-reminder-edit').onclick=resetReminderForm;
$('#reminder-form').onsubmit=event=>{
  event.preventDefault();clearReminderErrors();
  const old=reminders.find(item=>item.id===editingReminderId);
  const item={...old,id:old?.id||crypto.randomUUID(),content:$('#reminder-content').value.trim(),note:$('#reminder-note').value.trim(),date:$('#reminder-date').value,time:$('#reminder-time').value,daily:$('#reminder-repeat').value==='daily'};
  const errors=ReminderModel.validateReminder(item);
  // Editing the text of an existing past reminder does not reschedule it.
  if(old && old.date===item.date && old.time===item.time && old.daily===item.daily && ReminderModel.targetDate(item)) delete errors.date;
  for(const [field,message] of Object.entries(errors)){$(`#reminder-${field}-error`).textContent=message;$(`#reminder-${field}`).setAttribute('aria-invalid','true');}
  if(Object.keys(errors).length){$(`#reminder-${Object.keys(errors)[0]}`).focus();return;}
  if(old && (old.date!==item.date||old.time!==item.time||old.daily!==item.daily)){delete item.notifiedOn;delete item.completedOn;}
  if(old)reminders=reminders.map(r=>r.id===old.id?item:r);else reminders.push(item);
  saveReminders();resetReminderForm();workbenchFeedback(old?'提醒已更新':'提醒已添加');
};
$('#delete-reminder-dialog form').addEventListener('submit',event=>{
  if(event.submitter?.value==='delete'){
    reminders=reminders.filter(item=>item.id!==deletingReminderId);if(editingReminderId===deletingReminderId)resetReminderForm();saveReminders();workbenchFeedback('提醒已删除');
  }deletingReminderId=null;
});
async function checkTriggeredReminders(){
  const now=new Date();
  for(const item of reminders){
    if(pendingNotifications.has(item.id)||!ReminderModel.isDue(item,now))continue;
    pendingNotifications.add(item.id);
    try{await window.desktopPet.showReminder({operatorId:selectedOperatorId||operators[0]?.id,actionId:selectedActionId,content:item.content,time:item.time});item.notifiedOn=item.daily?formatDateValue(now):'once';saveReminders();}
    catch{workbenchFeedback('提醒暂时无法显示，请检查桌宠资源。');}
    finally{pendingNotifications.delete(item.id);}
  }
}
hideExpiredToggle.checked=localStorage.getItem(storageKeys.hideExpired)==='true';
hideExpiredToggle.onchange=()=>{localStorage.setItem(storageKeys.hideExpired,String(hideExpiredToggle.checked));renderReminders();};
$('#about-open').onclick=()=>$('#about-dialog').showModal();
window.desktopPet.onOpenOperatorDetail(selection=>showOperatorDetail(selection.operatorId,selection.actionId));
window.desktopPet.onOpenReminders(()=>setActiveView('reminders'));
resetReminderForm();
window.desktopPet.getOperators().then(data=>{
  appliedOperatorId = data.petActive ? data.selectedOperatorId : null;
  operators=data.operators;uiAssets=data.assets||{};selectedOperatorId=data.selectedOperatorId;selectedActionId=data.selectedActionId||'relax';
  renderCategoryTabs();renderOperatorGrid();renderWorkbench();renderReminders();
  checkTriggeredReminders();setInterval(checkTriggeredReminders,1000);setInterval(renderReminders,30000);
}).catch(()=>workbenchFeedback('干员资源加载失败，请重新打开主面板。'));
