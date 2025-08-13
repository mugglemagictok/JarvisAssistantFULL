const { contextBridge, ipcRenderer } = require('electron')

// Expose Jarvis functionality to the renderer process
contextBridge.exposeInMainWorld('jarvis', {
  openTerminal: () => ipcRenderer.invoke('open-terminal'),
  showLogs: () => ipcRenderer.invoke('show-logs'),
  test: () => console.log('Jarvis preload working'),
})

// Expose IPC renderer for communication with main process
contextBridge.exposeInMainWorld('ipcRenderer', {
  send: (channel, data) => ipcRenderer.send(channel, data),
  on: (channel, func) => ipcRenderer.on(channel, func),
  removeListener: (channel, func) => ipcRenderer.removeListener(channel, func),
})
