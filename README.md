# GeoSafe AI — Hazard Red-Zone Identification & Relocation Planning

> **Project Topic:** Intelligent Identification of Hazard-Based Red Zones, Carrying Capacity Assessment, and Immediate Relocation Needs for Vulnerable Habitations  
> **Problem Statement ID:** SIH26191 | **Ministry:** Ministry of Home Affairs | **Group:** G4  
> **Pilot District:** Dehradun, Uttarakhand, India (~450m grid resolution)

---

## 1. System Overview

GeoSafe AI is an end-to-end geospatial decision-support platform designed to address a critical vulnerability in disaster management: **habitations situated in high-susceptibility hazard zones that are historically relocated only after disasters destroy them**.

The platform combines two computational engines:
1. **Predictive AI (Machine Learning):** Supervised Random Forest terrain hazard classifier trained on SRTM elevation, slope, terrain ruggedness (TRI), CHIRPS rainfall, and road/river proximity using **Spatial Block Cross-Validation** to eliminate spatial autocorrelation data leakage.
2. **Prescriptive Optimization (Operations Research):** A multi-objective constrained Linear Program (SciPy HiGHS) that calculates multi-resource carrying capacity (Sphere humanitarian standard: space, water, sanitation) and generates relocation assignments with **zero capacity violations**, strictly outperforming the distance-only baseline.

---

## 2. Key Results & Performance

| Benchmark Metric | Baseline (Distance-Only) | Capacity-Optimized (SciPy LP) | Differential / Gain |
|---|---|---|---|
| **Population Accommodated** | 1,100 persons | **1,500 persons** (Sample) / 8,467 (District) | **+400 persons accommodated** |
| **Capacity Violations** | 400 persons excess | **0 persons (Zero Overload)** | **400 violations eliminated** |
| **Overloaded Candidate Sites** | 1 site saturated | **0 sites saturated** | **100% site compliance** |
| **Assignment Feasibility** | **FALSE (Violated)** | **TRUE (100% Feasible)** | **Feasible civil plan** |
| **Red-Zone Classification F1** | Baseline Tree: 0.8811 | **Random Forest: 0.9091** (Recall: 92.3%) | **+2.8% F1 improvement** |
| **Overall Classification F1** | Baseline Tree: 0.9093 | **Random Forest: 0.9369** (Accuracy: 92.9%) | **Robust out-of-region holdout** |

---

## 3. Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Leaflet.js, React-Leaflet, Recharts, Lucide Icons.
- **Backend:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2.
- **Machine Learning:** Scikit-learn (Random Forest, Decision Tree), Pandas, NumPy, Joblib.
- **Geospatial Processing:** GeoPandas, Shapely, PyProj, GeoJSON.
- **Mathematical Optimization:** SciPy Linear Programming (`scipy.optimize.linprog` with HiGHS interior point/simplex solver).
- **Testing:** Pytest (23 unit and integration tests passing).

---

## 4. Quickstart & Local Execution

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1-Command Startup
```bash
# Run the local development script (starts backend on :8000 and frontend on :5173)
bash scripts/dev.sh
```

### Manual Two-Terminal Execution

**Terminal 1 — Backend:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export PYTHONPATH=.
python scripts/generate_demo.py
python ai/train_model.py
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

- **Frontend Dashboard:** [http://localhost:5173](http://localhost:5173)
- **Backend REST API:** [http://localhost:8000](http://localhost:8000)
- **Interactive OpenAPI Documentation:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 5. Verification & Testing

Execute the automated backend test suite:
```bash
source .venv/bin/activate
PYTHONPATH=. pytest tests/ -v
```

Build the production frontend bundle:
```bash
cd frontend
npm run build
```

---

## 6. Repository Structure

```text
GeoSafe-AI/
├── frontend/             # React + Vite + Tailwind + Leaflet single-page application
│   ├── src/
│   │   ├── components/   # Navbar, Sidebar, DistrictMap
│   │   ├── pages/        # 8 dedicated pages (Dashboard, Hazard, SafeZones, etc.)
│   │   ├── services/     # REST API client
│   │   └── types/        # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
├── backend/              # FastAPI REST service & optimization engines
│   ├── routes/           # Endpoints: dashboard, hazard, safe_zones, relocation, metrics
│   ├── services/         # capacity.py, relocation.py, baseline.py, evaluation.py
│   ├── main.py
│   └── schemas.py
├── ai/                   # Machine learning training & feature extraction
│   ├── features.py       # Spatial block partitioning & physical features
│   ├── train_model.py    # Spatial cross-validation & model serialization
│   ├── evaluate.py       # Metric calculations (F1, precision, recall, confusion matrix)
│   └── predict.py        # Explainable AI (XAI) rationale generator
├── data/                 # Geospatial datasets & manifest
│   ├── demo/             # Dehradun ~500m grid cells, habitations & safe zones
│   └── sources.json      # Dataset provenance and licensing manifest
├── models/               # Saved joblib pipelines, metrics, and feature importances
├── scripts/              # setup.sh, dev.sh, download_data.py, generate_demo.py
├── tests/                # 23 automated tests (API, ML, Capacity, Optimization)
├── docs/                 # Architecture, methodology, datasets, API, deployment, viva guide
└── requirements.txt
```

---

## 7. Documentation Index

- [Architecture Specification](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/architecture.md)
- [Scientific & Mathematical Methodology](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/methodology.md)
- [Datasets & Ingestion Guide](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/datasets.md)
- [REST API Reference](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/api.md)
- [Production Deployment Guide](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/deployment.md)
- [Viva Defense Guide & 30 Q&A](file:///Users/reyanshvijay/Desktop/GeoSafe-AI/docs/viva-guide.md)

---

## 8. Academic Disclaimer

GeoSafe AI is an academic decision-support prototype developed for Smart India Hackathon 2026. Hazard predictions and relocation assignments represent mathematical optimizations based on public datasets and documented planning norms, and must not be used as official civil defence or certified emergency evacuation orders.
