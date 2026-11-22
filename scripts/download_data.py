#!/usr/bin/env python3
"""
GeoSafe AI - Data Download & Ingestion Script
Fetches public geospatial datasets for Dehradun District, Uttarakhand.
Handles automated fetching of boundaries and provides instructions for large gridded data.
"""

import os
import sys
import json
import logging
from pathlib import Path
import urllib.request
import urllib.error

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("download_data")

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_RAW = BASE_DIR / "data" / "raw"
DATA_PROCESSED = BASE_DIR / "data" / "processed"
DATA_RAW.mkdir(parents=True, exist_ok=True)
DATA_PROCESSED.mkdir(parents=True, exist_ok=True)

# Dehradun District Bounding Box in WGS84:
# Min Lat: 29.96, Max Lat: 31.05, Min Lon: 77.58, Max Lon: 78.33
DISTRICT_BBOX = {
    "min_lon": 77.58,
    "min_lat": 29.96,
    "max_lon": 78.33,
    "max_lat": 31.05
}

SOURCES_INFO = [
    {
        "name": "geoBoundaries Dehradun Boundary",
        "url": "https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/IND/ADM2/geoBoundaries-IND-ADM2.geojson",
        "dest": DATA_RAW / "dehradun_boundary.geojson",
        "notes": "District administrative boundary polygon"
    },
    {
        "name": "NASA Global Landslide Catalog / COOLR (Uttarakhand points)",
        "url": "https://data.nasa.gov/api/views/h9d8-neg4/rows.csv?accessType=DOWNLOAD",
        "dest": DATA_RAW / "nasa_landslide_catalog.csv",
        "notes": "Historical landslide event points across Himalaya"
    }
]


def download_file(url: str, dest_path: Path) -> bool:
    """Attempts to download a public file with timeout and User-Agent."""
    try:
        logger.info(f"Downloading from {url} to {dest_path.name}...")
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "GeoSafe-AI/1.0 (Academic Disaster Management Prototype)"}
        )
        with urllib.request.urlopen(req, timeout=30) as response, open(dest_path, "wb") as out_file:
            data = response.read()
            out_file.write(data)
        logger.info(f"Successfully downloaded {dest_path.name} ({len(data)} bytes).")
        return True
    except Exception as e:
        logger.warning(f"Could not automatically download {url}: {e}")
        return False


def generate_instructions():
    """Generates manual download instructions for datasets requiring portal registration."""
    instructions_file = DATA_RAW / "DOWNLOAD_INSTRUCTIONS.md"
    content = """# GeoSafe AI - Manual Dataset Acquisition Instructions

If running in **Real-Data Mode** with offline or restricted repositories, download the following datasets to `data/raw/`:

### 1. Elevation (SRTM / Copernicus DEM)
- **Source**: USGS EarthExplorer (https://earthexplorer.usgs.gov/) or Copernicus Open Access Hub.
- **Product**: SRTM 1 Arc-Second Global (30m) or Copernicus GLO-30.
- **Tile coordinates**: Tiles covering N30E077 and N30E078.
- **Save to**: `data/raw/srtm_dehradun_30m.tif`

### 2. Landslide Inventory & Susceptibility Labels
- **Source**: Geological Survey of India (GSI) Bhukosh / Bhusanket portal (https://bhukosh.gsi.gov.in/).
- **Layer**: NLSM (National Landslide Susceptibility Mapping) 1:50,000 Uttarakhand.
- **Format**: Shapefile or GeoPackage.
- **Save to**: `data/raw/gsi_nlsm_dehradun.gpkg`

### 3. High-Resolution Population Grids
- **Source**: WorldPop Project (https://hub.worldpop.org/geodata/summary?id=24777).
- **Product**: IND_ppp_2020_UNadj_constrained.tif.
- **Save to**: `data/raw/worldpop_dehradun.tif`

### 4. Land Cover (ESA WorldCover)
- **Source**: ESA WorldCover 10m 2021 v200 (https://esa-worldcover.org/).
- **Tile**: Tile `ESA_WorldCover_10m_2021_v200_N30E078`.
- **Save to**: `data/raw/esa_worldcover_dehradun.tif`

After downloading raw files, execute:
```bash
python ai/preprocess.py --mode real
```
"""
    with open(instructions_file, "w", encoding="utf-8") as f:
        f.write(content)
    logger.info(f"Wrote manual dataset instructions to {instructions_file}")


def main():
    logger.info("Starting dataset check and acquisition...")
    generate_instructions()
    success_count = 0
    for src in SOURCES_INFO:
        if not src["dest"].exists():
            ok = download_file(src["url"], src["dest"])
            if ok:
                success_count += 1
        else:
            logger.info(f"Dataset already exists: {src['dest'].name}")
            success_count += 1
            
    logger.info(f"Completed dataset acquisition step. ({success_count}/{len(SOURCES_INFO)} available).")


if __name__ == "__main__":
    main()
