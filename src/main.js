const { app, BrowserWindow, ipcMain, screen, Menu, Tray, nativeTheme } = require("electron");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const logDir = path.join(os.homedir(), "Library", "Logs", "Desktop Lappland");
const logFile = path.join(logDir, "main.log");

function writeLog(message, details) {
  try {
    fs.mkdirSync(logDir, { recursive: true });
    const suffix = details === undefined ? "" : ` ${typeof details === "string" ? details : JSON.stringify(details)}`;
    fs.appendFileSync(logFile, `[${new Date().toISOString()}] ${message}${suffix}\n`);
  } catch {
    // Logging must never prevent app launch.
  }
}

writeLog("main:start", {
  packaged: app.isPackaged,
  argv: process.argv,
  resourcesPath: process.resourcesPath
});

process.on("uncaughtException", (error) => {
  writeLog("process:uncaughtException", error.stack || error.message);
});

process.on("unhandledRejection", (reason) => {
  writeLog("process:unhandledRejection", reason && reason.stack ? reason.stack : String(reason));
});

function getResourceDir(...segments) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "app.asar.unpacked", "资源", ...segments);
  }

  return path.join(__dirname, "..", "资源", ...segments);
}

const actionPresets = [
  { id: "relax", name: "待机", label: "Relax", playback: "Loop" },
  { id: "sit", name: "坐下", label: "Sit", playback: "Loop" },
  { id: "sleep", name: "睡觉", label: "Sleep", playback: "Loop" },
  { id: "interact", name: "互动", label: "Interact", playback: "2.53S" }
];

function getOperatorActions(filePrefix, playbackByActionId = {}) {
  return actionPresets.map((action) => ({
    ...action,
    playback: playbackByActionId[action.id] || action.playback,
    file: `${filePrefix}-${action.label}-x1.webm`
  }));
}

