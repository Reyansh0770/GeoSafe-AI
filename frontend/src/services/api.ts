import {
  DashboardData,
  ZoneCollection,
  ZoneFeature,
  Settlement,
  SafeZone,
  RelocationResult,
  ModelMetrics,
  DataSourceItem
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  return res.json();
}

export async function fetchDashboardSummary(): Promise<DashboardData> {
  const res = await fetch(`${API_BASE}/api/dashboard`);
  if (!res.ok) throw new Error('Failed to load dashboard summary');
  return res.json();
}

export async function fetchZones(hazardClass?: string, limit?: number): Promise<ZoneCollection> {
  const params = new URLSearchParams();
  if (hazardClass) params.append('hazard_class', hazardClass);
  if (limit) params.append('limit', limit.toString());
  const res = await fetch(`${API_BASE}/api/zones?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load district zones');
  return res.json();
}

export async function fetchDistrictBoundary(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/boundary`);
  if (!res.ok) throw new Error('Failed to load district boundary');
  return res.json();
}

export async function fetchZoneDetail(zoneId: string): Promise<ZoneFeature> {
  const res = await fetch(`${API_BASE}/api/zones/${zoneId}`);
  if (!res.ok) throw new Error(`Failed to load zone ${zoneId}`);
  return res.json();
}

export async function fetchSettlements(): Promise<Settlement[]> {
  const res = await fetch(`${API_BASE}/api/settlements`);
  if (!res.ok) throw new Error('Failed to load vulnerable settlements');
  return res.json();
}

export async function fetchSafeZones(spaceNorm = 25, waterNorm = 70): Promise<SafeZone[]> {
  const res = await fetch(`${API_BASE}/api/safe-zones?space_norm_sqm=${spaceNorm}&water_norm_lpcd=${waterNorm}`);
  if (!res.ok) throw new Error('Failed to load candidate safe zones');
  return res.json();
}

export async function executeRelocation(
  algorithm: 'optimized' | 'baseline' = 'optimized',
  maxDistanceKm = 80,
  excludedSiteIds: string[] = []
): Promise<RelocationResult> {
  const res = await fetch(`${API_BASE}/api/relocate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      algorithm,
      max_distance_km: maxDistanceKm,
      excluded_site_ids: excludedSiteIds
    })
  });
  if (!res.ok) throw new Error('Failed to execute relocation');
  return res.json();
}

export async function fetchComparison(maxDistanceKm = 80): Promise<any> {
  const res = await fetch(`${API_BASE}/api/comparison?max_distance_km=${maxDistanceKm}`);
  if (!res.ok) throw new Error('Failed to load comparison data');
  return res.json();
}

export async function runSimulation(params: {
  demand_multiplier: number;
  capacity_multiplier: number;
  space_norm_sqm: number;
  water_norm_lpcd: number;
  max_distance_km: number;
  excluded_site_ids: string[];
}): Promise<any> {
  const res = await fetch(`${API_BASE}/api/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Simulation calculation failed');
  return res.json();
}

export async function fetchModelMetrics(): Promise<ModelMetrics> {
  const res = await fetch(`${API_BASE}/api/metrics`);
  if (!res.ok) throw new Error('Failed to load model metrics');
  return res.json();
}

export async function fetchDatasets(): Promise<{ sources: DataSourceItem[]; active_data_mode: string; district: string; state: string; disclaimer: string }> {
  const res = await fetch(`${API_BASE}/api/datasets`);
  if (!res.ok) throw new Error('Failed to load datasets metadata');
  return res.json();
}
