import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import http from 'http'
import { AddressInfo } from 'net'

// Some Windows GPU drivers crash Electron's GPU process ("GPU process isn't
// usable. Goodbye."), which prevents the window from ever appearing. This is a
// document-editing app that doesn't need GPU acceleration, so disable it for
// maximum compatibility across machines.
app.disableHardwareAcceleration()
app.commandLine.appendSwitch('disable-gpu')
app.commandLine.appendSwitch('disable-gpu-compositing')
app.commandLine.appendSwitch('disable-gpu-sandbox')

// Ensure only one instance runs; focus the existing window on a second launch.
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
}

// ---- Simple JSON file store in the user's app-data folder ----
function storePath(name: string): string {
  return join(app.getPath('userData'), name)
}

async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(storePath(name), 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJson(name: string, data: unknown): Promise<void> {
  await fs.writeFile(storePath(name), JSON.stringify(data, null, 2), 'utf-8')
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 940,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    title: 'ResearchDesk',
    backgroundColor: '#090c12',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Show as soon as the first frame is ready. Fall back to did-finish-load and
  // a hard timeout so the window can never get stuck invisible.
  const reveal = (): void => {
    if (!mainWindow.isDestroyed() && !mainWindow.isVisible()) mainWindow.show()
  }
  mainWindow.on('ready-to-show', reveal)
  mainWindow.webContents.on('did-finish-load', reveal)
  setTimeout(reveal, 4000)

  mainWindow.webContents.on('did-fail-load', (_e, code, desc) => {
    console.error('Renderer failed to load:', code, desc)
    reveal()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // electron-vite injects ELECTRON_RENDERER_URL in dev
  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (devUrl) {
    mainWindow.loadURL(devUrl)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// ---------------- IPC ----------------
function registerIpc(): void {
  // Papers (the user's own documents)
  ipcMain.handle('papers:load', () => readJson('papers.json', []))
  ipcMain.handle('papers:save', (_e, papers) => writeJson('papers.json', papers))

  // App settings (e.g. Supabase keys, citation style, profile)
  ipcMain.handle('settings:load', () => readJson('settings.json', {}))
  ipcMain.handle('settings:save', (_e, settings) => writeJson('settings.json', settings))

  // Export a standalone HTML document to PDF using an offscreen window, so only
  // the paper (not the app UI) is rendered.
  ipcMain.handle(
    'export:pdfHtml',
    async (e, args: { html: string; suggestedName: string }) => {
      const parent = BrowserWindow.fromWebContents(e.sender)
      if (!parent) return { ok: false, error: 'No window' }
      const { canceled, filePath } = await dialog.showSaveDialog(parent, {
        title: 'Export to PDF',
        defaultPath: `${args.suggestedName || 'document'}.pdf`,
        filters: [{ name: 'PDF', extensions: ['pdf'] }]
      })
      if (canceled || !filePath) return { ok: false, canceled: true }

      const offscreen = new BrowserWindow({ show: false, webPreferences: { sandbox: false } })
      try {
        await offscreen.loadURL(
          'data:text/html;charset=utf-8,' + encodeURIComponent(args.html)
        )
        const data = await offscreen.webContents.printToPDF({
          printBackground: true,
          pageSize: 'A4',
          margins: { marginType: 'default' }
        })
        await fs.writeFile(filePath, data)
        return { ok: true, filePath }
      } finally {
        offscreen.destroy()
      }
    }
  )

  // Save arbitrary binary (used for .docx export produced in the renderer)
  ipcMain.handle(
    'export:saveBinary',
    async (e, args: { suggestedName: string; ext: string; data: ArrayBuffer }) => {
      const win = BrowserWindow.fromWebContents(e.sender)
      if (!win) return { ok: false, error: 'No window' }
      const { canceled, filePath } = await dialog.showSaveDialog(win, {
        title: 'Export',
        defaultPath: `${args.suggestedName || 'document'}.${args.ext}`,
        filters: [{ name: args.ext.toUpperCase(), extensions: [args.ext] }]
      })
      if (canceled || !filePath) return { ok: false, canceled: true }
      await fs.writeFile(filePath, Buffer.from(args.data))
      return { ok: true, filePath }
    }
  )

  ipcMain.handle('shell:openExternal', (_e, url: string) => shell.openExternal(url))

  // Reading highlights for Discover papers (map keyed by paper id)
  ipcMain.handle('highlights:load', () => readJson('highlights.json', {}))
  ipcMain.handle('highlights:save', (_e, data) => writeJson('highlights.json', data))

  // ---- Google OAuth loopback (used by Supabase PKCE sign-in) ----
  // Starts a localhost server, returns its port so the renderer can build the
  // redirect URL, then resolves with the full callback URL once Google redirects.
  ipcMain.handle('auth:start', () => {
    return new Promise<{ port: number }>((resolve, reject) => {
      const server = http.createServer((req, res) => {
        const full = `http://127.0.0.1${req.url || ''}`
        res.writeHead(200, { 'Content-Type': 'text/html' })
        res.end(
          '<html><body style="font-family:sans-serif;background:#212531;color:#E7E1D5;display:flex;height:100vh;align-items:center;justify-content:center"><div style="text-align:center"><h2>Signed in to ResearchDesk</h2><p>You can close this tab and return to the app.</p></div></body></html>'
        )
        pendingAuthResolve?.(full)
        pendingAuthResolve = null
        setTimeout(() => server.close(), 500)
      })
      server.on('error', reject)
      server.listen(0, '127.0.0.1', () => {
        const port = (server.address() as AddressInfo).port
        authServer = server
        resolve({ port })
      })
    })
  })

  ipcMain.handle('auth:await', () => {
    return new Promise<string>((resolve) => {
      pendingAuthResolve = resolve
    })
  })

  ipcMain.handle('auth:cancel', () => {
    authServer?.close()
    authServer = null
    pendingAuthResolve = null
  })
}

let authServer: http.Server | null = null
let pendingAuthResolve: ((url: string) => void) | null = null

app.on('second-instance', () => {
  const win = BrowserWindow.getAllWindows()[0]
  if (win) {
    if (win.isMinimized()) win.restore()
    win.show()
    win.focus()
  }
})

app.whenReady().then(() => {
  registerIpc()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
