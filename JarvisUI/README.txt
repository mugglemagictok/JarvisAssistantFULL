# JarvisUI (Electron + React) — Local Cinematic Interface

**Features in v1**
- Full-screen panel with your `JarvisShield.jpg`
- Live system time/date
- Central chat panel (text input/output)
- Buttons: **Open Terminal**, **Show Python Logs**
- Separate always-on-top avatar window that loops your MP4 and restarts on commands
- 100% local

## Requirements
- Node.js 18+
- npm
- macOS (tested target), Windows/Linux should work with tweaks

## Install & Run
```bash
cd JarvisUI
npm install
npm run dev
```
This starts the Vite dev server and launches Electron.

For a quick check you can also run:
```bash
npm start
```
which opens Electron to load the dev URL. (Ensure Vite is already running or use `npm run dev`.)

## Avatar Video
The secondary window loads `public/Standard_Mode_Jarvis_Interface__Phase1__Assemb.mp4`.
On each chat response, the main UI sends a `restart-avatar` IPC event to reset the video to the start.

## Logs Window
The **Show Python Logs** button opens a logs window that watches:

`/Users/andrebaker/Desktop/JarvisAssistant/scripts/jarvis.log`

You can create/update this log by piping your Python output:
```bash
cd /Users/andrebaker/Desktop/JarvisAssistant/scripts
python3 llama_trigger.py 2>&1 | tee jarvis.log
```

The window auto-updates when the log file changes.

## Wiring to Your Backend
- Replace the placeholder response in `src/ui/App.jsx` with a fetch to your local Python server or direct IPC calls.
- You can run your existing `wake_listener.py` separately, and have it send events to this UI (future work).

## Production Build
For a production build, you'd typically:
1. `npm run build` (builds React to `dist/`)
2. Load the file URL in Electron instead of `http://localhost:5173`.
   Update `main.js` to use `loadFile(path.join(process.cwd(), 'dist', 'index.html'))` for production.

## Notes
- This project defaults to **dark mode** and mimics your provided screenshot style.
- All local — no cloud services used.
- If you move folders or want to monitor a different log path, update `LOG_FILE` in `main.js`.

Enjoy bringing Jarvis to life.
