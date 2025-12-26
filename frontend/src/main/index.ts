/**
 * Electron Main Process
 * 
 * Creates the main window and handles app lifecycle.
 */
import { app, BrowserWindow, shell } from 'electron'
import { join } from 'path'
import { spawn, ChildProcess } from 'child_process'

let mainWindow: BrowserWindow | null = null
let backendProcess: ChildProcess | null = null

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        webPreferences: {
            preload: join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hiddenInset',
        backgroundColor: '#0f172a',
        show: false,
    })

    // Show when ready
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show()
    })

    // Handle external links
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url)
        return { action: 'deny' }
    })

    // Load the app
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173')
        mainWindow.webContents.openDevTools()
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }

    mainWindow.on('closed', () => {
        mainWindow = null
    })
}

function startBackend() {
    // In development, backend runs separately via `python run.py`
    if (isDev) {
        console.log('🔧 Development mode: Backend should be running separately')
        console.log('   Run: cd backend && python run.py')
        return
    }

    // In production, start Python backend
    const backendPath = join(__dirname, '../../backend')
    backendProcess = spawn('python', ['run.py'], {
        cwd: backendPath,
        stdio: 'inherit',
    })

    backendProcess.on('error', (err) => {
        console.error('Failed to start backend:', err)
    })
}

function stopBackend() {
    if (backendProcess) {
        backendProcess.kill()
        backendProcess = null
    }
}

// App lifecycle
app.whenReady().then(() => {
    startBackend()

    // In dev, create window immediately (backend already running)
    // In prod, wait for backend to start
    const delay = isDev ? 500 : 2000
    setTimeout(createWindow, delay)

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
})

app.on('window-all-closed', () => {
    stopBackend()
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

app.on('before-quit', () => {
    stopBackend()
})
