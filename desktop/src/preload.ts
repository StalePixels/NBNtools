import { contextBridge, ipcRenderer } from 'electron';

// The calls the window can make to the main process.
contextBridge.exposeInMainWorld('nbn', {
    getState: () => ipcRenderer.invoke('getState'),
    getAddresses: () => ipcRenderer.invoke('getAddresses'),
    chooseFolder: () => ipcRenderer.invoke('chooseFolder'),
    setSettings: (changes: unknown) => ipcRenderer.invoke('setSettings', changes),
    start: () => ipcRenderer.invoke('start'),
    stop: () => ipcRenderer.invoke('stop'),
    installUpdate: () => ipcRenderer.invoke('installUpdate'),
    on: (channel: 'log' | 'status' | 'settings' | 'settingsError' | 'updateReady', listener: (value: unknown) => void) => {
        ipcRenderer.on(channel, (_event, value: unknown) => listener(value));
    },
});
