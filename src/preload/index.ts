import { contextBridge, ipcRenderer } from 'electron'

const api = {
  papers: {
    load: () => ipcRenderer.invoke('papers:load'),
    save: (papers: unknown) => ipcRenderer.invoke('papers:save', papers)
  },
  settings: {
    load: () => ipcRenderer.invoke('settings:load'),
    save: (settings: unknown) => ipcRenderer.invoke('settings:save', settings)
  },
  exportPdfHtml: (args: { html: string; suggestedName: string }) =>
    ipcRenderer.invoke('export:pdfHtml', args),
  saveBinary: (args: { suggestedName: string; ext: string; data: ArrayBuffer }) =>
    ipcRenderer.invoke('export:saveBinary', args),
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  highlights: {
    load: () => ipcRenderer.invoke('highlights:load'),
    save: (data: unknown) => ipcRenderer.invoke('highlights:save', data)
  },
  auth: {
    start: () => ipcRenderer.invoke('auth:start') as Promise<{ port: number }>,
    await: () => ipcRenderer.invoke('auth:await') as Promise<string>,
    cancel: () => ipcRenderer.invoke('auth:cancel')
  }
}

contextBridge.exposeInMainWorld('api', api)

export type DesktopApi = typeof api