const operators = [
  {
    id: "lappland-decadenza",
    name: "荒芜拉普兰德",
    subtitle: "Lappland the Decadenza",
    avatarTitle: "荒芜拉普兰德",
    avatarSubtitle: "",
    category: "术士",
    source: "Resources from PRTS.WIKI",
    theme: "#7a1111",
    themeSoft: "rgba(122, 17, 17, 0.14)",
    assetDir: getResourceDir("Lappland the Decadenza"),
    portraitFile: path.join("UI", "头像", "头像-荒芜拉普兰德.png"),
    largeFile: path.join("UI", "大图", "大图样式-荒芜拉普兰德.png"),
    bannerFile: path.join("UI", "详情", "详情-荒芜拉普兰德.png"),
    actions: getOperatorActions("荒芜拉普兰德-默认-基建")
  },
  {
    id: "lappland-humble",
    name: "荒芜拉普兰德 无序的谦卑 VER.",
    subtitle: "无序的谦卑 VER.",
    avatarTitle: "荒芜拉普兰德",
    avatarSubtitle: "无序的谦卑 VER.",
    category: "术士",
    source: "Resources from PRTS.WIKI",
    theme: "#755a80",
    themeSoft: "rgba(117, 90, 128, 0.18)",
    assetDir: getResourceDir("Lappland the Decadenza-skin"),
    portraitFile: path.join("UI", "头像", "头像-荒芜拉普兰德-skin.png"),
    largeFile: path.join("UI", "大图", "大图样式-荒芜拉普兰德-无序的谦卑VER. .png"),
    bannerFile: path.join("UI", "详情", "详情-荒芜拉普兰德-skin.png"),
    actions: getOperatorActions("荒芜拉普兰德-无序的谦卑-基建")
  },
  {
    id: "lappland",
    name: "拉普兰德",
    subtitle: "Lappland",
    avatarTitle: "拉普兰德",
    avatarSubtitle: "",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#444444",
    themeSoft: "rgba(68, 68, 68, 0.14)",
    assetDir: getResourceDir("Lappland"),
    portraitFile: path.join("UI", "头像", "头像-拉普兰德.png"),
    largeFile: path.join("UI", "大图", "大图样式-拉普兰德.png"),
    bannerFile: path.join("UI", "详情", "详情-拉普兰德.png"),
    actions: getOperatorActions("拉普兰德-默认-基建", { interact: "1.00S" })
  },
  {
    id: "lappland-elegant-omen",
    name: "拉普兰德 典雅噩兆 VER.",
    subtitle: "典雅噩兆 VER.",
    avatarTitle: "拉普兰德",
    avatarSubtitle: "典雅噩兆 VER.",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#2D055A",
    themeSoft: "rgba(45, 5, 90, 0.16)",
    assetDir: getResourceDir("Lappland-skin"),
    portraitFile: path.join("UI", "头像", "头像-拉普兰德-skin.png"),
    largeFile: path.join("UI", "大图", "大图样式-拉普兰德-典雅鹅爪 VER..png"),
    bannerFile: path.join("UI", "详情", "详情-拉普兰德-skin.png"),
    actions: getOperatorActions("拉普兰德-典雅噩兆-基建", { interact: "3.00S" })
  },
  {
    id: "shu",
    name: "黍",
    subtitle: "Shu",
    avatarTitle: "黍",
    avatarSubtitle: "",
    category: "重装",
    source: "Resources from PRTS.WIKI",
    theme: "#815A00",
    themeSoft: "rgba(129, 90, 0, 0.16)",
    assetDir: getResourceDir("Shu"),
    portraitFile: path.join("UI", "头像", "头像-黍.png"),
    largeFile: path.join("UI", "大图", "大图样式-黍.png"),
    bannerFile: path.join("UI", "详情", "详情-黍.png"),
    actions: getOperatorActions("黍-默认-基建", { interact: "4.50S" })
  },
  {
    id: "deepcolor",
    name: "深海色",
    subtitle: "Deepcolor",
    avatarTitle: "深海色",
    avatarSubtitle: "",
    category: "辅助",
    source: "Resources from PRTS.WIKI",
    theme: "rgba(100, 36, 114, 0.81)",
    themeSoft: "rgba(100, 36, 114, 0.14)",
    assetDir: getResourceDir("Deepcolor"),
    portraitFile: path.join("UI", "头像", "头像-深海色.png"),
    largeFile: path.join("UI", "大图", "大图样式-深海色.png"),
    bannerFile: path.join("UI", "详情", "详情-深海色.png"),
    actions: getOperatorActions("深海色-默认-基建", { interact: "1.00S" })
  },
  {
    id: "ptilopsis",
    name: "白面鸮",
    subtitle: "Ptilopsis",
    avatarTitle: "白面鸮",
    avatarSubtitle: "",
    category: "医疗",
    source: "Resources from PRTS.WIKI",
    theme: "#16507A",
    themeSoft: "rgba(22, 80, 122, 0.14)",
    assetDir: getResourceDir("Ptilopsis"),
    portraitFile: path.join("UI", "头像", "头像-白面鸮.png"),
    largeFile: path.join("UI", "大图", "大图样式-白面鸮.png"),
    bannerFile: path.join("UI", "详情", "详情-白面鸮.png"),
    actions: getOperatorActions("白面鸮-默认-基建", { interact: "1.00S" })
  },
  {
    id: "wisadel",
    name: "维什戴尔",
    subtitle: "Wis'adel",
    avatarTitle: "维什戴尔",
    avatarSubtitle: "",
    category: "狙击",
    source: "Resources from PRTS.WIKI",
    theme: "#B00B0B",
    themeSoft: "rgba(176, 11, 11, 0.14)",
    assetDir: getResourceDir("Wis‘adel"),
    portraitFile: path.join("UI", "头像", "头像-维什戴尔.png"),
    largeFile: path.join("UI", "大图", "大图样式-维什戴尔.png"),
    bannerFile: path.join("UI", "详情", "详情-维什戴尔.png"),
    actions: getOperatorActions("维什戴尔-默认-基建", { interact: "4.30S" })
  },
  {
    id: "ulpianus",
    name: "乌尔比安",
    subtitle: "Ulpianus",
    avatarTitle: "乌尔比安",
    avatarSubtitle: "",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#002561",
    themeSoft: "rgba(0, 37, 97, 0.14)",
    assetDir: getResourceDir("Ulpianus"),
    portraitFile: path.join("UI", "头像", "头像-乌尔比安.png"),
    largeFile: path.join("UI", "大图", "大图样式-乌尔比安.png"),
    bannerFile: path.join("UI", "详情", "详情-乌尔比安.png"),
    actions: getOperatorActions("乌尔比安-默认-基建")
  },
  {
    id: "zuo-le",
    name: "左乐",
    subtitle: "Zuo Le",
    avatarTitle: "左乐",
    avatarSubtitle: "",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#FF4141",
    themeSoft: "rgba(255, 65, 65, 0.14)",
    assetDir: getResourceDir("Zuo Le"),
    portraitFile: path.join("UI", "头像", "头像-左乐.png"),
    largeFile: path.join("UI", "大图", "大图样式-左乐.png"),
    bannerFile: path.join("UI", "详情", "详情-左乐.png"),
    actions: getOperatorActions("左乐-默认-基建", { interact: "2.81S" })
  }
];

