# GreenLedger Hosting & Deployment Guide

This guide covers all methods to run, deploy, and distribute GreenLedger.

---

## Table of Contents

1. [Local Development Setup](#1-local-development-setup)
2. [Production Build](#2-production-build)
3. [Desktop Distribution](#3-desktop-distribution)
4. [Server Deployment (Optional)](#4-server-deployment-optional)
5. [Docker Deployment](#5-docker-deployment)
6. [Environment Configuration](#6-environment-configuration)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Local Development Setup

### Prerequisites

| Software | Version | Purpose |
|----------|---------|---------|
| Python | 3.11 (exact) | Backend runtime (3.14 not supported) |
| Node.js | 18+ | Frontend tooling |
| Git | Any | Version control |
| Ollama | Latest | Local LLM server |

### Step-by-Step Setup

#### 1.1 Clone Repository

```bash
git clone https://github.com/Dhevenddra/green-ledger.git
cd green-ledger
```

#### 1.2 Backend Setup

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Dependency Installation Time**: ~3-5 minutes (downloads ~1GB including PyTorch)

#### 1.3 Start Ollama

```bash
# In a separate terminal
ollama serve

# Pull the LLM model (one-time, ~2GB download)
ollama pull llama3.2:latest

# Verify model is available
ollama list
```

**Expected Output**:
```
NAME                ID              SIZE      MODIFIED
llama3.2:latest     abc123def       2.0 GB    2 hours ago
```

#### 1.4 Start Backend

```powershell
# In backend directory with venv activated
python run.py
```

**Expected Output**:
```
🌿 Starting GreenLedger v1.0.0
✅ Database initialized
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

**Verify Backend**:
- Open: http://localhost:8000/docs (Swagger UI)
- Or: http://localhost:8000/api/health

#### 1.5 Frontend Setup

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Expected Output**:
```
dev server running for the electron renderer process at:
  ➜  Local:   http://localhost:5173/

start electron app...
🔧 Development mode: Backend should be running separately
```

**The Electron window should open automatically.**

---

## 2. Production Build

### 2.1 Build Backend

The Python backend doesn't need a separate build step - it runs directly.

For production, you might want to:

```bash
# Create production requirements (optional)
pip freeze > requirements.lock

# Disable debug mode in config
# Edit backend/app/config.py
DEBUG: bool = False
```

### 2.2 Build Frontend

```bash
cd frontend

# Build Electron app
npm run build
```

**Output Location**: `frontend/out/`

```
frontend/out/
├── main/
│   └── index.js          # Electron main process
├── preload/
│   └── index.js          # Preload script
└── renderer/
    ├── index.html        # React app entry
    ├── assets/
    │   ├── index-xxx.js  # Bundled React code
    │   └── index-xxx.css # Bundled styles
    └── ...
```

---

## 3. Desktop Distribution

### 3.1 Package for Distribution

```bash
cd frontend

# Build distributable packages
npx electron-builder
```

**Output Location**: `frontend/release/`

| Platform | Output |
|----------|--------|
| Windows | `GreenLedger Setup 1.0.0.exe` (NSIS installer) |
| macOS | `GreenLedger-1.0.0.dmg` (disk image) |
| Linux | `GreenLedger-1.0.0.AppImage` (portable) |

### 3.2 Platform-Specific Build

```bash
# Windows only
npx electron-builder --win

# macOS only
npx electron-builder --mac

# Linux only
npx electron-builder --linux
```

### 3.3 Packaging Configuration

Edit `frontend/package.json`:

```json
{
  "build": {
    "appId": "com.greenledger.app",
    "productName": "GreenLedger",
    "directories": {
      "output": "release"
    },
    "files": [
      "out/**/*"
    ],
    "extraResources": [
      {
        "from": "../backend",
        "to": "backend",
        "filter": [
          "**/*",
          "!venv/**",
          "!__pycache__/**",
          "!*.pyc"
        ]
      }
    ],
    "win": {
      "target": "nsis",
      "icon": "build/icon.ico"
    },
    "mac": {
      "target": "dmg",
      "icon": "build/icon.icns"
    },
    "linux": {
      "target": "AppImage",
      "icon": "build/icon.png"
    }
  }
}
```

### 3.4 Bundled Python

For full desktop distribution, you need to bundle Python:

#### Option A: Require Python Pre-installed

Users must install Python 3.11 (exact version) separately. Python 3.14 is not supported.

**Pros**: Smaller package size
**Cons**: User setup required

#### Option B: Bundle Python with PyInstaller

```bash
cd backend

# Install PyInstaller
pip install pyinstaller

# Create standalone executable
pyinstaller --onefile --name greenledger-backend run.py
```

**Output**: `backend/dist/greenledger-backend.exe`

Update Electron main process to use bundled backend:

```typescript
// frontend/src/main/index.ts
function startBackend() {
    const backendPath = app.isPackaged
        ? join(process.resourcesPath, 'backend', 'greenledger-backend.exe')
        : join(__dirname, '../../backend')
    
    backendProcess = spawn(backendPath, [], { stdio: 'inherit' })
}
```

#### Option C: Use embedded-python

```bash
# Download embeddable Python
# https://www.python.org/downloads/windows/
# Choose "Windows embeddable package (64-bit)"
```

---

## 4. Server Deployment (Optional)

While GreenLedger is designed for desktop, you can deploy the backend as a server.

### 4.1 Systemd Service (Linux)

Create `/etc/systemd/system/greenledger.service`:

```ini
[Unit]
Description=GreenLedger ESG API
After=network.target

[Service]
Type=simple
User=greenledger
WorkingDirectory=/opt/greenledger/backend
Environment="PATH=/opt/greenledger/backend/venv/bin"
ExecStart=/opt/greenledger/backend/venv/bin/python run.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start
sudo systemctl enable greenledger
sudo systemctl start greenledger

# Check status
sudo systemctl status greenledger
```

### 4.2 Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/greenledger

server {
    listen 80;
    server_name esg.yourcompany.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;  # For long LLM requests
    }
}
```

### 4.3 Ollama on Server

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Run as service
sudo systemctl enable ollama
sudo systemctl start ollama

# Pull model
ollama pull llama3.2:latest
```

---

## 5. Docker Deployment

### 5.1 Backend Dockerfile

Create `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first (layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create data directory
RUN mkdir -p data/documents data/chroma

# Expose port
EXPOSE 8000

# Run server
CMD ["python", "run.py"]
```

### 5.2 Docker Compose

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    volumes:
      - greenledger-data:/app/data
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
    depends_on:
      - ollama
    restart: unless-stopped

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama-models:/root/.ollama
    restart: unless-stopped

volumes:
  greenledger-data:
  ollama-models:
```

### 5.3 Run with Docker

```bash
# Build and start
docker-compose up -d

# Pull LLM model (first time)
docker exec -it $(docker ps -qf "name=ollama") ollama pull llama3.2:latest

# View logs
docker-compose logs -f backend
```

### 5.4 Kubernetes (Advanced)

Create `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: greenledger-backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: greenledger
  template:
    metadata:
      labels:
        app: greenledger
    spec:
      containers:
      - name: backend
        image: greenledger:latest
        ports:
        - containerPort: 8000
        volumeMounts:
        - name: data
          mountPath: /app/data
        env:
        - name: OLLAMA_BASE_URL
          value: "http://ollama-service:11434"
      volumes:
      - name: data
        persistentVolumeClaim:
          claimName: greenledger-pvc
```

---

## 6. Environment Configuration

### 6.1 Configuration File

All settings in `backend/app/config.py`:

```python
class Settings(BaseSettings):
    # App info
    APP_NAME: str = "GreenLedger"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True  # Set False in production
    
    # Paths
    BASE_DIR: Path = Path(__file__).parent.parent
    DATA_DIR: Path = BASE_DIR / "data"
    DOCUMENTS_DIR: Path = DATA_DIR / "documents"
    CHROMA_DIR: Path = DATA_DIR / "chroma"
    DB_PATH: Path = DATA_DIR / "greenledger.db"
    
    # LLM Settings
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    LLM_MODEL: str = "llama3.2:latest"
    EMBEDDING_MODEL: str = "BAAI/bge-base-en-v1.5"
    
    # RAG Settings
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    TOP_K_RESULTS: int = 5
    
    # Extraction
    CONFIDENCE_THRESHOLD: float = 0.7
    
    class Config:
        env_file = ".env"  # Override with .env file
        extra = "allow"
```

### 6.2 Environment Variables

Create `backend/.env` for local overrides:

```env
# LLM Configuration
OLLAMA_BASE_URL=http://localhost:11434
LLM_MODEL=llama3.2:latest

# RAG Tuning
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
TOP_K_RESULTS=5

# Paths (optional - defaults work fine)
# DATA_DIR=/custom/path/to/data
```

### 6.3 Production Settings

```env
# Production .env
DEBUG=false
OLLAMA_BASE_URL=http://ollama-server:11434
CONFIDENCE_THRESHOLD=0.8
```

---

## 7. Troubleshooting

### 7.1 Common Issues

#### Ollama Not Found

```
LLM generation failed: model 'mistral' not found
```

**Solution**:
1. Ensure Ollama is running: `ollama serve`
2. Pull the correct model: `ollama pull llama3.2:latest`
3. Update `config.py`: `LLM_MODEL = "llama3.2:latest"`

#### Port Already in Use

```
ERROR: [Errno 10048] error while attempting to bind on address ('127.0.0.1', 8000)
```

**Solution**:
```powershell
# Find process using port
netstat -ano | findstr :8000

# Kill process
taskkill /PID <PID> /F
```

#### Memory Error During Chunking

```
MemoryError in chunker.py
```

**Solution**: This was fixed - ensure you have the latest `chunker.py` with max_chunks safeguard.

#### Electron App Won't Start

```
No electron app entry file found: dist/main/index.js
```

**Solution**: 
1. Check `package.json` has `"main": "out/main/index.js"`
2. Run `npm run build` first if needed

#### Python Spawn Failed (Windows)

```
Failed to start backend: spawn python ENOENT
```

**Solution**: In development, run backend separately. The fix in `index.ts` detects dev mode and skips spawn.

### 7.2 Logging

#### Backend Logs

```python
# Increase verbosity in run.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

#### SQLAlchemy Query Logs

Already enabled by default - shows all SQL queries.

#### Frontend Debug

```typescript
// Already opens DevTools in dev mode
mainWindow.webContents.openDevTools()
```

### 7.3 Data Reset

```bash
# Clear all data and start fresh
rm -rf backend/data/
mkdir -p backend/data/documents backend/data/chroma

# Restart server - database recreated automatically
python run.py
```

### 7.4 Health Checks

```bash
# Backend health
curl http://localhost:8000/api/health

# Ollama health
curl http://localhost:11434/api/tags

# Full system test
curl http://localhost:8000/api/portfolio/summary
```

---

## Quick Reference

### Start Everything (Development)

```bash
# Terminal 1: Ollama
ollama serve

# Terminal 2: Backend
cd backend && .\venv\Scripts\activate && python run.py

# Terminal 3: Frontend
cd frontend && npm run dev
```

### URLs

| Service | URL |
|---------|-----|
| Backend API | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Frontend (dev) | http://localhost:5173 |
| Ollama | http://localhost:11434 |

### Key Files

| File | Purpose |
|------|---------|
| `backend/run.py` | Start backend |
| `backend/app/config.py` | All settings |
| `frontend/package.json` | Frontend config |
| `frontend/src/main/index.ts` | Electron main |
