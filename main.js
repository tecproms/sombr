const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/tecproms/sombr/main/renderer/';
const UPDATE_FILES = ['index.html', 'styles.css', 'engine.js', 'cad2d.js', 'maxcut.js', 'app.js', 'logo.png'];

let mainWindow;
let pendingOpenFile = findSombrArg(process.argv);

function findSombrArg(argv) {
  if (!Array.isArray(argv)) return null;
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg || arg.startsWith('-')) continue;
    if (/\.(sombr|json)$/i.test(arg) && fs.existsSync(arg)) {
      return arg;
    }
  }
  return null;
}

function sendFileToRenderer(filePath) {
  if (!mainWindow || !filePath || !fs.existsSync(filePath)) return;
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    mainWindow.webContents.send('project:opened-from-os', { filePath, content });
  } catch (err) {
    // ignore read errors
  }
}

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    const filePath = findSombrArg(commandLine);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      if (filePath) sendFileToRenderer(filePath);
    } else if (filePath) {
      pendingOpenFile = filePath;
    }
  });
}

app.on('open-file', (event, filePath) => {
  event.preventDefault();
  if (mainWindow) {
    sendFileToRenderer(filePath);
  } else {
    pendingOpenFile = filePath;
  }
});

function getLiveRendererDir() {
  return path.join(app.getPath('userData'), 'sombr-live');
}

function getEntryHtml() {
  const liveIndex = path.join(getLiveRendererDir(), 'index.html');
  if (fs.existsSync(liveIndex)) return liveIndex;
  return path.join(__dirname, 'renderer', 'index.html');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    title: 'SomBR — Engenharia Acústica & Plano de Corte',
    icon: path.join(__dirname, 'renderer', 'logo.png'),
    backgroundColor: '#070b12',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(getEntryHtml());
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url + '?t=' + Date.now(), (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} ao baixar ${url}`));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        fs.writeFileSync(dest, Buffer.concat(chunks));
        resolve();
      });
    }).on('error', reject);
  });
}

// 1-Click Auto-Update from GitHub (tecproms/sombr)
ipcMain.handle('app:update', async () => {
  try {
    const liveDir = getLiveRendererDir();
    fs.mkdirSync(liveDir, { recursive: true });
    for (const file of UPDATE_FILES) {
      await downloadFile(GITHUB_RAW_BASE + file, path.join(liveDir, file));
    }
    mainWindow.loadFile(path.join(liveDir, 'index.html'));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// Save .sombr project file
ipcMain.handle('project:save', async (_event, jsonString, suggestedName) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Salvar Projeto SomBR',
    defaultPath: suggestedName || 'SomBR_Projeto.sombr',
    filters: [{ name: 'Projeto SomBR (*.sombr)', extensions: ['sombr', 'json'] }]
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, jsonString, 'utf-8');
  return { ok: true, filePath };
});

// Open .sombr project file
ipcMain.handle('project:open', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Abrir Projeto SomBR',
    properties: ['openFile'],
    filters: [{ name: 'Projeto SomBR (*.sombr)', extensions: ['sombr', 'json'] }]
  });
  if (canceled || !filePaths.length) return { ok: false };
  const content = fs.readFileSync(filePaths[0], 'utf-8');
  return { ok: true, filePath: filePaths[0], content };
});

// Return .sombr file passed via OS double-click / command line on startup
ipcMain.handle('project:getInitialFile', async () => {
  if (!pendingOpenFile || !fs.existsSync(pendingOpenFile)) return { ok: false };
  const filePath = pendingOpenFile;
  pendingOpenFile = null;
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { ok: true, filePath, content };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// Export Technical PDF Report
ipcMain.handle('project:exportPdf', async (_event, suggestedName) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Exportar Ficha Técnica SomBR (PDF)',
    defaultPath: suggestedName || 'SomBR_Ficha_Tecnica.pdf',
    filters: [{ name: 'Documento PDF (*.pdf)', extensions: ['pdf'] }]
  });
  if (canceled || !filePath) return { ok: false };
  const pdfBuffer = await mainWindow.webContents.printToPDF({
    printBackground: true,
    pageSize: 'A4',
    landscape: false
  });
  fs.writeFileSync(filePath, pdfBuffer);
  return { ok: true, filePath };
});
