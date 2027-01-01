import { app } from 'electron';
import electronUpdater from 'electron-updater';
import { log, logError, logWarn } from 'nbn-server';
import { isSignedUpdate } from './core/updatesig.ts';

const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

// Looks for a new version at start and once a day, and downloads it. It is
//    installed when the app quits, or at once with installUpdate(). onReady gets
//    the version when it is downloaded and can be installed.
export function startUpdates(onReady: (version: string) => void): void {
    // Only a packaged app knows where its updates are.
    if (!app.isPackaged) {
        return;
    }
    const { autoUpdater } = electronUpdater;
    autoUpdater.logger = null;
    // Nothing downloads before its signature is checked.
    autoUpdater.autoDownload = false;
    let ready = '';
    autoUpdater.on('update-downloaded', ({ version }) => {
        ready = version;
        log(`Version ${version} is ready to install`);
        onReady(version);
    });
    // Each error also rejects the call that caused it.
    autoUpdater.on('error', () => undefined);

    const check = async (): Promise<void> => {
        try {
            const result = await autoUpdater.checkForUpdates();
            if (result === null || !result.isUpdateAvailable || result.updateInfo.version === ready) {
                return;
            }
            if (!isSignedUpdate(result.updateInfo)) {
                logError(`The update to version ${result.updateInfo.version} has no valid signature, and was not downloaded`);
                return;
            }
            log(`Downloading version ${result.updateInfo.version}`);
            await autoUpdater.downloadUpdate();
        } catch (err) {
            logWarn(`The update check failed: ${(err as Error).message.split('\n')[0]}`);
        }
    };
    void check();
    setInterval(() => void check(), CHECK_INTERVAL_MS);
}

// Installs the downloaded update, and starts the app again.
export function installUpdate(): void {
    electronUpdater.autoUpdater.quitAndInstall(true, true);
}