let managerWindow;
let petWindow;
let petMenuWindow;
let tray;
let selectedOperatorId = operators[0].id;
let selectedActionId = "relax";
const preferencesPath = path.join(app.getPath("userData"), "appearance.json");
let hasSavedPreferences = false;
let appPreferences = { appearance: "system", petAlwaysOnTop: true };
try {
  const saved = JSON.parse(fs.readFileSync(preferencesPath, "utf8"));
  hasSavedPreferences = true;
  if (["system", "light", "dark"].includes(saved.appearance)) appPreferences.appearance = saved.appearance;
  if (typeof saved.petAlwaysOnTop === "boolean") appPreferences.petAlwaysOnTop = saved.petAlwaysOnTop;
} catch { /* First launch or unreadable preferences: use defaults. */ }
nativeTheme.themeSource = appPreferences.appearance;
let petAlwaysOnTop = appPreferences.petAlwaysOnTop;
function preferencesSnapshot() {
  return { ...appPreferences, hasSavedPreferences, resolvedAppearance: nativeTheme.shouldUseDarkColors ? "dark" : "light" };
}
function broadcastPreferences() {
  for (const win of BrowserWindow.getAllWindows()) win.webContents.send("app:preferences", preferencesSnapshot());
}
function saveAppPreferences(update) {
  const next = { ...appPreferences };
  if (["system", "light", "dark"].includes(update?.appearance)) next.appearance = update.appearance;
  if (typeof update?.petAlwaysOnTop === "boolean") next.petAlwaysOnTop = update.petAlwaysOnTop;
  fs.mkdirSync(path.dirname(preferencesPath), { recursive: true });
  fs.writeFileSync(preferencesPath + ".tmp", JSON.stringify(next));
  fs.renameSync(preferencesPath + ".tmp", preferencesPath);
  appPreferences = next;
  hasSavedPreferences = true;
  nativeTheme.themeSource = next.appearance;
  petAlwaysOnTop = next.petAlwaysOnTop;
  applyPetAlwaysOnTop();
  broadcastPreferences();
  return preferencesSnapshot();
}
nativeTheme.on("updated", broadcastPreferences);
let petDragOffset = null;
let petDragTimer = null;
let isQuitting = false;

const isWindows = process.platform === "win32";
const isMacOS = process.platform === "darwin";

const petMenuBounds = {
  width: 268,
  height: 320,
  gap: 20
};

const petWindowSize = {
  width: 656,
  height: 547
};

const fallbackPetBodyBounds = {
  left: 138,
  top: -120,
  width: 168,
  height: 339
};

const gotSingleInstanceLock = app.requestSingleInstanceLock();
writeLog("singleInstanceLock", { gotSingleInstanceLock });

if (!gotSingleInstanceLock) {
  writeLog("singleInstanceLock:quit");
  app.quit();
}

function withAssetUrls(operator) {
  return {
    ...operator,
    portraitSrc: pathToFileURL(getResourceDir(operator.portraitFile)).toString(),
    largeSrc: pathToFileURL(getResourceDir(operator.largeFile)).toString(),
    bannerSrc: pathToFileURL(getResourceDir(operator.bannerFile)).toString(),
    actions: operator.actions.map((action) => ({
      ...action,
      src: pathToFileURL(path.join(operator.assetDir, action.file)).toString()
    }))
  };
}

