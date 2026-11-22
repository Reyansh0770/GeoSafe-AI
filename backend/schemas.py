"""
GeoSafe AI - Pydantic Request & Response Schemas
Defines structured data contracts for all API endpoints.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    data_mode: str
    model_loaded: bool


class DistrictInfo(BaseModel):
    name: str
    state: str
    country: str
    primary_hazard: str
    resolution_meters: int
    is_active: bool
    description: str


class PredictRequest(BaseModel):
    elevation: float = Field(..., description="Elevation above sea level in meters")
    slope: float = Field(..., description="Terrain slope in degrees (0 to 90)")
    rainfall: float = Field(..., description="Monsoon cumulative precipitation in mm")
    terrain_ruggedness: float = Field(..., description="Terrain Ruggedness Index (TRI)")
    distance_to_river: float = Field(..., description="Distance to nearest drainage line in meters")
    distance_to_road: float = Field(..., description="Distance to nearest road corridor in meters")
    land_cover: str = Field(..., description="Dominant land cover class")


class RelocateRequest(BaseModel):
    algorithm: str = Field("optimized", description="'optimized' for linear programming or 'baseline' for nearest site")
    max_distance_km: float = Field(80.0, description="Maximum allowable planning relocation distance in km")
    excluded_site_ids: Optional[List[str]] = Field(default=[], description="List of safe site IDs to exclude")


class SimulateRequest(BaseModel):
    demand_multiplier: float = Field(1.0, ge=0.2, le=3.0, description="Multiplier for vulnerable population demand")
    capacity_multiplier: float = Field(1.0, ge=0.2, le=3.0, description="Multiplier for available safe zone capacity")
    space_norm_sqm: float = Field(25.0, ge=10.0, le=60.0, description="Shelter space planning norm in sq.m per person")
    water_norm_lpcd: float = Field(70.0, ge=20.0, le=150.0, description="Water supply planning norm in litres per capita per day")
    max_distance_km: float = Field(80.0, ge=10.0, le=200.0, description="Maximum planning distance in km")
    excluded_site_ids: Optional[List[str]] = Field(default=[], description="Candidate site IDs temporarily excluded")


class AssignmentItem(BaseModel):
    settlement_id: str
    settlement_name: str
    site_id: str
    site_name: str
    assigned_population: int
    distance_km: float
    origin_lat: float
    origin_lon: float
    dest_lat: float
    dest_lon: float


class SiteUtilizationItem(BaseModel):
    site_id: str
    site_name: str
    available_capacity: int
    assigned_demand: int
    accommodated_population: int
    excess_population: int
    utilization_pct: float
    is_overloaded: bool


class RelocationResponse(BaseModel):
    algorithm: str
    is_feasible: bool
    total_vulnerable_population: int
    total_available_capacity: int
    population_accommodated_within_capacity: int
    population_served_pct: float
    unassigned_population: int
    capacity_violations_total: int
    overloaded_sites_count: int
    average_distance_km: float
    assignments: List[Dict[str, Any]]
    site_utilization: List[Dict[str, Any]]
    execution_time_ms: float
    status_message: str


class DashboardSummary(BaseModel):
    district: str
    state: str
    data_mode: str
    total_cells: int
    high_hazard_cells: int
    total_estimated_population: int
    vulnerable_population: int
    num_candidate_sites: int
    total_available_capacity: int
    optimized_accommodated: int
    baseline_accommodated: int
    overall_relocation_feasibility: bool
    hazard_breakdown: Dict[str, int]
    recent_status: str
