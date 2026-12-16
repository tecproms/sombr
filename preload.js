const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('elisaDesktop', {
  isElectron: true,
  saveProject: (jsonString, suggestedName) => ipcRenderer.invoke('project:save', jsonString, suggestedName),
  openProject: () => ipcRenderer.invoke('project:open'),
  getInitialFile: () => ipcRenderer.invoke('project:getInitialFile'),
  onOpenFile: (cb) => ipcRenderer.on('project:opened-from-os', (_e, data) => cb(data)),
  exportPdf: (suggestedName) => ipcRenderer.invoke('project:exportPdf', suggestedName),
  updateApp: () => ipcRenderer.invoke('app:update')
});