function getSelectedOperator() {
  return operators.find((operator) => operator.id === selectedOperatorId) || operators[0];
}

function getCurrentSelection() {
  return {
    operatorId: selectedOperatorId,
    actionId: selectedActionId
  };
}

function getAppIconPath() {
  return getResourceDir("App icon.ico");
}

function sendPetSelection() {
  const selection = getCurrentSelection();
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send("pet:selection", selection);
  }
  if (petMenuWindow && !petMenuWindow.isDestroyed()) {
    petMenuWindow.webContents.send("pet:selection", selection);
  }
}

function sendPetReminder(reminder) {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send("pet:reminder", reminder);
  }
}

function applyPetAlwaysOnTop() {
  if (!petWindow || petWindow.isDestroyed()) {
    return;
  }

  if (petAlwaysOnTop) {
    petWindow.setAlwaysOnTop(true, "floating");
    if (petMenuWindow && !petMenuWindow.isDestroyed()) {
      petMenuWindow.setAlwaysOnTop(true, "floating");
    }
    return;
  }

  petWindow.setAlwaysOnTop(false);
  if (petMenuWindow && !petMenuWindow.isDestroyed()) {
    petMenuWindow.setAlwaysOnTop(false);
  }
}

function stopPetDragTimer() {
  if (petDragTimer) {
    clearInterval(petDragTimer);
    petDragTimer = null;
  }
}

function enforceWindowsPetSize() {
  if (!isWindows || !petWindow || petWindow.isDestroyed()) {
    return;
  }

  const bounds = petWindow.getBounds();
  if (bounds.width !== petWindowSize.width || bounds.height !== petWindowSize.height) {
    petWindow.setBounds({
      x: bounds.x,
      y: bounds.y,
      width: petWindowSize.width,
      height: petWindowSize.height
    }, false);
  }
}

function getPetBoundsInsideDisplay(bounds, petBodyBounds = fallbackPetBodyBounds) {
  const bodyBounds = petBodyBounds || fallbackPetBodyBounds;
  const { workArea } = screen.getDisplayMatching(bounds);
  const minX = workArea.x - bodyBounds.left;
  const maxX = workArea.x + workArea.width - bodyBounds.left - bodyBounds.width;
  const minY = workArea.y - bodyBounds.top;
  const maxY = workArea.y + workArea.height - bodyBounds.top - bodyBounds.height;

  return {
    ...bounds,
    x: Math.round(Math.min(Math.max(bounds.x, minX), maxX)),
    y: Math.round(Math.min(Math.max(bounds.y, minY), maxY))
  };
}

function keepPetInsideDisplay(petBodyBounds) {
  if (!isMacOS || !petWindow || petWindow.isDestroyed()) {
    return;
  }

  const bounds = petWindow.getBounds();
  const nextBounds = getPetBoundsInsideDisplay(bounds, petBodyBounds);
  if (nextBounds.x !== bounds.x || nextBounds.y !== bounds.y) {
    petWindow.setPosition(nextBounds.x, nextBounds.y, false);
  }
}

function moveWindowsPetToCursor() {
  if (!isWindows || !petWindow || petWindow.isDestroyed() || !petDragOffset) {
    return;
  }

  const point = screen.getCursorScreenPoint();
  petWindow.setBounds({
    x: Math.round(point.x) - petDragOffset.x,
    y: Math.round(point.y) - petDragOffset.y,
    width: petWindowSize.width,
    height: petWindowSize.height
  }, false);
}

