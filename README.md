# WidgetAlert — Build & Install Guide

WidgetAlert is a Windows desktop application built with Electron, React, Vite, and TailwindCSS. It converts CSV files into floating desktop countdown widgets.

---

## Prerequisites

Before building or running the application, make sure you have the following installed on your machine:

1. **Node.js** (v18 or higher recommended).
2. **npm** (comes packaged with Node.js).
3. **Visual Studio C++ Build Tools** (Optional: required for compiling native modules like `better-sqlite3` from source if prebuilt binaries are unavailable. If compiling fails, run `npx electron-rebuild -f -w better-sqlite3`).

---

## 1. Setup & Installation

Clone or extract the project to your workspace folder and install the dependencies:

```bash
# Navigate to the project directory
cd "c:\KARTHIKEYAN\Destop Widget"

# Install dependencies (skipping compilation steps initially)
npm install --ignore-scripts

# Compile the native better-sqlite3 module specifically for Electron
npx electron-rebuild -f -w better-sqlite3
```

---

## 2. Running in Development Mode

You can run the Vite development server and the Electron application concurrently:

```bash
# Starts the Vite dev server and opens the Electron dashboard
npm run dev
```

If you prefer to start them individually:
1. Start the frontend web dev server:
   ```bash
   npm run dev:vite
   ```
2. Launch the Electron shell:
   ```bash
   npm run dev:electron
   ```

---

## 3. Packaging & Building for Production

To package the application into a standalone executable (both as an **NSIS Installer** and a **Portable Executable**):

```bash
# Build the React production bundles and package the Electron app
npm run build
```

After the build completes, all packaged output is generated in the:
`dist-electron/` directory.

### Output Formats:
- **`WidgetAlert Setup 1.0.0.exe`**: Standard Windows Installer (copies files to Program Files, creates start menu and desktop shortcuts, provides uninstall utility).
- **`WidgetAlert 1.0.0.exe`**: Portable version. Double-click to run instantly anywhere without installation.

---

## Troubleshooting

### Native Module Compilation Error (better-sqlite3)
If you see errors relating to `better-sqlite3` when launching the application:
1. Ensure your version of Electron matches the architecture compiled by node-gyp.
2. Run the rebuild command:
   ```bash
   npx electron-rebuild -f -w better-sqlite3
   ```
3. If compile errors persist, verify that you have Visual Studio C++ Build Tools installed on your system.
"# destopwidgetnotify" 
