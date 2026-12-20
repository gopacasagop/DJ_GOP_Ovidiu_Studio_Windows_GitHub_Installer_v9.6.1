const { contextBridge, ipcRenderer, webUtils } = require('electron');

function toFileUrlSafe(filePath) {
  if (!filePath) return null;
  try {
    const raw = String(filePath).trim();
    if (!raw) return null;
    if (/^file:\/\//i.test(raw)) return raw;
    const norm = raw.replace(/\\/g, '/');
    const encoded = norm.split('/').map((seg, i) => {
      if (i === 0 && /^[a-zA-Z]:$/.test(seg)) return seg;
      return encodeURIComponent(seg);
    }).join('/');
    if (norm.startsWith('//')) return 'file:' + encoded;
    return encoded.startsWith('/') ? 'file://' + encoded : 'file:///' + encoded;
  } catch (_) {
    return null;
  }
}

contextBridge.exposeInMainWorld('gopStudio', {
  isElectron: true,
  getPathForFile: (file) => {
    if (!file) return '';
    try {
      if (webUtils && typeof webUtils.getPathForFile === 'function') {
        return webUtils.getPathForFile(file) || '';
      }
    } catch (_) {}
    return typeof file.path === 'string' ? file.path : '';
  },
  toFileUrl: toFileUrlSafe,
  pickAudioFiles: () => ipcRenderer.invoke('studio:pick-files'),
  pickAudioFolder: () => ipcRenderer.invoke('studio:pick-folder'),
  saveLibrary: (data) => ipcRenderer.invoke('studio:save-library', data),
  saveLibrarySync: (data) => ipcRenderer.sendSync('studio:save-library-sync', data),
  loadLibrary: () => ipcRenderer.invoke('studio:load-library'),
  minimizeApp: () => ipcRenderer.send('studio:minimize'),
  toggleMaximizeApp: () => ipcRenderer.send('studio:toggle-maximize'),
  closeApp: () => ipcRenderer.send('studio:close'),
  writeNowPlaying: (title) => ipcRenderer.invoke('studio:write-now-playing', title)
});
