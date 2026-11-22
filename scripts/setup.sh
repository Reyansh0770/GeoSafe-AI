#!/usr/bin/env bash
# ==============================================================================
# GeoSafe AI - Complete Environment Setup Script
# Installs Python backend packages, frontend dependencies, generates datasets,
# trains models, and executes pytest test suite.
# ==============================================================================

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "=========================================================="
echo " Setting up GeoSafe AI Development Environment"
echo "=========================================================="

# 1. Setup Python Virtual Environment
if [ ! -d ".venv" ]; then
    echo "Creating Python virtual environment in .venv..."
    python3 -m venv .venv
fi

source .venv/bin/activate
echo "Installing Python dependencies from requirements.txt..."
pip install --upgrade pip
pip install -r requirements.txt

# 2. Setup Frontend Dependencies
echo "Installing React frontend dependencies..."
cd frontend
npm install
cd "$PROJECT_ROOT"

# 3. Generate Datasets
echo "Generating physically grounded demonstration geospatial data..."
export PYTHONPATH="$PROJECT_ROOT"
python scripts/generate_demo.py

# 4. Train Hazard Classification Model
echo "Training Random Forest classifier with spatial block evaluation..."
python ai/train_model.py

# 5. Run Backend Verification Tests
echo "Executing test suite..."
pytest tests/ -v

# 6. Verify Production Frontend Build
echo "Building production frontend bundle..."
cd frontend
npm run build
cd "$PROJECT_ROOT"

echo "=========================================================="
echo " Setup successfully completed!"
echo " Launch the platform using: bash scripts/dev.sh"
echo "=========================================================="
