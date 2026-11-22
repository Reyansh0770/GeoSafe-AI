export type HazardClass = 'High' | 'Moderate' | 'Low' | 'Unknown';

export interface ZoneProperties {
  zone_id: string;
  latitude: number;
  longitude: number;
  elevation: number;
  slope: number;
  rainfall: number;
  terrain_ruggedness: number;
  distance_to_river: number;
  distance_to_road: number;
  land_cover: string;
  population: number;
  spatial_block?: string;
  hazard_label: HazardClass;
  ml_prediction?: {
    predicted_hazard_class: HazardClass;
    class_probabilities: Record<string, number>;
    confidence_score: number;
    explanation?: {
      summary: string;
      contributing_factors: string[];
      protective_factors: string[];
      key_metrics: Record<string, any>;
    };
  };
}

export interface ZoneFeature {
  type: 'Feature';
  id?: string;
  properties: ZoneProperties;
  geometry: {
    type: string;
    coordinates: any;
  };
}

export interface ZoneCollection {
  type: 'FeatureCollection';
  name?: string;
  features: ZoneFeature[];
}

export interface Settlement {
  settlement_id: string;
  name: string;
  zone_id?: string;
  latitude: number;
  longitude: number;
  population: number;
  relocation_demand: number;
  hazard_susceptibility: HazardClass;
  elevation_m?: number;
  slope_deg?: number;
  data_source?: string;
  data_quality?: string;
}

export interface SafeZone {
  site_id: string;
  name: string;
  latitude: number;
  longitude: number;
  hazard_classification: HazardClass;
  land_area_sqm: number;
  elevation_m: number;
  slope_deg: number;
  space_capacity: number;
  water_capacity: number;
  sanitation_capacity: number;
  bottleneck_resource: string;
  total_usable_capacity: number;
  existing_occupancy: number;
  available_capacity: number;
  utilization_pct: number;
  road_accessibility: string;
  distance_to_hospital_km: number;
  distance_to_school_km: number;
  water_source: string;
  verification_status: string;
  is_excluded?: boolean;
}

export interface Assignment {
  settlement_id: string;
  settlement_name: string;
  site_id: string;
  site_name: string;
  assigned_population: number;
  distance_km: number;
  origin_lat: number;
  origin_lon: number;
  dest_lat: number;
  dest_lon: number;
  destination_available_capacity?: number;
}

export interface RelocationResult {
  algorithm: string;
  is_feasible: boolean;
  total_vulnerable_population: number;
  total_available_capacity: number;
  population_accommodated_within_capacity: number;
  population_served_pct: number;
  unassigned_population: number;
  capacity_violations_total: number;
  overloaded_sites_count: number;
  overloaded_sites: any[];
  average_distance_km: number;
  assignments: Assignment[];
  site_utilization: any[];
  execution_time_ms: number;
  status_message: string;
}

export interface DashboardData {
  district: string;
  state: string;
  data_mode: string;
  total_cells: number;
  high_hazard_cells: number;
  moderate_hazard_cells: number;
  low_hazard_cells: number;
  total_estimated_population: number;
  vulnerable_population: number;
  num_candidate_sites: number;
  total_available_capacity: number;
  optimized_accommodated: number;
  optimized_served_pct: number;
  baseline_accommodated: number;
  baseline_served_pct: number;
  overall_relocation_feasibility: boolean;
  hazard_breakdown: Record<string, number>;
  recent_status: string;
}

export interface ModelMetrics {
  model_name: string;
  comparison_model_name: string;
  spatial_evaluation_methodology: string;
  train_samples: number;
  test_samples: number;
  random_forest: {
    accuracy: number;
    precision_macro: number;
    recall_macro: number;
    macro_f1: number;
    weighted_f1: number;
    red_zone_f1: number;
    red_zone_precision: number;
    red_zone_recall: number;
    classes: string[];
    confusion_matrix: number[][];
    per_class_report: Record<string, any>;
  };
  decision_tree: {
    accuracy: number;
    macro_f1: number;
    red_zone_f1: number;
    classes: string[];
    confusion_matrix: number[][];
  };
  feature_importances: Array<{
    feature: string;
    rf_importance: number;
    dt_importance: number;
    category: string;
  }>;
  data_mode: string;
}

export interface DataSourceItem {
  id: string;
  name: string;
  category: string;
  provider: string;
  url: string;
  license: string;
  spatial_resolution: string;
  crs: string;
  description: string;
}
