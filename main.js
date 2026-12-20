const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow = null;
let lastWrittenTitle = null;

const AUDIO_EXTS = new Set([
  'mp3', 'wav', 'wave', 'flac', 'ogg', 'oga', 'opus', 'm4a', 'mp4', 'aac',
  'wma', 'webm', 'weba', 'aiff', 'aif', 'aifc', 'caf', 'alac', 'wv', 'ape',
  'mpc', 'ac3', 'eac3', 'dts', 'amr', 'awb', 'au', 'snd', 'mid', 'midi',
  'kar', 'spx', 'mka'
]);

function walkAudioFolder(dirPath, collected, depth = 0) {
  if (depth > 10 || collected.length >= 500000) return;
  let entries;
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch (_) {
    return;
  }
  for (const entry of entries) {
    if (collected.length >= 500000) break;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkAudioFolder(fullPath, collected, depth + 1);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).slice(1).toLowerCase();
      if (AUDIO_EXTS.has(ext)) {
        collected.push({ name: entry.name, filePath: fullPath });
      }
    }
  }
}

function getLibraryPath() {
  return path.join(app.getPath('userData'), 'studio_library.json');
}

function saveLibraryToDisk(data) {
  try {
    const outDir = app.getPath('userData');
    const outPath = getLibraryPath();
    fs.mkdirSync(outDir, { recursive: true });
    const tmpPath = outPath + '.tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(data || { playlist: [], jingles: [] }), 'utf8');
    fs.renameSync(tmpPath, outPath);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function createWindow() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#070b14',
    autoHideMenuBar: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'DJ_GOP_Ovidiu_Studio_Profesional.html'));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('studio:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('studio:toggle-maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});

ipcMain.on('studio:close', () => {
  app.quit();
});

ipcMain.handle('studio:pick-files', async () => {
  if (!mainWindow) return [];
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Selectează fișiere audio',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Fișiere Audio', extensions: Array.from(AUDIO_EXTS) },
      { name: 'Toate fișierele', extensions: ['*'] }
    ]
  });
  if (res.canceled || !res.filePaths) return [];
  return res.filePaths.map((fp) => ({ name: path.basename(fp), filePath: fp }));
});

ipcMain.handle('studio:pick-folder', async () => {
  if (!mainWindow) return null;
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Selectează dosarul cu muzică',
    properties: ['openDirectory']
  });
  if (res.canceled || !res.filePaths || !res.filePaths.length) return null;
  const collected = [];
  walkAudioFolder(res.filePaths[0], collected, 0);
  return collected;
});

ipcMain.handle('studio:save-library', async (_event, data) => {
  return saveLibraryToDisk(data);
});

ipcMain.on('studio:save-library-sync', (event, data) => {
  event.returnValue = saveLibraryToDisk(data);
});

ipcMain.handle('studio:load-library', async () => {
  try {
    const outPath = getLibraryPath();
    if (!fs.existsSync(outPath)) return null;
    const raw = fs.readFileSync(outPath, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
});

ipcMain.handle('studio:write-now-playing', async (_event, songTitle) => {
  try {
    const cleanTitle = String(songTitle || '').trim();
    const outDir = app.getPath('userData');
    const outPath = path.join(outDir, 'now_playing.txt');
    if (cleanTitle === lastWrittenTitle && fs.existsSync(outPath)) {
      return { ok: true, path: outPath, unchanged: true };
    }
    fs.mkdirSync(outDir, { recursive: true });
    const tmpPath = outPath + '.tmp';
    fs.writeFileSync(tmpPath, cleanTitle, 'utf8');
    fs.renameSync(tmpPath, outPath);
    lastWrittenTitle = cleanTitle;
    return { ok: true, path: outPath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
