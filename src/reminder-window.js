const {BrowserWindow, ipcMain, screen} = require('electron');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {placeReminderBubble} = require('./reminder-placement');

function createReminderWindow({getPetWindow, getAlwaysOnTop, preload}) {
  let window;
  let loading;
  let active;
  let trackedPet;
  let petBody;
  let hideTimer;
  let deliveryTimer;
  const queue = [];

  function position() {
    const pet = getPetWindow();
    if (!active || !window || window.isDestroyed() || !pet || pet.isDestroyed() || !petBody) return;
    const petWindow = pet.getBounds();
    const visual = {
      x:Math.round(petWindow.x+petBody.left),y:Math.round(petWindow.y+petBody.top),
      width:Math.max(1,Math.round(petBody.width)),height:Math.max(1,Math.round(petBody.height))
    };
    const {workArea} = screen.getDisplayMatching(visual);
    const {side,...bounds} = placeReminderBubble(visual,{width:336,height:active.height || 180},workArea);
    const previous = window.getBounds();
    if (Object.keys(bounds).some(key => bounds[key] !== previous[key])) window.setBounds(bounds,false);
  }

  async function refreshPetBounds() {
    const pet = getPetWindow();
    if (!pet || pet.isDestroyed()) throw new Error('Desktop pet window is unavailable');
    if (pet.webContents.isLoading()) {
      await new Promise((resolve,reject) => {
        const cleanup = () => {
          clearTimeout(timer);
          pet.webContents.removeListener('did-finish-load',loaded);
          pet.webContents.removeListener('did-fail-load',failed);
        };
        const loaded = () => {cleanup();resolve();};
        const failed = () => {cleanup();reject(new Error('Desktop pet failed to load'));};
        const timer = setTimeout(failed,5000);
        pet.webContents.once('did-finish-load',loaded);
        pet.webContents.once('did-fail-load',failed);
      });
    }
    petBody = await pet.webContents.executeJavaScript('getPetBodyBounds()');
    position();
  }

  function dismiss() {
    clearTimeout(hideTimer);
    clearTimeout(deliveryTimer);
    if (window && !window.isDestroyed()) window.hide();
    if (active && !active.shown) active.reject(new Error('Reminder closed before display'));
    active = null;
    showNext();
  }

  function cancelAll() {
    for (const pending of queue.splice(0)) pending.reject(new Error('Desktop pet closed'));
    dismiss();
  }

  const resized = () => refreshPetBounds().catch(() => {});
  function trackPet(pet) {
    if (trackedPet === pet) return;
    if (trackedPet) {
      trackedPet.removeListener('move',position);
      trackedPet.removeListener('resize',resized);
      trackedPet.removeListener('closed',cancelAll);
    }
    trackedPet = pet;
    pet.on('move',position);
    pet.on('resize',resized);
    pet.on('closed',cancelAll);
  }

  function ensureWindow() {
    if (window && !window.isDestroyed()) return loading;
    window = new BrowserWindow({
      title:'Lappy Reminder',width:336,height:180,show:false,frame:false,transparent:true,
      resizable:false,hasShadow:false,skipTaskbar:true,alwaysOnTop:getAlwaysOnTop(),
      ...(process.platform === 'darwin' ? {vibrancy:'popover',visualEffectState:'active',roundedCorners:true} : {}),
      webPreferences:{preload,backgroundThrottling:false}
    });
    window.setAlwaysOnTop(getAlwaysOnTop(),'floating');
    loading = window.loadFile(path.join(__dirname,'pet/reminder.html'));
    return loading;
  }

  async function showNext() {
    if (active || !queue.length) return;
    const request = queue.shift();
    active = request;
    try {
      const pet = getPetWindow();
      if (!pet || pet.isDestroyed()) throw new Error('Desktop pet window is unavailable');
      trackPet(pet);
      await Promise.all([ensureWindow(),refreshPetBounds()]);
      if (active !== request) return;
      deliveryTimer = setTimeout(() => {
        request.reject(new Error('Reminder display timed out'));
        dismiss();
      },5000);
      window.webContents.send('pet:reminder',{...request.reminder,requestId:request.id});
    } catch (error) {
      request.reject(error);
      if (active === request) dismiss();
    }
  }

  ipcMain.handle('reminder:resize',(event,{requestId,height}) => {
    if (!window || event.sender !== window.webContents || !active || active.id !== requestId || !Number.isFinite(height)) return;
    active.height = Math.max(100,Math.ceil(height));
    position();
    window.showInactive();
    if (!active.shown) {
      active.shown = true;
      clearTimeout(deliveryTimer);
      active.resolve();
      hideTimer = setTimeout(dismiss,10000);
    }
  });
  const close = event => {
    if (window && event.sender === window.webContents) dismiss();
  };
  const updateBody = (event,bounds) => {
    const pet = getPetWindow();
    if (pet && event.sender === pet.webContents && ['left','top','width','height'].every(key => Number.isFinite(bounds?.[key]))) {
      petBody = bounds;
      position();
    }
  };
  ipcMain.on('reminder:close',close);
  ipcMain.on('pet:body-bounds',updateBody);
  screen.on('display-metrics-changed',position);
  screen.on('display-removed',position);

  return {
    show(reminder) {
      return new Promise((resolve,reject) => {
        queue.push({id:randomUUID(),reminder,resolve,reject});
        showNext();
      });
    },
    setAlwaysOnTop(enabled) {
      if (window && !window.isDestroyed()) window.setAlwaysOnTop(enabled,'floating');
    },
    destroy() {
      cancelAll();
      if (window && !window.isDestroyed()) window.destroy();
      if (trackedPet) {
        trackedPet.removeListener('move',position);
        trackedPet.removeListener('resize',resized);
        trackedPet.removeListener('closed',cancelAll);
      }
      ipcMain.removeHandler('reminder:resize');
      ipcMain.removeListener('reminder:close',close);
      ipcMain.removeListener('pet:body-bounds',updateBody);
      screen.removeListener('display-metrics-changed',position);
      screen.removeListener('display-removed',position);
    }
  };
}

module.exports = {createReminderWindow};
