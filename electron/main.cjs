const { app, BrowserWindow, session } = require("electron");
const path = require("path");

function isMicrophoneOnlyRequest(permission, details = {}) {
  if (permission !== "media") return false;
  const mediaTypes = details.mediaTypes || [];
  return mediaTypes.includes("audio") && !mediaTypes.includes("video");
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 760,
    minHeight: 600,
    title: "VoiceType Word",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true
    }
  });
  win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler(
    (_webContents, permission, callback, details) => {
      callback(isMicrophoneOnlyRequest(permission, details));
    }
  );

  session.defaultSession.setPermissionCheckHandler(
    (_webContents, permission, requestingOrigin, details) =>
      isMicrophoneOnlyRequest(permission, details)
  );

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
