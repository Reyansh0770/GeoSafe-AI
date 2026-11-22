import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  ShieldAlert,
  Building
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { runSimulation, fetchSafeZones } from '../services/api';
import { SafeZone } from '../types';

export const Simulator: React.FC = () => {
  const [demandMultiplier, setDemandMultiplier] = useState(1.0);
  const [capacityMultiplier, setCapacityMultiplier] = useState(1.0);
  const [spaceNorm, setSpaceNorm] = useState(25.0);
  const [waterNorm, setWaterNorm] = useState(70.0);
  const [maxDistance, setMaxDistance] = useState(80.0);
  const [availableSites, setAvailableSites] = useState<SafeZone[]>([]);
  const [excludedSites, setExcludedSites] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  useEffect(() => {
    fetchSafeZones().then((sites) => {
      setAvailableSites(sites);
      executeSim(1.0, 1.0, 25.0, 70.0, 80.0, []);
    });
  }, []);

  const executeSim = async (
    dMult = demandMultiplier,
    cMult = capacityMultiplier,
    spNorm = spaceNorm,
    wNorm = waterNorm,
    mDist = maxDistance,
    exSites = excludedSites
  ) => {
    try {
      setLoading(true);
      const res = await runSimulation({
        demand_multiplier: dMult,
        capacity_multiplier: cMult,
        space_norm_sqm: spNorm,
        water_norm_lpcd: wNorm,
        max_distance_km: mDist,
        excluded_site_ids: exSites
      });
      setSimulationResult(res);
    } catch (e) {
      console.error(e);
      alert('Simulation execution failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDemandMultiplier(1.0);
    setCapacityMultiplier(1.0);
    setSpaceNorm(25.0);
    setWaterNorm(70.0);
    setMaxDistance(80.0);
    setExcludedSites([]);
    executeSim(1.0, 1.0, 25.0, 70.0, 80.0, []);
  };

  const toggleSiteExclusion = (siteId: string) => {
    const updated = excludedSites.includes(siteId)
      ? excludedSites.filter((id) => id !== siteId)
      : [...excludedSites, siteId];
    setExcludedSites(updated);
  };

  const chartData = simulationResult
    ? [
        {
          name: 'Accommodated Within Capacity',
          'Distance Baseline': simulationResult.baseline_results.population_accommodated_within_capacity,
          'Capacity-Optimized (LP)': simulationResult.optimized_results.population_accommodated_within_capacity
        },
        {
          name: 'Capacity Violations (Excess)',
          'Distance Baseline': simulationResult.baseline_results.capacity_violations_total,
          'Capacity-Optimized (LP)': simulationResult.optimized_results.capacity_violations_total
        },
        {
          name: 'Unassigned Population',
          'Distance Baseline': simulationResult.baseline_results.unassigned_population,
          'Capacity-Optimized (LP)': simulationResult.optimized_results.unassigned_population
        }
      ]
    : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-surface border border-border">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <span>Interactive Scenario Planning &amp; Stress-Testing Simulator</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Simulate demographic surges, capacity shocks, emergency site exclusions, and stringent humanitarian norms in real time.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#0E1526] hover:bg-surfaceHover text-gray-300 border border-border text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={() => executeSim()}
            disabled={loading}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-cyan-950 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Simulating...' : 'Run Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Simulator Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Demand & Capacity Multipliers */}
        <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>Demographic &amp; Supply Multipliers</span>
          </h2>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Relocation Demand Multiplier:</span>
              <strong className="text-cyan-300">{demandMultiplier.toFixed(1)}x</strong>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={demandMultiplier}
              onChange={(e) => setDemandMultiplier(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <span className="text-[10px] text-gray-400">
              Simulates population growth or multiple slope failures triggering wider evacuation.
            </span>
          </div>

          <div className="space-y-1 pt-2 border-t border-border">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Safe-Zone Capacity Multiplier:</span>
              <strong className="text-emerald-400">{capacityMultiplier.toFixed(1)}x</strong>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={capacityMultiplier}
              onChange={(e) => setCapacityMultiplier(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
            <span className="text-[10px] text-gray-400">
              Simulates emergency camp expansion or utility reductions.
            </span>
          </div>
        </div>

        {/* Planning Norms & Constraints */}
        <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
            <Building className="w-4 h-4 text-teal-400" />
            <span>Humanitarian Planning Norms</span>
          </h2>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Shelter Space Norm:</span>
              <strong className="text-teal-300">{spaceNorm} m&sup2; / person</strong>
            </div>
            <input
              type="range"
              min={15}
              max={45}
              step={5}
              value={spaceNorm}
              onChange={(e) => setSpaceNorm(Number(e.target.value))}
              className="w-full accent-teal-400"
            />
            <span className="text-[10px] text-gray-400">Sphere norm: 25 m&sup2; per person</span>
          </div>

          <div className="space-y-1 pt-2 border-t border-border">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Potable Water Norm:</span>
              <strong className="text-blue-300">{waterNorm} lpcd</strong>
            </div>
            <input
              type="range"
              min={40}
              max={120}
              step={10}
              value={waterNorm}
              onChange={(e) => setWaterNorm(Number(e.target.value))}
              className="w-full accent-blue-400"
            />
            <span className="text-[10px] text-gray-400">Emergency threshold: 70 liters/capita/day</span>
          </div>

          <div className="space-y-1 pt-2 border-t border-border">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Max Acceptable Distance:</span>
              <strong className="text-amber-300">{maxDistance} km</strong>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <span className="text-[10px] text-gray-400">Maximum allowable relocation radius</span>
          </div>
        </div>

        {/* Candidate Site Invalidation Toggles */}
        <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Simulate Site Inaccessibility</span>
            </h2>
            <span className="text-[10px] text-gray-400">{excludedSites.length} excluded</span>
          </div>
          <p className="text-[11px] text-gray-400">
            Check any site to simulate localized flooding, infrastructure outage, or temporary closure:
          </p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {availableSites.map((site) => {
              const isExcluded = excludedSites.includes(site.site_id);
              return (
                <label
                  key={site.site_id}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                    isExcluded
                      ? 'bg-rose-950/30 border-rose-800/40 text-rose-300'
                      : 'bg-[#0E1526] border-border text-gray-300 hover:bg-surfaceHover'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={isExcluded}
                      onChange={() => toggleSiteExclusion(site.site_id)}
                      className="rounded bg-gray-800 border-gray-700 text-rose-500 focus:ring-0 w-3.5 h-3.5"
                    />
                    <span className="truncate max-w-[150px]">{site.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {isExcluded ? 'OFFLINE' : `${site.available_capacity} p`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Simulation Results Display */}
      {simulationResult && (
        <div className="bg-surface border border-border rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <span>Simulation Outcomes: Baseline vs. Capacity-Optimized</span>
                {simulationResult.optimized_results.is_feasible ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Feasible Plan</span>
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 font-semibold">
                    Infeasible
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Evaluated under {demandMultiplier}x demand surge, {capacityMultiplier}x capacity adjustment, and{' '}
                {excludedSites.length} site exclusions.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-400">Violations Prevented by Optimization:</span>
              <div className="text-lg font-bold text-emerald-400">
                +{simulationResult.differential.capacity_violations_prevented.toLocaleString()} persons
              </div>
            </div>
          </div>

          {/* Comparative Chart */}
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#1F293D',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
                <Bar dataKey="Distance Baseline" fill="#F87171" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Capacity-Optimized (LP)" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Key Simulation Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-[#0E1526] p-3 rounded-lg border border-border">
              <span className="text-gray-400">Baseline Capacity Violations:</span>
              <div className="text-lg font-bold text-rose-400 mt-0.5">
                {simulationResult.baseline_results.capacity_violations_total.toLocaleString()} persons
              </div>
              <span className="text-[11px] text-gray-400">
                {simulationResult.baseline_results.overloaded_sites_count} overloaded candidate sites
              </span>
            </div>

            <div className="bg-[#0E1526] p-3 rounded-lg border border-border">
              <span className="text-gray-400">Optimized Population Accommodated:</span>
              <div className="text-lg font-bold text-cyan-300 mt-0.5">
                {simulationResult.optimized_results.population_accommodated_within_capacity.toLocaleString()}{' '}
                <span className="text-xs text-gray-400">
                  ({simulationResult.optimized_results.population_served_pct}%)
                </span>
              </div>
              <span className="text-[11px] text-gray-400">
                Strict 0% capacity violation guarantee
              </span>
            </div>

            <div className="bg-[#0E1526] p-3 rounded-lg border border-border">
              <span className="text-gray-400">Average Relocation Distance:</span>
              <div className="text-lg font-bold text-amber-300 mt-0.5">
                {simulationResult.optimized_results.average_distance_km} km
              </div>
              <span className="text-[11px] text-gray-400">
                vs. {simulationResult.baseline_results.average_distance_km} km baseline distance
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
