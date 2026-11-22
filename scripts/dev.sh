#!/usr/bin/env bash
# ==============================================================================
# GeoSafe AI - Development Startup Script
# Concurrently launches FastAPI backend on port 8000 & React frontend on port 5173
# ==============================================================================

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "=========================================================="
echo " Starting GeoSafe AI Decision-Support Platform..."
echo " Root: $PROJECT_ROOT"
echo "=========================================================="

# Check Python environment
if [ -d ".venv" ]; then
    source .venv/bin/activate
elif [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "Virtual environment not detected. Creating .venv..."
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
fi

export PYTHONPATH="$PROJECT_ROOT"

# Ensure data and models exist
if [ ! -f "data/demo/zones.geojson" ]; then
    echo "Initializing demonstration geospatial datasets..."
    python scripts/generate_demo.py
fi

if [ ! -f "models/random_forest_pipeline.joblib" ]; then
    echo "Training initial Random Forest hazard model..."
    python ai/train_model.py
fi

# Function to clean up background processes on Ctrl+C
cleanup() {
    echo ""
    echo "Stopping GeoSafe AI services..."
    kill "$BACKEND_PID" 2>/dev/null || true
    kill "$FRONTEND_PID" 2>/dev/null || true
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start FastAPI Backend
echo "Starting Backend API on http://localhost:8000 (Docs: http://localhost:8000/docs)..."
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# 2. Start React Frontend
echo "Starting Frontend Dev Server on http://localhost:5173..."
cd frontend
npm run dev -- --host 0.0.0.0 &
FRONTEND_PID=$!

cd "$PROJECT_ROOT"

echo ""
echo "GeoSafe AI is live!"
echo "  Frontend: http://localhost:5173"
echo "  Backend API: http://localhost:8000"
echo "  Interactive API Docs: http://localhost:8000/docs"
echo "Press Ctrl+C to terminate both servers."
echo ""

wait
