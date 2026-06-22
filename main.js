const { app, BrowserWindow, ipcMain } = require("electron");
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

const operators = [
  {
    id: "lappland-decadenza",
    name: "荒芜拉普兰德",
    subtitle: "Lappland the Decadenza",
    avatarTitle: "荒芜拉普兰德",
    avatarSubtitle: "",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#7a1111",
    themeSoft: "rgba(122, 17, 17, 0.14)",
    assetDir: getResourceDir("Lappland"),
    portraitFile: path.join("UI", "头像-荒芜拉普兰德.png"),
    largeFile: path.join("UI", "大图样式-荒芜拉普兰德.png"),
    bannerFile: path.join("UI", "Lappland-banner.png"),
    actions: actionPresets.map((action) => ({
      ...action,
      file: `荒芜拉普兰德-默认-基建-${action.label}-x1.webm`
    }))
  },
  {
    id: "lappland-humble",
    name: "荒芜拉普兰德 无序的谦卑 VER.",
    subtitle: "无序的谦卑 VER.",
    avatarTitle: "荒芜拉普兰德",
    avatarSubtitle: "无序的谦卑 VER.",
    category: "近卫",
    source: "Resources from PRTS.WIKI",
    theme: "#755a80",
    themeSoft: "rgba(117, 90, 128, 0.18)",
    assetDir: getResourceDir("Lappland skin"),
    portraitFile: path.join("UI", "头像-荒芜拉普兰德-skin.png"),
    largeFile: path.join("UI", "大图样式-荒芜拉普兰德-无序的谦卑VER. .png"),
    bannerFile: path.join("UI", "Lappland-skin-banner.png"),
    actions: actionPresets.map((action) => ({
      ...action,
      file: `荒芜拉普兰德-无序的谦卑-基建-${action.label}-x1.webm`
    }))
  }
];

let managerWindow;
let petWindow;
let selectedOperatorId = operators[0].id;
let selectedActionId = "relax";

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

function sendPetSelection() {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send("pet:selection", {
      operatorId: selectedOperatorId,
      actionId: selectedActionId
    });
  }
}

function sendPetReminder(reminder) {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send("pet:reminder", reminder);
  }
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
    title: "Desktop Lappland",
    backgroundColor: "#f4f4f4",
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  managerWindow.on("closed", () => {
    writeLog("manager:closed");
    managerWindow = null;
  });

  managerWindow.webContents.on("did-finish-load", () => {
    writeLog("manager:did-finish-load");
  });
  managerWindow.webContents.on("did-fail-load", (_event, code, description, url) => {
    writeLog("manager:did-fail-load", { code, description, url });
  });
  managerWindow.webContents.on("render-process-gone", (_event, details) => {
    writeLog("manager:render-process-gone", details);
  });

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
    width: 656,
    height: 547,
    frame: false,
    transparent: true,
    resizable: true,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  petWindow.setAlwaysOnTop(true, "floating");
  petWindow.on("closed", () => {
    writeLog("pet:closed");
    petWindow = null;
  });
  petWindow.loadFile(path.join(__dirname, "pet", "pet.html"), {
    query: { operator: selectedOperatorId, action: selectedActionId }
  });

}

app.whenReady().then(() => {
  writeLog("app:ready");
  showManagerWindow();
  app.on("activate", showManagerWindow);
});

app.on("second-instance", () => {
  writeLog("app:second-instance");
  showManagerWindow();
});

app.on("window-all-closed", () => {
  writeLog("app:window-all-closed", { platform: process.platform });
  if (process.platform !== "darwin") {
    app.quit();
  }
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
  selectedActionId
}));
ipcMain.handle("pet:show", (_event, selection) => {
  createPetWindow(selection.operatorId, selection.actionId);
});
ipcMain.handle("reminder:show", (_event, reminder) => {
  createPetWindow(reminder.operatorId || selectedOperatorId, reminder.actionId || selectedActionId);
  const payload = { content: reminder.content || "" };
  if (petWindow.webContents.isLoading()) {
    petWindow.webContents.once("did-finish-load", () => sendPetReminder(payload));
    return;
  }
  sendPetReminder(payload);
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
ipcMain.on("pet:drag-to", (_event, point) => {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.setPosition(Math.round(point.x), Math.round(point.y), false);
  }
});