function getPetMenuPosition(petBodyBounds = fallbackPetBodyBounds) {
  if (!petWindow || petWindow.isDestroyed()) {
    return null;
  }

  const bounds = petWindow.getBounds();
  const { workArea } = screen.getDisplayMatching(bounds);
  const petVisual = {
    left: bounds.x + petBodyBounds.left,
    top: bounds.y + petBodyBounds.top,
    width: petBodyBounds.width,
    height: petBodyBounds.height
  };
  const petCenterX = petVisual.left + petVisual.width / 2;
  const petCenterY = petVisual.top + petVisual.height / 2;
  const workCenterX = workArea.x + workArea.width / 2;
  const workCenterY = workArea.y + workArea.height / 2;
  let x = petCenterX <= workCenterX
    ? petVisual.left + petVisual.width + petMenuBounds.gap
    : petVisual.left - petMenuBounds.width - petMenuBounds.gap;
  let y = petCenterY <= workCenterY
    ? petVisual.top + 48
    : petVisual.top + petVisual.height - petMenuBounds.height - 48;

  x = Math.min(Math.max(x, workArea.x), workArea.x + workArea.width - petMenuBounds.width);
  y = Math.min(Math.max(y, workArea.y), workArea.y + workArea.height - petMenuBounds.height);

  return {
    x: Math.round(x),
    y: Math.round(y)
  };
}

function hidePetMenuWindow() {
  if (petMenuWindow && !petMenuWindow.isDestroyed()) {
    petMenuWindow.hide();
  }
}

function attachWindowDiagnostics(windowRef, label) {
  const contents = windowRef.webContents;
  contents.on("console-message", (_event, level, message, line, sourceId) => {
    writeLog(`${label}:console`, { level, message, line, sourceId });
  });
  contents.on("preload-error", (_event, preloadPath, error) => {
    writeLog(`${label}:preload-error`, {
      preloadPath,
      error: error.stack || error.message
    });
  });
  contents.on("did-fail-load", (_event, code, description, url) => {
    writeLog(`${label}:did-fail-load`, { code, description, url });
  });
  contents.on("render-process-gone", (_event, details) => {
    writeLog(`${label}:render-process-gone`, details);
  });
  contents.on("did-finish-load", () => {
    writeLog(`${label}:did-finish-load`);
    contents.executeJavaScript(`
      ({
        url: location.href,
        readyState: document.readyState,
        bodyText: document.body ? document.body.innerText.slice(0, 500) : "",
        childCount: document.body ? document.body.children.length : 0
      })
    `, true).then((snapshot) => {
      writeLog(`${label}:dom-snapshot`, snapshot);
    }).catch((error) => {
      writeLog(`${label}:dom-snapshot-error`, error.stack || error.message);
    });
  });
}

function showPetMenuWindow(petBodyBounds) {
  const position = getPetMenuPosition(petBodyBounds);
  if (!position) {
    return;
  }

  if (!petMenuWindow || petMenuWindow.isDestroyed()) {
    petMenuWindow = new BrowserWindow({
      width: petMenuBounds.width,
      height: petMenuBounds.height,
      frame: false,
      transparent: true,
      resizable: false,
      hasShadow: false,
      alwaysOnTop: petAlwaysOnTop,
      skipTaskbar: true,
      show: false,
      backgroundColor: "#00000000",
      webPreferences: {
        preload: path.join(__dirname, "preload.js")
      }
    });

    petMenuWindow.on("blur", hidePetMenuWindow);
    petMenuWindow.on("closed", () => {
      petMenuWindow = null;
    });
    attachWindowDiagnostics(petMenuWindow, "pet-menu");
    petMenuWindow.loadFile(path.join(__dirname, "pet-menu", "menu.html"));
  }

  const showMenu = () => {
    sendPetSelection();
    petMenuWindow.setPosition(position.x, position.y, false);
    petMenuWindow.show();
    petMenuWindow.focus();
  };

  if (petMenuWindow.webContents.isLoading()) {
    petMenuWindow.webContents.once("did-finish-load", showMenu);
    return;
  }

  showMenu();
}

function sendManagerDetailRequest() {
  if (managerWindow && !managerWindow.isDestroyed()) {
    writeLog("manager:detail-request");
    managerWindow.show();
    managerWindow.focus();
    managerWindow.webContents.send("manager:open-operator-detail", {
      operatorId: selectedOperatorId,
      actionId: selectedActionId
    });
  }
}

