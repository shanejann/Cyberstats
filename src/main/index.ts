import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'node:path'
import { promises as fs } from 'node:fs'

const dataFile = (): string => join(app.getPath('userData'), 'status-todo.json')

async function atomicWrite(file: string, data: string): Promise<void> {
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, data, 'utf8')
  await fs.rename(tmp, file)
}

ipcMain.handle('store:load', async () => {
  try {
    return JSON.parse(await fs.readFile(dataFile(), 'utf8'))
  } catch {
    return null
  }
})

ipcMain.handle('store:save', async (_e, data: unknown) => {
  await atomicWrite(dataFile(), JSON.stringify(data, null, 2))
})

ipcMain.handle('store:reveal', async () => {
  const file = dataFile()
  try {
    await fs.access(file)
    shell.showItemInFolder(file)
  } catch {
    await shell.openPath(app.getPath('userData'))
  }
})

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 820,
    minHeight: 600,
    backgroundColor: '#04090f',
    autoHideMenuBar: true,
    title: 'STATUS // TODO',
    icon: join(__dirname, '../../resources/icon.ico'),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })
  if (process.env['ELECTRON_RENDERER_URL']) win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  else win.loadFile(join(__dirname, '../renderer/index.html'))
}

app.whenReady().then(() => {
  if (process.platform === 'win32') app.setAppUserModelId('status-todo')
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
