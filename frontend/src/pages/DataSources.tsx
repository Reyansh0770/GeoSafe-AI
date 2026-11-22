import React, { useEffect, useState } from 'react';
import {
  Database,
  ExternalLink,
  ShieldAlert,
  FileText,
  Calculator
} from 'lucide-react';
import { fetchDatasets } from '../services/api';
import { DataSourceItem } from '../types';

export const DataSources: React.FC = () => {
  const [manifest, setManifest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDatasets()
      .then((data) => setManifest(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Loading dataset provenance and methodology documentation...</p>
      </div>
    );
  }

  const sources: DataSourceItem[] = manifest?.sources || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-surface border border-border">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Database className="w-5 h-5 text-cyan-400" />
            <span>Public Data Sources &amp; Mathematical Methodology</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Complete provenance, licensing, spatial resolutions, and mathematical formulations for Smart India Hackathon 2026.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-[#0E1526] px-3 py-1.5 rounded-lg border border-border text-xs text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          <span className="font-semibold">Active Mode: {manifest?.active_data_mode?.toUpperCase() || 'DEMO'}</span>
        </div>
      </div>

      {/* Dataset Provenance Manifest Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <span>Integrated Geospatial Datasets</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((src) => (
            <div
              key={src.id}
              className="bg-surface border border-border rounded-xl p-4 space-y-2.5 hover:border-cyan-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-800/40">
                    {src.category}
                  </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-cyan-300 flex items-center space-x-1 text-xs"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <h3 className="text-sm font-bold text-white mt-2">{src.name}</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">{src.description}</p>
              </div>

              <div className="pt-2 border-t border-border grid grid-cols-2 gap-2 text-[11px] text-gray-400">
                <div>
                  <span className="text-gray-500 block">Provider:</span>
                  <span className="text-gray-300 font-medium truncate block">{src.provider}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Resolution:</span>
                  <span className="text-gray-300 font-medium">{src.spatial_resolution}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">License:</span>
                  <span className="text-emerald-400 font-medium">{src.license}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">CRS:</span>
                  <span className="text-cyan-300 font-mono">{src.crs}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mathematical Formulations Section */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <Calculator className="w-4 h-4 text-emerald-400" />
          <span>Core Mathematical &amp; Algorithmic Formulations</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
          {/* Capacity Formulation */}
          <div className="bg-[#0E1526] p-4 rounded-xl border border-border space-y-2.5">
            <h3 className="font-bold text-emerald-300 text-sm flex items-center space-x-1.5">
              <span>1. Multi-Resource Carrying Capacity Formulation</span>
            </h3>
            <p className="text-gray-400 text-[11px]">
              Carrying capacity cannot be calculated using land area alone. For each candidate site <em>j</em>, the total usable human capacity is bounded by the minimum among shelter space, potable water supply, and sanitation infrastructure:
            </p>
            <div className="p-3 bg-[#090D16] rounded-lg font-mono text-[11px] text-cyan-300 border border-border/80">
              C_usable(j) = min( Space(j)/S_norm, Water(j)/W_norm, Sanitation(j) )<br />
              C_available(j) = max( 0, C_usable(j) - Occupancy(j) )
            </div>
            <p className="text-gray-400 text-[11px]">
              Where <code>S_norm = 25 m&sup2; / person</code> and <code>W_norm = 70 L / capita / day</code> (Sphere Humanitarian Standards). Available net capacity is guaranteed non-negative.
            </p>
          </div>

          {/* Relocation Optimization Formulation */}
          <div className="bg-[#0E1526] p-4 rounded-xl border border-border space-y-2.5">
            <h3 className="font-bold text-cyan-300 text-sm flex items-center space-x-1.5">
              <span>2. Capacity-Constrained Linear Programming (LP)</span>
            </h3>
            <p className="text-gray-400 text-[11px]">
              We formulate relocation as a multi-objective optimization via Big-M scalarization: strictly maximizing accommodated population while minimizing population-weighted distance:
            </p>
            <div className="p-3 bg-[#090D16] rounded-lg font-mono text-[11px] text-emerald-300 border border-border/80">
              min &Sigma;_(i,j) ( - M + Dist(i,j) ) &times; x_(i,j)<br />
              s.t. &Sigma;_j x_(i,j) &le; Demand(i)&nbsp;&nbsp;&forall; settlement i<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&Sigma;_i x_(i,j) &le; C_available(j)&nbsp;&nbsp;&forall; site j<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x_(i,j) &ge; 0, x_(i,j) = 0 if Dist(i,j) &gt; MaxDist
            </div>
            <p className="text-gray-400 text-[11px]">
              Because <code>M = 10,000 &gt;&gt; Dist(i,j)</code>, accommodating an additional person always mathematically dominates minimizing distance, guaranteeing the absolute maximum feasible evacuation.
            </p>
          </div>
        </div>
      </div>

      {/* Assumptions and Academic Disclaimer */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-surface to-[#161F33] border border-amber-900/40 text-xs text-gray-300 space-y-2">
        <div className="flex items-center space-x-2 text-amber-400 font-semibold text-sm">
          <ShieldAlert className="w-5 h-5" />
          <span>Assumptions, Uncertainties &amp; Operational Disclaimer</span>
        </div>
        <p className="text-gray-400 text-[11px] leading-relaxed">
          {manifest?.disclaimer ||
            'GeoSafe AI is an academic decision-support prototype developed for Smart India Hackathon 2026. Predictions and relocation assignments represent mathematical optimizations based on public datasets and documented planning norms, and must not be used as official civil defence or certified emergency evacuation orders.'}
        </p>
        <ul className="list-disc pl-5 text-[11px] text-gray-400 space-y-1 pt-1">
          <li>
            <strong>Distance Metric:</strong> Relocation links use WGS84 geodesic great-circle distances. In mountainous Himalayan terrain, actual road distance and transit times depend on winding topography, landslide roadblocks, and bridge conditions.
          </li>
          <li>
            <strong>Low Susceptibility Interpretation:</strong> A classification of "Low Susceptibility" (Green) denotes lower relative slope failure propensity under historical rainfall norms, NOT a permanent guarantee of zero natural disaster risk.
          </li>
          <li>
            <strong>Community Splitting:</strong> The linear programming relaxation permits dividing settlement populations among multiple candidate sites when a single site lacks sufficient carrying capacity. In physical operations, preserving household integrity is paramount.
          </li>
        </ul>
      </div>
    </div>
  );
};
