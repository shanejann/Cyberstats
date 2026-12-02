import { contextBridge, ipcRenderer } from 'electron'

const api = {
  load: (): Promise<unknown> => ipcRenderer.invoke('store:load'),
  save: (data: unknown): Promise<void> => ipcRenderer.invoke('store:save', data),
  reveal: (): Promise<void> => ipcRenderer.invoke('store:reveal'),
  exportData: (data: unknown): Promise<boolean> => ipcRenderer.invoke('store:export', data)
}

contextBridge.exposeInMainWorld('api', api)
