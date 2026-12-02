import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  Users,
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingUp,
  Map,
  Compass
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { fetchDashboardSummary, fetchZones, fetchDistrictBoundary, fetchSettlements, fetchSafeZones } from '../services/api';
import { DashboardData, ZoneFeature, Settlement, SafeZone } from '../types';
import { DistrictMap } from '../components/maps/DistrictMap';
import { PageId } from '../components/layout/Sidebar';

interface DashboardProps {
  onNavigate: (page: PageId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [summary, setSummary] = useState<DashboardData | null>(null);
  const [zones, setZones] = useState<ZoneFeature[]>([]);
  const [boundary, setBoundary] = useState<any>(null);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [sumRes, zonesRes, boundRes, settleRes, safeRes] = await Promise.all([
          fetchDashboardSummary(),
          fetchZones(),
          fetchDistrictBoundary(),
          fetchSettlements(),
          fetchSafeZones()
        ]);
        setSummary(sumRes);
        setZones(zonesRes.features);
        setBoundary(boundRes);
        setSettlements(settleRes);
        setSafeZones(safeRes);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Loading Dehradun district geospatial intelligence...</p>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-8 text-center bg-surface border border-rose-900/40 rounded-xl m-6">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h3 className="text-lg font-semibold text-rose-300">Unable to load dashboard</h3>
        <p className="text-sm text-gray-400 mt-1">{error || 'Server did not respond'}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Hazard distribution chart data
  const hazardChartData = [
    { name: 'High (Red)', value: summary.high_hazard_cells, color: '#EF4444' },
    { name: 'Moderate (Orange)', value: summary.moderate_hazard_cells, color: '#F97316' },
    { name: 'Low (Green)', value: summary.low_hazard_cells, color: '#10B981' }
  ];

  // Comparison chart data
  const comparisonData = [
    {
      metric: 'Accommodated Population',
      'Distance Baseline': summary.baseline_accommodated,
      'Capacity-Optimized': summary.optimized_accommodated
    },
    {
      metric: 'Unassigned Demand',
      'Distance Baseline': summary.vulnerable_population - summary.baseline_accommodated,
      'Capacity-Optimized': summary.vulnerable_population - summary.optimized_accommodated
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-surface to-slate-100 dark:from-surface dark:to-[#131D31] border border-border">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Dehradun District Disaster & Relocation Dashboard
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800 font-medium">
              Landslide Hazard Model
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Ministry of Home Affairs &bull; Smart India Hackathon 2026 (PS: SIH26191) &bull; Group G4
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('relocation')}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-lg shadow-cyan-900/40 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Generate Relocation Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Cells & Red Zones */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium">Classified Terrain Grid</span>
            <Map className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white">{summary.total_cells}</span>
            <span className="text-xs font-semibold text-rose-400 flex items-center space-x-1">
              <AlertTriangle className="w-3 h-3" />
              <span>{summary.high_hazard_cells} Red Zones</span>
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            ~500m cells across 3,088 km&sup2; district frame
          </p>
        </div>

        {/* Vulnerable Population */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium">Vulnerable Habitations</span>
            <Users className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-rose-400">
              {summary.vulnerable_population.toLocaleString()}
            </span>
            <span className="text-xs text-gray-400">persons</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Exposed in high-slope mountain scarp settlements
          </p>
        </div>

        {/* Available Capacity */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium">Candidate Safe Capacity</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-400">
              {summary.total_available_capacity.toLocaleString()}
            </span>
            <span className="text-xs text-gray-400">{summary.num_candidate_sites} valley sites</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Net capacity after space, water &amp; sanitation bottlenecks
          </p>
        </div>

        {/* Optimization Feasibility */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium">Relocation Feasibility</span>
            {summary.overall_relocation_feasibility ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-cyan-300">
              {summary.optimized_served_pct}%
            </span>
            <span className="text-xs font-medium text-emerald-400">
              100% Feasible Plan
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Baseline nearest-site served only {summary.baseline_served_pct}% safely
          </p>
        </div>
      </div>

      {/* Main District Map Preview */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>District Hazard &amp; Habitation Geography</span>
              <span className="text-[11px] font-normal text-gray-400">
                (Click any zone to inspect physical parameters)
              </span>
            </h2>
          </div>
          <button
            onClick={() => onNavigate('hazard')}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>Open Full Hazard Explorer</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <DistrictMap
          zones={zones}
          boundaryGeojson={boundary}
          settlements={settlements}
          safeZones={safeZones}
          showRelocationLinks={false}
          onSelectZone={(_zoneId) => {
            onNavigate('hazard');
          }}
          heightClass="h-[460px]"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hazard Susceptibility Distribution */}
        <div className="bg-surface border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Hazard Susceptibility Distribution</span>
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Proportion of district terrain cells classified by Random Forest model
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={hazardChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                >
                  {hazardChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#1F293D',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Baseline vs Optimized Comparison */}
        <div className="bg-surface border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>Baseline vs. Optimized Relocation Performance</span>
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Comparing distance-only allocation against capacity-constrained optimization
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <XAxis dataKey="metric" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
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
                <Bar dataKey="Capacity-Optimized" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
