"use strict";
const electron = require("electron");
const api = {
  papers: {
    load: () => electron.ipcRenderer.invoke("papers:load"),
    save: (papers) => electron.ipcRenderer.invoke("papers:save", papers)
  },
  settings: {
    load: () => electron.ipcRenderer.invoke("settings:load"),
    save: (settings) => electron.ipcRenderer.invoke("settings:save", settings)
  },
  exportPdfHtml: (args) => electron.ipcRenderer.invoke("export:pdfHtml", args),
  saveBinary: (args) => electron.ipcRenderer.invoke("export:saveBinary", args),
  openExternal: (url) => electron.ipcRenderer.invoke("shell:openExternal", url),
  highlights: {
    load: () => electron.ipcRenderer.invoke("highlights:load"),
    save: (data) => electron.ipcRenderer.invoke("highlights:save", data)
  },
  auth: {
    start: () => electron.ipcRenderer.invoke("auth:start"),
    await: () => electron.ipcRenderer.invoke("auth:await"),
    cancel: () => electron.ipcRenderer.invoke("auth:cancel")
  }
};
electron.contextBridge.exposeInMainWorld("api", api);
