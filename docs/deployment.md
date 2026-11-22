# GeoSafe AI — Production Deployment Guide

This guide details independent production deployments for the React frontend and FastAPI backend without requiring paid proprietary infrastructure.

---

## 1. Frontend Deployment (Vercel)

The React/Vite single-page application is pre-configured for Vercel.

### Vercel Project Configuration
- **Framework Preset**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### Environment Variables
In your Vercel Project Settings &rarr; Environment Variables:
```env
VITE_API_BASE_URL=https://your-geosafe-api.onrender.com
```

### SPA Routing Fallback
Ensure `frontend/vercel.json` exists for client-side routing fallback:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 2. Backend Deployment (Render / Railway / Fly.io)

### Render Web Service Configuration
- **Environment**: Python 3.11+
- **Root Directory**: `.` (project root)
- **Build Command**:
  ```bash
  pip install --upgrade pip && pip install -r requirements.txt && python scripts/generate_demo.py && python ai/train_model.py
  ```
- **Start Command**:
  ```bash
  uvicorn backend.main:app --host 0.0.0.0 --port $PORT
  ```

### Backend Environment Variables
```env
APP_ENV=production
DATA_MODE=demo
API_HOST=0.0.0.0
CORS_ORIGINS=https://your-geosafe-app.vercel.app,http://localhost:5173
```

### Health Check Endpoint
- Path: `/api/health`
- Expected Status: `200 OK`

---

## 3. Local Production Preview

To test production artifacts locally:
```bash
# 1. Build frontend bundle
cd frontend && npm run build && cd ..

# 2. Start FastAPI server
source .venv/bin/activate
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```
