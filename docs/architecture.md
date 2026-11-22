# GeoSafe AI — System Architecture Specification

## 1. Executive Architecture Overview

GeoSafe AI is an end-to-end geospatial disaster management and relocation decision-support system built for Smart India Hackathon 2026 (Problem Statement ID: SIH26191) under the Ministry of Home Affairs.

The architecture decouples the physical terrain classification pipeline from the civil relocation optimization engine:

```mermaid
flowchart TD
    subgraph Data_Layer ["1. Geospatial & Public Datasets"]
        D1["geoBoundaries / OSM Boundary"] --> PRE
        D2["NASA SRTM DEM 30m"] --> PRE
        D3["CHIRPS Monsoon Rainfall"] --> PRE
        D4["WorldPop Gridded Population"] --> PRE
        D5["ESA WorldCover 10m"] --> PRE
        D6["OSM Roads & Perennial Rivers"] --> PRE
    end

    subgraph Preprocessing ["2. Preprocessing & Feature Extraction"]
        PRE["ai/preprocess.py & ai/features.py"]
        PRE --> GRID["~500m x 500m Grid Discretization"]
        GRID --> ENGIN["Feature Engineering: Slope, TRI, Distances"]
        ENGIN --> SPLIT["Spatial Block Clustering (Grouping)"]
    end

    subgraph ML_Pipeline ["3. Machine Learning Hazard Classification"]
        SPLIT --> RF["Random Forest Classifier (Primary Model)"]
        SPLIT --> DT["Decision Tree Classifier (Baseline Comparison)"]
        RF --> EVAL["Model Evaluation: Accuracy, Macro F1, Red-Zone F1"]
        RF --> INF["ai/predict.py: Hazard Probabilities & XAI Rationale"]
    end

    subgraph Relocation_Engine ["4. Carrying Capacity & Relocation Planning"]
        INF --> VULN["Vulnerable Habitation Demand Identification"]
        SAFE["Candidate Safe Sites (Valley Plains)"] --> CAP["Carrying Capacity Engine: min(Space, Water, Sanitation)"]
        VULN --> BASE["Baseline: Distance-Only Nearest-Site"]
        VULN --> OPT["Constrained Optimization: SciPy LP (HiGHS)"]
        CAP --> BASE
        CAP --> OPT
        BASE --> COMP["Comparative Performance Analysis"]
        OPT --> COMP
    end

    subgraph Serving_Layer ["5. FastAPI REST Services"]
        COMP --> API["backend/main.py: REST Endpoints"]
        API --> DOCS["Swagger / OpenAPI Docs (/docs)"]
    end

    subgraph Presentation_Layer ["6. React Leaflet Dashboard"]
        API --> FE["React 18 + Vite + TypeScript + Tailwind CSS"]
        FE --> MAP["Interactive Leaflet Map (Hazard Grid & OD Links)"]
        FE --> SIM["Scenario Planning & What-If Stress-Tester"]
        FE --> EXP["CSV & GeoJSON Civil Reports Export"]
    end
```

---

## 2. Component Decoupling & Separation of Concerns

1. **Machine Learning (`ai/`)**: Independent of API frameworks. Can be trained, evaluated, and saved directly from the terminal. Implements spatial cross-validation to eliminate data leakage.
2. **Carrying Capacity Service (`backend/services/capacity.py`)**: Implements the humanitarian Sphere standard (`25 m²/person`, `70 L/capita/day`) to ensure land area alone is never mistaken for human carrying capacity.
3. **Relocation Optimization (`backend/services/relocation.py`)**: Uses SciPy Linear Programming (`linprog` with the HiGHS solver) to formulate a multi-objective Big-M optimization that maximizes accommodated population while minimizing relocation distance.
4. **Baseline Engine (`backend/services/baseline.py`)**: Implements the mandatory distance-only nearest-site assignment and rigorously audits capacity violations.
5. **FastAPI Backend (`backend/`)**: Validates all incoming parameters using Pydantic schemas, handles CORS, and exposes REST endpoints.
6. **React Frontend (`frontend/`)**: Modern dark-themed dashboard using Leaflet for GIS rendering and Recharts for analytical data visualizations.
