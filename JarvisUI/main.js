import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { spawn } from 'child_process'; // Temporarily disabled
import { fileURLToPath } from 'url';

// --- Correct way to get __dirname in an ES Module ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PYTHON_PATH = '/opt/homebrew/bin/python3'; // Temporarily disabled

let mainWindow;
// let avatarWindow; // Temporarily disabled
// let logsWindow; // Temporarily disabled
const isMac = process.platform === 'darwin';
const DEV_URL = 'http://localhost:5173';

function createMainWindow() {
  console.log('[Electron] Attempting to create main window (Simplified)...');
  try {
    mainWindow = new BrowserWindow({
      width: 1440,
      height: 900,
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        devTools: true,
        webSecurity: false, // Temporarily disable for debugging
      },
    });

    // Add error handling for the web contents
    mainWindow.webContents.on('crashed', () => {
      console.error('[Electron] Web contents crashed!');
    });

    mainWindow.webContents.on('unresponsive', () => {
      console.error('[Electron] Web contents became unresponsive!');
    });

    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.error('[Electron] Failed to load:', errorCode, errorDescription);
    });

    mainWindow.loadURL(DEV_URL);
    
    // Show and focus the window once it's ready
    mainWindow.once('ready-to-show', () => {
      console.log('[Electron] Window ready to show, making visible...');
      mainWindow.show();
      mainWindow.focus();
      // Open dev tools to see any JavaScript errors
      mainWindow.webContents.openDevTools();
    });
    
    mainWindow.on('closed', () => {
      console.log('[Electron] Main window closed');
      mainWindow = null;
    });
    
    console.log('[Electron] Main window created successfully.');
    return mainWindow;
  } catch (error) {
    console.error('[Electron] FATAL: Failed to create main window:', error);
  }
}

app.whenReady().then(() => {
  console.log('[Electron] App is ready.');
  
  let systemMonitorProcess = null;

  // Function to start the system monitor
  const startSystemMonitor = (win) => {
    const scriptPath = path.join(__dirname, '..', 'scripts', 'system_monitor.py');
    console.log('[Electron] Starting system monitor at:', scriptPath);
    
    systemMonitorProcess = spawn(PYTHON_PATH, [scriptPath]);

    systemMonitorProcess.on('error', (err) => {
      console.error('[SystemMonitor] Failed to start process:', err);
    });

    systemMonitorProcess.stdout.on('data', (data) => {
      try {
        const stats = JSON.parse(data.toString());
        win.webContents.send('system-stats-update', stats);
      } catch (e) {
        console.error('[SystemMonitor] Error parsing stats:', e);
      }
    });

    systemMonitorProcess.on('close', (code) => {
      console.log(`[SystemMonitor] process exited with code ${code}`);
    });
  };

  // IPC Handlers
  ipcMain.on('run-command', (event, { command, args }) => {
    console.log(`[Electron] Spawning process for command: ${command}`);
    
    const scriptPath = path.join(__dirname, '..', 'scripts', 'command_processor.py');
    const scriptArgs = ['--command', command, '--args', JSON.stringify(args || {})];

    const process = spawn(PYTHON_PATH, [scriptPath, ...scriptArgs]);
    
    process.on('error', (err) => {
      console.error(`[CommandProcessor] Failed to start process for command '${command}':`, err);
    });

    process.stdout.on('data', (data) => {
      console.log(`[CommandProcessor] stdout: ${data.toString()}`);
      event.reply('command-reply', data.toString());
    });

    process.stderr.on('data', (data) => {
      console.error(`[CommandProcessor] stderr: ${data.toString()}`);
    });
  });

  const mainAppWindow = createMainWindow();
  
  if (mainAppWindow) {
    console.log('[Electron] Main window created, starting system monitor...');
    startSystemMonitor(mainAppWindow);
  }
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (!isMac) app.quit();
});

// --- ALL IPC HANDLERS AND PYTHON PROCESSES TEMPORARILY DISABLED FOR DEBUGGING ---