function createManagerWindow() {
  writeLog("manager:create");
  managerWindow = new BrowserWindow({
    width: 1020,
    height: 740,
    minWidth: 1020,
    minHeight: 740,
    title: "Lappy",
    backgroundColor: "#f4f4f4",
    ...(isWindows ? { icon: getAppIconPath() } : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  managerWindow.on("close", (event) => {
    if (isWindows && !isQuitting) {
      writeLog("manager:hide-to-tray");
      event.preventDefault();
      managerWindow.hide();
    }
  });

  managerWindow.on("closed", () => {
    writeLog("manager:closed");
    managerWindow = null;
  });

  attachWindowDiagnostics(managerWindow, "manager");

  const managerHtml = path.join(__dirname, "renderer", "index.html");
  writeLog("manager:load-file", managerHtml);
  managerWindow.loadFile(managerHtml).catch((error) => {
    writeLog("manager:load-file-error", error.stack || error.message);
  });
}

function showManagerWindow() {
  writeLog("manager:show-request", {
    exists: Boolean(managerWindow),
    destroyed: managerWindow ? managerWindow.isDestroyed() : null
  });
  if (!managerWindow || managerWindow.isDestroyed()) {
    createManagerWindow();
    return;
  }

  if (managerWindow.isMinimized()) {
    managerWindow.restore();
  }
  managerWindow.show();
  managerWindow.focus();
  writeLog("manager:shown", {
    visible: managerWindow.isVisible(),
    bounds: managerWindow.getBounds()
  });
}

function quitApp() {
  isQuitting = true;
  if (tray) {
    tray.destroy();
    tray = null;
  }
  app.quit();
}

function createWindowsTray() {
  if (!isWindows || tray) {
    return;
  }

  tray = new Tray(getAppIconPath());
  tray.setToolTip("Lappy");
  tray.setContextMenu(Menu.buildFromTemplate([
    {
      label: "打开主面板",
      click: showManagerWindow
    },
    {
      label: "退出",
      click: quitApp
    }
  ]));
}

function createPetWindow(operatorId = selectedOperatorId, actionId = selectedActionId) {
  writeLog("pet:create-request", { operatorId, actionId });
  selectedOperatorId = operatorId;
  selectedActionId = actionId;

  if (petWindow && !petWindow.isDestroyed()) {
    writeLog("pet:show-existing");
    petWindow.show();
    sendPetSelection();
    return;
  }

  petWindow = new BrowserWindow({
    width: petWindowSize.width,
    height: petWindowSize.height,
    frame: false,
    transparent: true,
    resizable: !isWindows,
    ...(isWindows ? {
      minWidth: petWindowSize.width,
      minHeight: petWindowSize.height,
      maxWidth: petWindowSize.width,
      maxHeight: petWindowSize.height
    } : {}),
    hasShadow: false,
    alwaysOnTop: petAlwaysOnTop,
    skipTaskbar: true,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  applyPetAlwaysOnTop();
  petWindow.on("resize", enforceWindowsPetSize);
  petWindow.on("closed", () => {
    writeLog("pet:closed");
    stopPetDragTimer();
    hidePetMenuWindow();
    petWindow = null;
  });
  attachWindowDiagnostics(petWindow, "pet");
  petWindow.loadFile(path.join(__dirname, "pet", "pet.html"), {
    query: { operator: selectedOperatorId, action: selectedActionId }
  });

}

app.whenReady().then(() => {
  writeLog("app:ready");
  createWindowsTray();
  showManagerWindow();
  app.on("activate", showManagerWindow);
});

app.on("before-quit", () => {
  isQuitting = true;
  stopPetDragTimer();
});

app.on("second-instance", () => {
  writeLog("app:second-instance");
  showManagerWindow();
});

app.on("window-all-closed", () => {
  writeLog("app:window-all-closed", { platform: process.platform });
  if (isWindows && !isQuitting) {
    return;
  }
  if (!isMacOS) {
    app.quit();
  }
});

ipcMain.handle("app:get-preferences", () => preferencesSnapshot());
ipcMain.handle("app:set-preferences", (_event, update) => saveAppPreferences(update));
ipcMain.on("manager:open-reminders", () => {
  showManagerWindow();
  const send = () => managerWindow.webContents.send("manager:open-reminders");
  if (managerWindow.webContents.isLoading()) managerWindow.webContents.once("did-finish-load", send);
  else send();
});
ipcMain.handle("operators:get", () => ({
  operators: operators.map(withAssetUrls),
  assets: {
    avatarHover: pathToFileURL(getResourceDir("UI", "头像悬浮态.png")).toString(),
    xiaohongshu: pathToFileURL(getResourceDir("UI", "icon-小红书.png")).toString(),
    gmail: pathToFileURL(getResourceDir("UI", "icon-gmail.png")).toString(),
    github: pathToFileURL(getResourceDir("UI", "icon-github.png")).toString()
  },
  selectedOperatorId,
  selectedActionId,
  petAlwaysOnTop
}));
ipcMain.handle("pet:show", (_event, selection) => {
  createPetWindow(selection.operatorId, selection.actionId);
});
ipcMain.handle("reminder:show", (_event, reminder) => {
  createPetWindow(reminder.operatorId || selectedOperatorId, reminder.actionId || selectedActionId);
  const payload = { content: reminder.content || "", time: reminder.time || "" };
  if (petWindow.webContents.isLoading()) {
    petWindow.webContents.once("did-finish-load", () => sendPetReminder(payload));
    return;
  }
  sendPetReminder(payload);
});
ipcMain.handle("pet:show-menu", (_event, petBodyBounds) => {
  showPetMenuWindow(petBodyBounds);
});
ipcMain.on("pet:keep-visible", (_event, petBodyBounds) => {
  keepPetInsideDisplay(petBodyBounds);
});
ipcMain.on("pet:hide-menu", () => {
  hidePetMenuWindow();
});
ipcMain.on("pet:set-selection", (_event, selection) => {
  selectedOperatorId = selection.operatorId;
  selectedActionId = selection.actionId;
  sendPetSelection();
});
ipcMain.on("manager:open-current", () => {
  if (!managerWindow || managerWindow.isDestroyed()) {
    createManagerWindow();
    managerWindow.webContents.once("did-finish-load", sendManagerDetailRequest);
    return;
  }
  sendManagerDetailRequest();
});
ipcMain.on("pet:drag-start", (_event, point) => {
  if (!petWindow || petWindow.isDestroyed()) {
    return;
  }

  stopPetDragTimer();
  enforceWindowsPetSize();
  const bounds = petWindow.getBounds();
  const cursorPoint = isWindows ? screen.getCursorScreenPoint() : point;
  petDragOffset = {
    x: Math.round(cursorPoint.x) - bounds.x,
    y: Math.round(cursorPoint.y) - bounds.y
  };
  if (isWindows) {
    petDragTimer = setInterval(moveWindowsPetToCursor, 16);
  }
});
ipcMain.on("pet:drag-to", (_event, point, petBodyBounds) => {
  if (!petWindow || petWindow.isDestroyed() || !petDragOffset) {
    return;
  }
  if (isWindows) {
    moveWindowsPetToCursor();
    return;
  }
  const bounds = petWindow.getBounds();
  const proposedBounds = {
    ...bounds,
    x: Math.round(point.x) - petDragOffset.x,
    y: Math.round(point.y) - petDragOffset.y
  };
  const nextBounds = isMacOS ? getPetBoundsInsideDisplay(proposedBounds, petBodyBounds) : proposedBounds;
  petWindow.setPosition(nextBounds.x, nextBounds.y, false);
});
ipcMain.on("pet:drag-end", (_event, petBodyBounds) => {
  stopPetDragTimer();
  enforceWindowsPetSize();
  keepPetInsideDisplay(petBodyBounds);
  petDragOffset = null;
});
ipcMain.on("pet:set-always-on-top", (_event, enabled) => {
  try { saveAppPreferences({ petAlwaysOnTop: Boolean(enabled) }); }
  catch (error) { writeLog("preferences:save-error", error.message); }
});
ipcMain.on("pet:set-ignore-mouse-events", (_event, ignored) => {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.setIgnoreMouseEvents(Boolean(ignored), { forward: true });
  }
});
