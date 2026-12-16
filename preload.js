const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('elisaDesktop', {
  isElectron: true,
  saveProject: (jsonString, suggestedName) => ipcRenderer.invoke('project:save', jsonString, suggestedName),
  openProject: () => ipcRenderer.invoke('project:open'),
  exportPdf: (suggestedName) => ipcRenderer.invoke('project:exportPdf', suggestedName),
  updateApp: () => ipcRenderer.invoke('app:update')
});
