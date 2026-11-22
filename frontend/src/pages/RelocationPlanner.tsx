import React, { useEffect, useState } from 'react';
import {
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  FileSpreadsheet,
  FileCode
} from 'lucide-react';
import {
  executeRelocation,
  fetchDistrictBoundary,
  fetchSettlements,
  fetchSafeZones
} from '../services/api';
import { RelocationResult, Settlement, SafeZone, Assignment } from '../types';
import { DistrictMap } from '../components/maps/DistrictMap';

export const RelocationPlanner: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<'optimized' | 'baseline'>('optimized');
  const [maxDistanceKm, setMaxDistanceKm] = useState(80);
  const [result, setResult] = useState<RelocationResult | null>(null);
  const [boundary, setBoundary] = useState<any>(null);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [highlightAssignment, setHighlightAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const [boundRes, settleRes, safeRes] = await Promise.all([
          fetchDistrictBoundary(),
          fetchSettlements(),
          fetchSafeZones()
        ]);
        setBoundary(boundRes);
        setSettlements(settleRes);
        setSafeZones(safeRes);
        // Run initial relocation
        runPlan('optimized', maxDistanceKm);
      } catch (e) {
        console.error(e);
      }
    }
    init();
  }, []);

  const runPlan = async (selectedAlgo = algorithm, distLimit = maxDistanceKm) => {
    try {
      setLoading(true);
      const res = await executeRelocation(selectedAlgo, distLimit);
      setResult(res);
      setHighlightAssignment(null);
    } catch (e) {
      console.error(e);
      alert('Failed to generate relocation plan');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    const url = `/api/export/assignments?algorithm=${algorithm}`;
    window.open(url, '_blank');
  };

  const handleExportGeoJSON = () => {
    const url = `/api/export/map`;
    window.open(url, '_blank');
  };

  const filteredAssignments = (result?.assignments || []).filter((a) => {
    const q = searchFilter.toLowerCase();
    return (
      a.settlement_name.toLowerCase().includes(q) ||
      a.site_name.toLowerCase().includes(q) ||
      a.settlement_id.toLowerCase().includes(q) ||
      a.site_id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header and Solver Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-xl bg-surface border border-border">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Navigation className="w-5 h-5 text-cyan-400" />
            <span>Capacity-Aware Relocation Planner &amp; O-D Link Engine</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Solves two-stage constrained linear programming: maximizes population accommodated within carrying capacity, then minimizes relocation distance.
          </p>
        </div>

        {/* Algorithm & Run Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Algorithm Toggle */}
          <div className="flex items-center space-x-1 bg-[#0E1526] p-1 rounded-lg border border-border text-xs">
            <button
              onClick={() => {
                setAlgorithm('optimized');
                runPlan('optimized', maxDistanceKm);
              }}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                algorithm === 'optimized'
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Capacity-Optimized (LP)
            </button>
            <button
              onClick={() => {
                setAlgorithm('baseline');
                runPlan('baseline', maxDistanceKm);
              }}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                algorithm === 'baseline'
                  ? 'bg-rose-700 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Distance Baseline
            </button>
          </div>

          {/* Distance threshold slider */}
          <div className="flex items-center space-x-2 bg-[#0E1526] px-3 py-1.5 rounded-lg border border-border text-xs">
            <span className="text-gray-400">Max Range:</span>
            <input
              type="range"
              min={20}
              max={120}
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
              className="w-20 accent-cyan-400"
            />
            <span className="text-cyan-300 font-semibold w-12">{maxDistanceKm} km</span>
          </div>

          {/* Execute Button */}
          <button
            onClick={() => runPlan(algorithm, maxDistanceKm)}
            disabled={loading}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-cyan-950 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Solving...' : 'Re-Run Solver'}</span>
          </button>
        </div>
      </div>

      {/* KPI Results Strip */}
      {result && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-surface border border-border rounded-xl p-4">
            <span className="text-xs text-gray-400">Accommodated Population</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-white">
                {result.population_accommodated_within_capacity.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-emerald-400">
                {result.population_served_pct}% served
              </span>
            </div>
            <span className="text-[10px] text-gray-400">
              of {result.total_vulnerable_population.toLocaleString()} total demand
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4">
            <span className="text-xs text-gray-400">Capacity Violations</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                className={`text-2xl font-bold ${
                  result.capacity_violations_total === 0 ? 'text-emerald-400' : 'text-rose-500'
                }`}
              >
                {result.capacity_violations_total.toLocaleString()}
              </span>
              <span className="text-xs text-gray-400">persons</span>
            </div>
            <span className="text-[10px] text-gray-400">
              {result.overloaded_sites_count} overloaded sites
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4">
            <span className="text-xs text-gray-400">Unassigned Population</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-amber-400">
                {result.unassigned_population.toLocaleString()}
              </span>
              <span className="text-xs text-gray-400">persons</span>
            </div>
            <span className="text-[10px] text-gray-400">Capacity / distance constrained</span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4">
            <span className="text-xs text-gray-400">Weighted Avg Distance</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-cyan-300">
                {result.average_distance_km}
              </span>
              <span className="text-xs text-gray-400">km</span>
            </div>
            <span className="text-[10px] text-gray-400">Geodesic relocation corridor</span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4">
            <span className="text-xs text-gray-400">Assignment Feasibility</span>
            <div className="mt-1 flex items-center space-x-2">
              {result.is_feasible ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-emerald-400">FEASIBLE</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-rose-500" />
                  <span className="text-sm font-bold text-rose-400">VIOLATED</span>
                </>
              )}
            </div>
            <span className="text-[10px] text-gray-400">
              Solved in {result.execution_time_ms} ms
            </span>
          </div>
        </div>
      )}

      {/* Origin-Destination Interactive Relocation Map */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>Interactive Origin-Destination District Relocation Map</span>
              <span className="text-[11px] font-normal text-gray-400">
                (Dashed blue lines connect mountain hamlets to verified valley safe sites)
              </span>
            </h2>
          </div>
          {/* Export Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#0E1526] hover:bg-surfaceHover text-gray-300 border border-border text-xs transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleExportGeoJSON}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#0E1526] hover:bg-surfaceHover text-gray-300 border border-border text-xs transition-colors"
            >
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export GeoJSON</span>
            </button>
          </div>
        </div>

        <DistrictMap
          boundaryGeojson={boundary}
          settlements={settlements}
          safeZones={safeZones}
          assignments={highlightAssignment ? [highlightAssignment] : result?.assignments || []}
          showBoundary={true}
          showHazardGrid={false}
          showSettlements={true}
          showSafeZones={true}
          showRelocationLinks={true}
          heightClass="h-[520px]"
        />
      </div>

      {/* Assignment Details Table */}
      <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Relocation Assignment Details</h3>
            <p className="text-xs text-gray-400">
              Click any assignment row to isolate and highlight its relocation vector on the map above.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {highlightAssignment && (
              <button
                onClick={() => setHighlightAssignment(null)}
                className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 mr-2"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Show All Links</span>
              </button>
            )}
            <input
              type="text"
              placeholder="Search origin / destination..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-48 bg-[#0E1526] border border-border rounded-lg px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0E1526] text-gray-400 uppercase text-[10px] tracking-wider sticky top-0 border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Vulnerable Settlement (Origin)</th>
                <th className="py-2.5 px-3">Candidate Safe Site (Destination)</th>
                <th className="py-2.5 px-3">Relocated Population</th>
                <th className="py-2.5 px-3">Geodesic Distance</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-gray-300">
              {filteredAssignments.map((a, idx) => {
                const isSelected =
                  highlightAssignment?.settlement_id === a.settlement_id &&
                  highlightAssignment?.site_id === a.site_id;
                return (
                  <tr
                    key={`assign-row-${idx}`}
                    onClick={() => setHighlightAssignment(a)}
                    className={`hover:bg-surfaceHover/70 cursor-pointer transition-colors ${
                      isSelected ? 'bg-cyan-950/50 text-cyan-200 font-semibold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{a.settlement_name}</div>
                      <div className="text-[10px] text-gray-400">{a.settlement_id}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-teal-300">{a.site_name}</div>
                      <div className="text-[10px] text-gray-400">{a.site_id}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <strong className="text-cyan-300 text-sm">
                        {a.assigned_population.toLocaleString()}
                      </strong>{' '}
                      <span className="text-[10px] text-gray-400">persons</span>
                    </td>
                    <td className="py-2.5 px-3 text-gray-300">{a.distance_km} km</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setHighlightAssignment(a);
                        }}
                        className="px-2.5 py-1 rounded bg-[#0E1526] hover:bg-cyan-900/40 text-cyan-300 border border-border text-[11px]"
                      >
                        Highlight
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
