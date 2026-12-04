'use strict';

const { app, BrowserWindow, dialog, protocol, session, shell } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const APP_SCHEME = 'app';
const APP_HOST = 'desktop';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const DEV_SERVER_URL = 'http://localhost:5173';
const RENDERER_DIRECTORY = path.join(app.getAppPath(), 'frontend', 'build', 'client');

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function isAppUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === `${APP_SCHEME}:` && url.hostname === APP_HOST;
  } catch {
    return false;
  }
}

function isDevServerUrl(value) {
  try {
    return new URL(value).origin === new URL(DEV_SERVER_URL).origin;
  } catch {
    return false;
  }
}

function isTrustedRendererUrl(value) {
  return isAppUrl(value) || (!app.isPackaged && isDevServerUrl(value));
}

async function openExternalUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) return;
    await shell.openExternal(url.href);
  } catch (error) {
    console.error('Could not open external link:', error);
  }
}

async function serveRendererAsset(request) {
  const url = new URL(request.url);
  if (url.hostname !== APP_HOST) {
    return new Response('Not found', { status: 404 });
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return new Response('Invalid path', { status: 400 });
  }

  const relativePath = pathname.replace(/^\/+/, '') || 'index.html';
  const assetPath = path.resolve(RENDERER_DIRECTORY, `.${path.sep}${relativePath}`);
  const rootPrefix = `${path.resolve(RENDERER_DIRECTORY)}${path.sep}`;
  if (assetPath !== path.resolve(RENDERER_DIRECTORY) && !assetPath.startsWith(rootPrefix)) {
    return new Response('Forbidden', { status: 403 });
  }

  let filePath = assetPath;
  try {
    const stats = await fs.stat(filePath);
    if (stats.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch {
    if (path.extname(relativePath)) return new Response('Not found', { status: 404 });
    filePath = path.join(RENDERER_DIRECTORY, 'index.html');
  }

  try {
    const content = await fs.readFile(filePath);
    const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    return new Response(content, {
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': contentType,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Could not load desktop application asset:', error);
    return new Response('Application asset unavailable', { status: 500 });
  }
}

function configurePermissions() {
  const defaultSession = session.defaultSession;
  defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const requester = details?.requestingUrl ?? webContents.getURL();
    callback(permission === 'media' && isTrustedRendererUrl(requester));
  });
  defaultSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
    return permission === 'media' && isTrustedRendererUrl(requestingOrigin);
  });
}

function configureDownloads() {
  session.defaultSession.on('will-download', (_event, item, webContents) => {
    item.pause();
    const owner = BrowserWindow.fromWebContents(webContents);
    const options = {
      title: 'Save downloaded file',
      defaultPath: path.join(app.getPath('downloads'), path.basename(item.getFilename())),
    };
    const saveDialog = owner
      ? dialog.showSaveDialog(owner, options)
      : dialog.showSaveDialog(options);

    void saveDialog
      .then(({ canceled, filePath }) => {
        if (canceled || !filePath) {
          item.cancel();
          return;
        }
        item.setSavePath(filePath);
        item.resume();
      })
      .catch((error) => {
        item.cancel();
        console.error('Could not select a download location:', error);
        void dialog.showMessageBox({
          type: 'error',
          title: 'Could not save file',
          message: 'Choose a writable location and try downloading the file again.',
        });
      });
  });
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 960,
    minHeight: 700,
    show: false,
    backgroundColor: '#f5f6fa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(({ url }) => {
    void openExternalUrl(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url) || (!app.isPackaged && isDevServerUrl(url))) return;
    event.preventDefault();
    void openExternalUrl(url);
  });
  window.webContents.on('render-process-gone', (_event, details) => {
    console.error('Desktop renderer process exited:', details);
    if (!window.isDestroyed()) {
      void dialog.showMessageBox(window, {
        type: 'error',
        title: 'LearnTogether stopped unexpectedly',
        message: 'The application window stopped responding. Close and reopen the app.',
      });
    }
  });

  const loadPromise = app.isPackaged
    ? window.loadURL(`${APP_ORIGIN}/`)
    : window.loadURL(DEV_SERVER_URL);

  void loadPromise.catch((error) => {
    console.error('Could not load LearnTogether:', error);
    if (!window.isDestroyed()) {
      void dialog.showMessageBox(window, {
        type: 'error',
        title: 'Could not open LearnTogether',
        message: app.isPackaged
          ? 'The application files could not be loaded. Reinstall the app and try again.'
          : `The frontend development server is unavailable at ${DEV_SERVER_URL}.`,
      });
    }
  });

  return window;
}

app.whenReady()
  .then(() => {
    configurePermissions();
    configureDownloads();
    if (app.isPackaged) {
      protocol.handle(APP_SCHEME, serveRendererAsset);
    }
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  })
  .catch((error) => {
    console.error('Failed to start LearnTogether:', error);
    app.quit();
  });

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
