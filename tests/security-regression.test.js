const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const lockfile = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));

assert.doesNotMatch(main, /mainWindow\.loadURL\(['"]data:text\/html/);
assert.match(main, /printWindow = new BrowserWindow\([\s\S]*nodeIntegration:\s*false/);
assert.match(main, /printWindow = new BrowserWindow\([\s\S]*contextIsolation:\s*true/);
assert.match(main, /printWindow = new BrowserWindow\([\s\S]*sandbox:\s*true/);
assert.match(main, /default-src/);
assert.match(main, /script-src/);
assert.match(main, /<!doctype html><html><head>/);
assert.doesNotMatch(main, /securedHtml\.replace/);
assert.match(main, /printWindow\.webContents\.print/);
assert.doesNotMatch(main, /console\.log\([^;\n]*configSettings\.apiKey/);
assert.doesNotMatch(main, /console\.log\([^;\n]*configString/);
assert.strictEqual(manifest.dependencies['electron-updater'], '6.8.12');
assert.strictEqual(manifest.devDependencies.electron, '^42.11.16');
assert.strictEqual(manifest.devDependencies['electron-builder'], '^26.18.0');
const configWindow = fs.readFileSync(path.join(root, 'configWindow.js'), 'utf8');
assert.doesNotMatch(configWindow, /electron['"]\)?\.remote|remote\.getCurrentWindow/);
assert.match(configWindow, /ipcRenderer\.invoke\(['"]show-message-box['"]/);
assert.match(main, /setWindowOpenHandler\(\(\) => \(\{ action: 'deny' \}\)\)/);
assert.match(main, /contextIsolation:\s*false/);
assert.doesNotMatch(configWindow, /\.innerHTML\s*\+=|div\.innerHTML\s*= div\.innerHTML\s*\+/);
assert.match(main, /Untrusted save-settings IPC sender/);
assert.match(main, /almaPrinterProfiles:\s*\[\]/);
assert.match(fs.readFileSync(path.join(root, 'scripts/notarize.js'), 'utf8'), /tool:\s*'notarytool'/);
assert.doesNotMatch(main, /\.getPrinters\(\)/);
assert.match(main, /getPrintersAsync\(\)/);
assert.doesNotMatch(main, /electron-edge-js/);
assert.strictEqual(manifest.dependencies['electron-edge-js'], undefined);
const electronUpdaterLock = lockfile.packages
  ? lockfile.packages['node_modules/electron-updater']
  : lockfile.dependencies['electron-updater'];
assert.strictEqual(electronUpdaterLock.version, '6.8.12');

console.log('Security regression checks passed.');
