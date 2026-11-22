import React from 'react';
import {
  Layers,
  Code,
  Compass,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { PageId } from '../components/layout/Sidebar';

interface AboutProps {
  onNavigate: (page: PageId) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header */}
      <div className="p-6 rounded-xl bg-gradient-to-r from-surface via-[#111C33] to-[#0E1526] border border-border space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-semibold uppercase tracking-wider">
            Smart India Hackathon 2026
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-semibold">
            PS ID: SIH26191
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 font-semibold">
            Group G4
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          GeoSafe AI — Intelligent Hazard Red-Zone Identification &amp; Relocation Planning
        </h1>

        <p className="text-xs md:text-sm text-gray-300 max-w-4xl leading-relaxed">
          Official Project Topic: <em>Intelligent Identification of Hazard-Based Red Zones, Carrying Capacity Assessment, and Immediate Relocation Needs for Vulnerable Habitations</em> under the <strong>Ministry of Home Affairs</strong>.
        </p>
      </div>

      {/* Problem & Vision Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-rose-400 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-rose-400" />
            <span>The Disaster Management Problem</span>
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            Vulnerable habitations across fragile mountainous corridors sit directly in known hazard zones—facing chronic slope destabilization, debris flows, and flash floods—and are historically relocated <strong>only after a catastrophic disaster has already destroyed them</strong>.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Current emergency response relies heavily on ad-hoc post-disaster temporary tent encampments or distance-only nearest allocation, which repeatedly overwhelms local water and sanitation resources, triggering secondary public health crises.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-cyan-400 flex items-center space-x-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Our Proactive AI Vision</span>
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            GeoSafe AI bridges terrain physics and civil decision-support by identifying vulnerable habitations <strong>before</strong> disasters strike, rigorously estimating the multi-resource carrying capacity of safe locations, and computing mathematically optimal relocation assignments.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            By enforcing capacity upper bounds via constrained linear programming, our system guarantees zero site saturation while minimizing displaced travel distance.
          </p>
        </div>
      </div>

      {/* End-to-End System Architecture */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <Layers className="w-4 h-4 text-teal-400" />
          <span>End-to-End System Architecture</span>
        </h2>

        {/* Visual Pipeline Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase">Step 1: Ingestion</span>
            <div className="font-semibold text-white">Geospatial Processing</div>
            <p className="text-[11px] text-gray-400">
              geoBoundaries, SRTM 30m DEM, CHIRPS rainfall, and WorldPop clipped to ~500m cells.
            </p>
          </div>

          <div className="bg-[#0E1526] p-3 rounded-lg border border-border space-y-1">
            <span className="text-[10px] font-bold text-rose-400 uppercase">Step 2: Machine Learning</span>
            <div className="font-semibold text-white">Random Forest Classifier</div>
            <p className="text-[11px] text-gray-400">
              Ensemble classifier with spatial block cross-validation, predicting Red/Orange/Green zones.
            </p>
          </div>

          <div className="bg-[#0E1526] p-3 rounded-lg border border-border space-y-1">
            <span className="text-[10px] font-bold text-emerald-400 uppercase">Step 3: Capacity Engine</span>
            <div className="font-semibold text-white">Multi-Resource Assessment</div>
            <p className="text-[11px] text-gray-400">
              Sphere norms: min(Space, Water, Sanitation) - Existing Occupancy = Available Capacity.
            </p>
          </div>

          <div className="bg-[#0E1526] p-3 rounded-lg border border-border space-y-1">
            <span className="text-[10px] font-bold text-blue-400 uppercase">Step 4: Optimization</span>
            <div className="font-semibold text-white">Constrained Linear Program</div>
            <p className="text-[11px] text-gray-400">
              SciPy HiGHS solver eliminates 100% of capacity violations vs distance-only baseline.
            </p>
          </div>
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <Code className="w-4 h-4 text-cyan-400" />
          <span>Core Technologies &amp; Libraries</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-cyan-400 block font-bold">FastAPI</strong>
            <span className="text-[10px] text-gray-400">Python REST Backend</span>
          </div>
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-teal-400 block font-bold">Scikit-learn</strong>
            <span className="text-[10px] text-gray-400">Random Forest &amp; Metrics</span>
          </div>
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-blue-400 block font-bold">SciPy Optimization</strong>
            <span className="text-[10px] text-gray-400">Linear Programming LP</span>
          </div>
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-cyan-300 block font-bold">React + Vite</strong>
            <span className="text-[10px] text-gray-400">TypeScript SPA</span>
          </div>
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-emerald-400 block font-bold">Leaflet.js</strong>
            <span className="text-[10px] text-gray-400">GIS Interactive Map</span>
          </div>
          <div className="bg-[#0E1526] p-3 rounded-lg border border-border text-center">
            <strong className="text-amber-400 block font-bold">GeoPandas</strong>
            <span className="text-[10px] text-gray-400">Shapely &amp; PyProj</span>
          </div>
        </div>
      </div>

      {/* Quick Navigation Footer */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-surface to-[#151E33] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white">Preparing for your Project Defense / Viva?</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Study the comprehensive 30+ Questions and Answers guide in <code>docs/viva-guide.md</code>.
          </p>
        </div>
        <button
          onClick={() => onNavigate('ai-performance')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition-all"
        >
          <span>View Model Metrics</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
