"use strict";
const electron = require("electron");
const path = require("path");
const fs = require("fs");
const http = require("http");
electron.app.disableHardwareAcceleration();
electron.app.commandLine.appendSwitch("disable-gpu");
electron.app.commandLine.appendSwitch("disable-gpu-compositing");
electron.app.commandLine.appendSwitch("disable-gpu-sandbox");
const gotLock = electron.app.requestSingleInstanceLock();
if (!gotLock) {
  electron.app.quit();
}
function storePath(name) {
  return path.join(electron.app.getPath("userData"), name);
}
async function readJson(name, fallback) {
  try {
    const raw = await fs.promises.readFile(storePath(name), "utf-8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
async function writeJson(name, data) {
  await fs.promises.writeFile(storePath(name), JSON.stringify(data, null, 2), "utf-8");
}
function createWindow() {
  const mainWindow = new electron.BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 940,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    title: "ResearchDesk",
    backgroundColor: "#090c12",
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true
    }
  });
  const reveal = () => {
    if (!mainWindow.isDestroyed() && !mainWindow.isVisible()) mainWindow.show();
  };
  mainWindow.on("ready-to-show", reveal);
  mainWindow.webContents.on("did-finish-load", reveal);
  setTimeout(reveal, 4e3);
  mainWindow.webContents.on("did-fail-load", (_e, code, desc) => {
    console.error("Renderer failed to load:", code, desc);
    reveal();
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  const devUrl = process.env["ELECTRON_RENDERER_URL"];
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}
function registerIpc() {
  electron.ipcMain.handle("papers:load", () => readJson("papers.json", []));
  electron.ipcMain.handle("papers:save", (_e, papers) => writeJson("papers.json", papers));
  electron.ipcMain.handle("settings:load", () => readJson("settings.json", {}));
  electron.ipcMain.handle("settings:save", (_e, settings) => writeJson("settings.json", settings));
  electron.ipcMain.handle(
    "export:pdfHtml",
    async (e, args) => {
      const parent = electron.BrowserWindow.fromWebContents(e.sender);
      if (!parent) return { ok: false, error: "No window" };
      const { canceled, filePath } = await electron.dialog.showSaveDialog(parent, {
        title: "Export to PDF",
        defaultPath: `${args.suggestedName || "document"}.pdf`,
        filters: [{ name: "PDF", extensions: ["pdf"] }]
      });
      if (canceled || !filePath) return { ok: false, canceled: true };
      const offscreen = new electron.BrowserWindow({ show: false, webPreferences: { sandbox: false } });
      try {
        await offscreen.loadURL(
          "data:text/html;charset=utf-8," + encodeURIComponent(args.html)
        );
        const data = await offscreen.webContents.printToPDF({
          printBackground: true,
          pageSize: "A4",
          margins: { marginType: "default" }
        });
        await fs.promises.writeFile(filePath, data);
        return { ok: true, filePath };
      } finally {
        offscreen.destroy();
      }
    }
  );
  electron.ipcMain.handle(
    "export:saveBinary",
    async (e, args) => {
      const win = electron.BrowserWindow.fromWebContents(e.sender);
      if (!win) return { ok: false, error: "No window" };
      const { canceled, filePath } = await electron.dialog.showSaveDialog(win, {
        title: "Export",
        defaultPath: `${args.suggestedName || "document"}.${args.ext}`,
        filters: [{ name: args.ext.toUpperCase(), extensions: [args.ext] }]
      });
      if (canceled || !filePath) return { ok: false, canceled: true };
      await fs.promises.writeFile(filePath, Buffer.from(args.data));
      return { ok: true, filePath };
    }
  );
  electron.ipcMain.handle("shell:openExternal", (_e, url) => electron.shell.openExternal(url));
  electron.ipcMain.handle("highlights:load", () => readJson("highlights.json", {}));
  electron.ipcMain.handle("highlights:save", (_e, data) => writeJson("highlights.json", data));
  electron.ipcMain.handle("auth:start", () => {
    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        const full = `http://127.0.0.1${req.url || ""}`;
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(
          '<html><body style="font-family:sans-serif;background:#212531;color:#E7E1D5;display:flex;height:100vh;align-items:center;justify-content:center"><div style="text-align:center"><h2>Signed in to ResearchDesk</h2><p>You can close this tab and return to the app.</p></div></body></html>'
        );
        pendingAuthResolve?.(full);
        pendingAuthResolve = null;
        setTimeout(() => server.close(), 500);
      });
      server.on("error", reject);
      server.listen(0, "127.0.0.1", () => {
        const port = server.address().port;
        authServer = server;
        resolve({ port });
      });
    });
  });
  electron.ipcMain.handle("auth:await", () => {
    return new Promise((resolve) => {
      pendingAuthResolve = resolve;
    });
  });
  electron.ipcMain.handle("auth:cancel", () => {
    authServer?.close();
    authServer = null;
    pendingAuthResolve = null;
  });
}
let authServer = null;
let pendingAuthResolve = null;
electron.app.on("second-instance", () => {
  const win = electron.BrowserWindow.getAllWindows()[0];
  if (win) {
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  }
});
electron.app.whenReady().then(() => {
  registerIpc();
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
