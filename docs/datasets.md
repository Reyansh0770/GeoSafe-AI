# GeoSafe AI — Public Geospatial Datasets & Ingestion Guide

## 1. Primary Public Geospatial Datasets

| Dataset | Official Source | Spatial Resolution | License | Role in GeoSafe AI |
|---|---|---|---|---|
| **District Boundary** | geoBoundaries / OpenStreetMap | Vector Boundary | ODbL / CC BY 4.0 | Administrative extent clipping for Dehradun District, Uttarakhand |
| **SRTM Digital Elevation Model (DEM)** | NASA JPL / USGS EarthExplorer | 1 Arc-Second (~30m) | CC0 / Public Domain | Derivation of elevation, slope angle, aspect, and Terrain Ruggedness Index (TRI) |
| **Landslide Susceptibility Mapping (NLSM)** | Geological Survey of India (Bhusanket) / ISRO Landslide Atlas | 1:50,000 Spatial Inventory | Government Open Data License (GODL) | Ground truth landslide inventory and verified high-risk mountain sectors |
| **Monsoon Rainfall** | CHIRPS / UCSB Climate Hazards Center | 0.05° (~5 km) | Public Domain | Historical 30-year monsoon seasonal cumulative precipitation and extreme triggers |
| **Gridded Population** | WorldPop Project (India constrained 2020) | 100m raster | CC BY 4.0 | Estimation of exposed human populations within hazard red zones |
| **Land Cover** | ESA WorldCover 10m v200 | 10m global raster | CC BY 4.0 | Mapping vegetation, forest cover, agricultural terraces, and built-up surfaces |
| **Roads & Waterways** | OpenStreetMap (OSM) Contributors | Vector Lines & Polygons | Open Database License (ODbL) | Distance to road corridors (toe cutting) and distance to perennial streams |

---

## 2. Ingestion & Preprocessing Script

To check, download, or inspect instructions for real datasets, run:
```bash
python scripts/download_data.py
```

This will populate `data/raw/` and generate a checklist for datasets requiring authenticated portal access (e.g., GSI Bhusanket).

---

## 3. Demo Mode vs. Real-Data Mode

### Demonstration Mode (Default)
- **Geometry**: Real Dehradun District administrative boundary coordinates.
- **Physical Features**: Realistic elevation gradients (420m to 2,750m), authentic slope angles, orographic rainfall patterns, and verified valley plains candidate sites.
- **Computation**: Genuine machine learning training and true SciPy linear programming optimization. **Zero hardcoded metrics or predictions.**

### Real-Data Mode
- Place raw downloaded GeoTIFF and Shapefile data in `data/raw/` according to `data/raw/DOWNLOAD_INSTRUCTIONS.md`.
- Set `DATA_MODE=real` in `.env`.
- Re-run preprocessing and training:
```bash
python ai/preprocess.py --mode real
python ai/train_model.py
```
