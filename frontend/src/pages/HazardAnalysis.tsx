import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Search,
  X,
  Compass
} from 'lucide-react';
import { fetchZones, fetchDistrictBoundary, fetchSettlements, fetchZoneDetail } from '../services/api';
import { ZoneFeature, Settlement } from '../types';
import { DistrictMap } from '../components/maps/DistrictMap';

export const HazardAnalysis: React.FC = () => {
  const [zones, setZones] = useState<ZoneFeature[]>([]);
  const [boundary, setBoundary] = useState<any>(null);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Selection
  const [hazardFilter, setHazardFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<ZoneFeature | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Layer Toggles
  const [showBoundary, setShowBoundary] = useState(true);
  const [showHazardGrid, setShowHazardGrid] = useState(true);
  const [showSettlements, setShowSettlements] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const [zonesRes, boundRes, settleRes] = await Promise.all([
          fetchZones(),
          fetchDistrictBoundary(),
          fetchSettlements()
        ]);
        setZones(zonesRes.features);
        setBoundary(boundRes);
        setSettlements(settleRes);

        // Pre-select first high-hazard zone for demonstration
        const firstRed = zonesRes.features.find((f: any) => f.properties.hazard_label === 'High');
        if (firstRed) {
          handleSelectZone(firstRed.properties.zone_id);
        }
      } catch (e) {
        console.error('Failed to load hazard layers', e);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleSelectZone = async (zoneId: string) => {
    try {
      setLoadingDetail(true);
      const detail = await fetchZoneDetail(zoneId);
      setSelectedZone(detail);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const match = zones.find(
      (z) => z.properties.zone_id.toLowerCase() === searchQuery.trim().toLowerCase()
    );
    if (match) {
      handleSelectZone(match.properties.zone_id);
    } else {
      alert(`Zone '${searchQuery}' not found. Try 'DDN-Z042' or pick from the map.`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Rendering Dehradun terrain hazard matrix...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-surface border border-border">
        <div>
          <h1 className="text-lg md:text-xl font-bold text-white flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <span>Hazard Susceptibility Analysis &amp; Terrain Explainability</span>
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Classified by Random Forest using SRTM elevation, slope angles, CHIRPS rainfall, and distance to roads.
          </p>
        </div>

        {/* Filter Pills & Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Risk Level Filter */}
          <div className="flex items-center space-x-1 bg-[#0E1526] p-1 rounded-lg border border-border text-xs">
            <button
              onClick={() => setHazardFilter(null)}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                hazardFilter === null ? 'bg-cyan-600 text-white font-semibold' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setHazardFilter('High')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                hazardFilter === 'High' ? 'bg-red-600 text-white font-semibold' : 'text-red-400 hover:text-red-300'
              }`}
            >
              High (Red)
            </button>
            <button
              onClick={() => setHazardFilter('Moderate')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                hazardFilter === 'Moderate' ? 'bg-orange-600 text-white font-semibold' : 'text-orange-400 hover:text-orange-300'
              }`}
            >
              Moderate
            </button>
            <button
              onClick={() => setHazardFilter('Low')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                hazardFilter === 'Low' ? 'bg-emerald-600 text-white font-semibold' : 'text-emerald-400 hover:text-emerald-300'
              }`}
            >
              Low
            </button>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search Zone ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-40 bg-[#0E1526] border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
            />
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
          </form>
        </div>
      </div>

      {/* Main Map + Side Inspection Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Leaflet Map Pane */}
        <div className={`${selectedZone ? 'lg:col-span-8' : 'lg:col-span-12'} transition-all`}>
          {/* Layer toggles header */}
          <div className="flex items-center justify-between mb-2 text-xs text-gray-400 px-1">
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBoundary}
                  onChange={(e) => setShowBoundary(e.target.checked)}
                  className="rounded bg-gray-800 border-gray-700 text-cyan-500 focus:ring-0 w-3.5 h-3.5"
                />
                <span>District Boundary</span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showHazardGrid}
                  onChange={(e) => setShowHazardGrid(e.target.checked)}
                  className="rounded bg-gray-800 border-gray-700 text-cyan-500 focus:ring-0 w-3.5 h-3.5"
                />
                <span>Hazard Grid Polygons</span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSettlements}
                  onChange={(e) => setShowSettlements(e.target.checked)}
                  className="rounded bg-gray-800 border-gray-700 text-cyan-500 focus:ring-0 w-3.5 h-3.5"
                />
                <span>Vulnerable Settlements</span>
              </label>
            </div>
            <span>Click any polygon to view XAI physical factors</span>
          </div>

          <DistrictMap
            zones={zones}
            boundaryGeojson={boundary}
            settlements={settlements}
            selectedZoneId={selectedZone?.properties.zone_id}
            onSelectZone={handleSelectZone}
            showBoundary={showBoundary}
            showHazardGrid={showHazardGrid}
            showSettlements={showSettlements}
            showSafeZones={false}
            showRelocationLinks={false}
            hazardFilter={hazardFilter}
            heightClass="h-[640px]"
          />
        </div>

        {/* Selected Zone Explainability Side Panel */}
        {selectedZone && (
          <div className="lg:col-span-4 bg-surface border border-border rounded-xl p-5 space-y-4 max-h-[670px] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
                  Terrain Zone Inspector
                </span>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <span>{selectedZone.properties.zone_id}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      selectedZone.properties.hazard_label === 'High'
                        ? 'bg-red-950 text-red-300 border border-red-800'
                        : selectedZone.properties.hazard_label === 'Moderate'
                        ? 'bg-orange-950 text-orange-300 border border-orange-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {selectedZone.properties.hazard_label} Hazard
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedZone(null)}
                className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-surfaceHover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-12 text-center text-xs text-gray-400">Loading zone telemetry...</div>
            ) : (
              <>
                {/* Physical Features Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Terrain Slope</span>
                    <strong className="text-white text-sm">{selectedZone.properties.slope}&deg;</strong>
                    <span className="text-[10px] text-gray-400 block">
                      {selectedZone.properties.slope >= 25 ? 'High shear stress' : 'Stable angle'}
                    </span>
                  </div>

                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Elevation (DEM)</span>
                    <strong className="text-white text-sm">{selectedZone.properties.elevation} m</strong>
                    <span className="text-[10px] text-gray-400 block">Above sea level</span>
                  </div>

                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Monsoon Rainfall</span>
                    <strong className="text-white text-sm">{selectedZone.properties.rainfall} mm</strong>
                    <span className="text-[10px] text-gray-400 block">CHIRPS seasonal</span>
                  </div>

                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Terrain Ruggedness</span>
                    <strong className="text-white text-sm">{selectedZone.properties.terrain_ruggedness}</strong>
                    <span className="text-[10px] text-gray-400 block">TRI Index</span>
                  </div>

                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Distance to Road</span>
                    <strong className="text-white text-sm">{selectedZone.properties.distance_to_road} m</strong>
                    <span className="text-[10px] text-gray-400 block">Toe cutting exposure</span>
                  </div>

                  <div className="bg-[#0E1526] p-2.5 rounded-lg border border-border">
                    <span className="text-gray-400 text-[11px] block">Distance to River</span>
                    <strong className="text-white text-sm">{selectedZone.properties.distance_to_river} m</strong>
                    <span className="text-[10px] text-gray-400 block">Drainage line</span>
                  </div>
                </div>

                {/* Land Cover & Exposed Population */}
                <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Land Cover Class:</span>
                    <span className="text-gray-200 font-medium">{selectedZone.properties.land_cover}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Estimated Exposed Population:</span>
                    <span className="text-cyan-300 font-bold">
                      {selectedZone.properties.population} persons
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Spatial Validation Block:</span>
                    <span className="text-gray-300 font-mono text-[11px]">
                      {selectedZone.properties.spatial_block || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Explainable AI Interpretation Box */}
                {selectedZone.properties.ml_prediction?.explanation && (
                  <div className="bg-gradient-to-b from-[#131E35] to-[#0E1526] p-3.5 rounded-lg border border-cyan-500/30 text-xs space-y-2.5 shadow-md">
                    <div className="flex items-center space-x-1.5 text-cyan-300 font-semibold text-xs">
                      <Compass className="w-4 h-4 text-cyan-400" />
                      <span>Model Decision Rationale (XAI)</span>
                    </div>

                    <p className="text-gray-300 leading-relaxed text-[11px]">
                      {selectedZone.properties.ml_prediction.explanation.summary}
                    </p>

                    {/* Contributing Factors List */}
                    {selectedZone.properties.ml_prediction.explanation.contributing_factors.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-border/50">
                        <span className="text-[10px] uppercase font-bold text-red-400 tracking-wider">
                          Key Risk Drivers:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-300 text-[11px]">
                          {selectedZone.properties.ml_prediction.explanation.contributing_factors.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Protective Factors List */}
                    {selectedZone.properties.ml_prediction.explanation.protective_factors.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-border/50">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                          Stabilizing Factors:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-300 text-[11px]">
                          {selectedZone.properties.ml_prediction.explanation.protective_factors.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
