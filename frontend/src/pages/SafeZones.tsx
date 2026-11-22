import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Droplets,
  Building,
  Users,
  Search,
  HelpCircle,
  MapPin
} from 'lucide-react';
import { fetchSafeZones } from '../services/api';
import { SafeZone } from '../types';

export const SafeZones: React.FC = () => {
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [_loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

  // Dynamic Planning Norms Sliders
  const [spaceNorm, setSpaceNorm] = useState(25);
  const [waterNorm, setWaterNorm] = useState(70);

  useEffect(() => {
    loadSites();
  }, [spaceNorm, waterNorm]);

  async function loadSites() {
    try {
      setLoading(true);
      const data = await fetchSafeZones(spaceNorm, waterNorm);
      setSafeZones(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const filteredSites = safeZones.filter((s) => {
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.site_id.toLowerCase().includes(q) || s.water_source.toLowerCase().includes(q);
  });

  const selectedSite = safeZones.find((s) => s.site_id === selectedSiteId) || safeZones[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-surface border border-border">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Candidate Safe-Zone Carrying Capacity Engine</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Evaluating multi-resource human absorption limits: space shelter norms, potable water availability, and sanitation infrastructure.
          </p>
        </div>

        {/* Planning Norms Sliders Box */}
        <div className="flex flex-wrap items-center gap-4 bg-[#0E1526] p-2.5 rounded-lg border border-border text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Space Norm:</span>
            <input
              type="range"
              min={15}
              max={45}
              value={spaceNorm}
              onChange={(e) => setSpaceNorm(Number(e.target.value))}
              className="w-20 accent-cyan-400"
            />
            <span className="text-cyan-300 font-semibold w-12">{spaceNorm} m&sup2;/p</span>
          </div>
          <div className="flex items-center space-x-2 border-l border-border pl-3">
            <span className="text-gray-400">Water Norm:</span>
            <input
              type="range"
              min={40}
              max={120}
              value={waterNorm}
              onChange={(e) => setWaterNorm(Number(e.target.value))}
              className="w-20 accent-cyan-400"
            />
            <span className="text-teal-300 font-semibold w-14">{waterNorm} lpcd</span>
          </div>
        </div>
      </div>

      {/* Sphere Standards Info Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950/30 to-surface border border-blue-800/30 text-xs text-gray-300 flex items-start space-x-3">
        <HelpCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-blue-200">
            Multi-Resource Bottleneck Principle: Total Usable Capacity = min(Space, Water, Sanitation)
          </p>
          <p className="text-gray-400 leading-relaxed text-[11px]">
            In accordance with the <em>Sphere Humanitarian Standards</em> and Indian Disaster Management guidelines, land area alone never equals human carrying capacity. A site with 10,000 m&sup2; of space cannot accommodate people if potable water or sanitation is saturated. Available net capacity represents total usable capacity minus existing occupancy.
          </p>
        </div>
      </div>

      {/* Candidate Sites Table & Selected Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table of Candidate Safe Zones */}
        <div className="lg:col-span-8 bg-surface border border-border rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Eligible Safe Relocation Sites</h2>
              <p className="text-xs text-gray-400">
                Low-susceptibility valley plains with road and utility connectivity
              </p>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Search safe site..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 bg-[#0E1526] border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
              />
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1526] text-gray-400 uppercase text-[10px] tracking-wider border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Site ID / Name</th>
                  <th className="py-2.5 px-3">Available Net Capacity</th>
                  <th className="py-2.5 px-3">Existing Occupancy</th>
                  <th className="py-2.5 px-3">Binding Bottleneck</th>
                  <th className="py-2.5 px-3">Accessibility</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-gray-300">
                {filteredSites.map((site) => {
                  const isSelected = site.site_id === selectedSite?.site_id;
                  return (
                    <tr
                      key={site.site_id}
                      onClick={() => setSelectedSiteId(site.site_id)}
                      className={`hover:bg-surfaceHover/60 cursor-pointer transition-colors ${
                        isSelected ? 'bg-cyan-950/40 text-cyan-200 font-medium' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">{site.name}</div>
                        <div className="text-[10px] text-gray-400">{site.site_id}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-emerald-400 text-sm">
                          {site.available_capacity.toLocaleString()}
                        </span>{' '}
                        <span className="text-[10px] text-gray-400">persons</span>
                      </td>
                      <td className="py-3 px-3">
                        {site.existing_occupancy.toLocaleString()}{' '}
                        <span className="text-[10px] text-gray-400">({site.utilization_pct}%)</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-950 text-amber-300 border border-amber-800">
                          {site.bottleneck_resource}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-gray-300 text-[11px]">{site.road_accessibility}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSiteId(site.site_id);
                          }}
                          className="px-2 py-1 rounded bg-[#0E1526] hover:bg-cyan-900/50 text-cyan-300 border border-border text-[11px]"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Candidate Detailed Capacity Card */}
        {selectedSite && (
          <div className="lg:col-span-4 bg-surface border border-border rounded-xl p-5 space-y-4">
            <div className="border-b border-border pb-3">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Candidate Capacity Breakdown
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">{selectedSite.name}</h3>
              <p className="text-xs text-gray-400 flex items-center space-x-1 mt-0.5">
                <MapPin className="w-3 h-3 text-gray-500" />
                <span>
                  {selectedSite.latitude.toFixed(4)}&deg; N, {selectedSite.longitude.toFixed(4)}&deg; E
                </span>
              </p>
            </div>

            {/* Capacity KPI Highlights */}
            <div className="bg-[#0E1526] p-3.5 rounded-lg border border-border space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-gray-400">Net Available Capacity:</span>
                <span className="text-xl font-bold text-emerald-400">
                  {selectedSite.available_capacity.toLocaleString()} persons
                </span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${Math.min(100, selectedSite.utilization_pct)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400">
                <span>Existing Occupancy: {selectedSite.existing_occupancy}</span>
                <span>Total Usable: {selectedSite.total_usable_capacity}</span>
              </div>
            </div>

            {/* Multi-Resource Bottleneck Breakdown */}
            <div className="space-y-2 text-xs">
              <span className="text-[11px] font-semibold text-gray-300 block">
                Resource Dimension Capacities:
              </span>

              <div className="p-2.5 rounded-lg bg-[#0E1526] border border-border flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Building className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="text-gray-200">Space Capacity</div>
                    <div className="text-[10px] text-gray-400">
                      {selectedSite.land_area_sqm.toLocaleString()} m&sup2; @ {spaceNorm} m&sup2;/p
                    </div>
                  </div>
                </div>
                <strong className="text-white text-sm">{selectedSite.space_capacity.toLocaleString()}</strong>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0E1526] border border-border flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="text-gray-200">Potable Water Capacity</div>
                    <div className="text-[10px] text-gray-400">{selectedSite.water_source}</div>
                  </div>
                </div>
                <strong className="text-white text-sm">{selectedSite.water_capacity.toLocaleString()}</strong>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0E1526] border border-border flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="text-gray-200">Sanitation Capacity</div>
                    <div className="text-[10px] text-gray-400">Packaged / Municipal Utility</div>
                  </div>
                </div>
                <strong className="text-white text-sm">
                  {selectedSite.sanitation_capacity.toLocaleString()}
                </strong>
              </div>
            </div>

            {/* Civil Accessibility Info */}
            <div className="pt-2 border-t border-border space-y-1.5 text-xs text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-400">Distance to Hospital:</span>
                <span>{selectedSite.distance_to_hospital_km} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Distance to School:</span>
                <span>{selectedSite.distance_to_school_km} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Verification Status:</span>
                <span className="text-emerald-400 font-semibold">{selectedSite.verification_status}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
