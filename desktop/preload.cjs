'use strict';

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld(
  'desktopShell',
  Object.freeze({
    isDesktop: true,
  }),
);
