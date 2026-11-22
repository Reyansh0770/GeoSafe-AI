# GeoSafe AI — REST API Documentation

Base URL: `http://localhost:8000`  
Interactive Swagger UI: `http://localhost:8000/docs`  
ReDoc UI: `http://localhost:8000/redoc`

---

## Endpoints Summary

### 1. System Health
- **`GET /api/health`**
  - **Description**: Returns backend service status, active district, data mode, and ML model loaded flag.
  - **Response 200**:
    ```json
    {
      "status": "online",
      "service": "GeoSafe AI Disaster Decision-Support Backend",
      "version": "1.0.0",
      "data_mode": "demo",
      "district": "Dehradun",
      "state": "Uttarakhand",
      "model_loaded": true
    }
    ```

### 2. Dashboard Intelligence
- **`GET /api/dashboard`**
  - **Description**: Returns aggregated metrics, total classified cells, high-hazard red zone counts, vulnerable population, total available capacity, and optimization feasibility.

- **`GET /api/districts`**
  - **Description**: Lists supported districts, active pilot district, spatial resolution, and hazard profiles.

### 3. Hazard Analysis & Explainability
- **`GET /api/zones`**
  - **Query Parameters**: `hazard_class` (optional: 'High', 'Moderate', 'Low'), `limit` (optional integer).
  - **Description**: Returns GeoJSON `FeatureCollection` of district terrain grid cells.

- **`GET /api/zones/{zone_id}`**
  - **Description**: Returns detailed environmental features for a single cell, together with real-time Random Forest predictions and XAI physical factor breakdown.

- **`GET /api/boundary`**
  - **Description**: Returns GeoJSON boundary polygon of Dehradun district.

- **`GET /api/settlements`**
  - **Description**: Returns list of vulnerable mountain habitations located in high-hazard zones.

- **`POST /api/predict`**
  - **Description**: Real-time inference on arbitrary terrain attributes.
  - **Request Body**:
    ```json
    {
      "elevation": 2100.0,
      "slope": 38.5,
      "rainfall": 2200.0,
      "terrain_ruggedness": 165.0,
      "distance_to_river": 120.0,
      "distance_to_road": 90.0,
      "land_cover": "Sparse / Bare Rock"
    }
    ```

### 4. Carrying Capacity & Safe Zones
- **`GET /api/safe-zones`**
  - **Query Parameters**: `space_norm_sqm` (default: 25.0), `water_norm_lpcd` (default: 70.0), `min_available_capacity` (optional integer).
  - **Description**: Returns candidate safe zones with dynamically assessed carrying capacity.

- **`GET /api/safe-zones/{site_id}`**
  - **Description**: Returns detailed multi-resource breakdown for a specific candidate site.

### 5. Relocation Planning & Optimization
- **`POST /api/relocate`**
  - **Description**: Solves either capacity-constrained linear programming or distance-only baseline relocation.
  - **Request Body**:
    ```json
    {
      "algorithm": "optimized",
      "max_distance_km": 80.0,
      "excluded_site_ids": []
    }
    ```

- **`GET /api/comparison`**
  - **Description**: Executes both baseline and optimization algorithms on identical inputs and returns side-by-side comparative indicators.

- **`POST /api/simulate`**
  - **Description**: Runs what-if scenarios with modified demand multipliers, capacity adjustments, and site exclusions without modifying original datasets.

### 6. Exports & Metrics
- **`GET /api/metrics`**
  - **Description**: Returns genuine machine learning evaluation results, accuracy, macro F1, red-zone F1, confusion matrix, and feature importances.

- **`GET /api/datasets`**
  - **Description**: Returns dataset provenance manifest from `data/sources.json`.

- **`GET /api/export/assignments`**
  - **Description**: Exports relocation assignments as a CSV file.

- **`GET /api/export/map`**
  - **Description**: Exports vulnerable habitations and candidate safe sites as GeoJSON.
