import React, { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  CircleMarker,
  Popup,
  Polyline,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { ZoneFeature, Settlement, SafeZone, Assignment } from '../../types';

interface DistrictMapProps {
  zones?: ZoneFeature[];
  boundaryGeojson?: any;
  settlements?: Settlement[];
  safeZones?: SafeZone[];
  assignments?: Assignment[];
  selectedZoneId?: string | null;
  onSelectZone?: (zoneId: string) => void;
  showBoundary?: boolean;
  showHazardGrid?: boolean;
  showSettlements?: boolean;
  showSafeZones?: boolean;
  showRelocationLinks?: boolean;
  hazardFilter?: string | null;
  heightClass?: string;
}

// Helper to auto-fit bounds when boundary loads
function MapBoundsController({ boundaryGeojson }: { boundaryGeojson?: any }) {
  const map = useMap();
  useEffect(() => {
    if (boundaryGeojson && boundaryGeojson.features && boundaryGeojson.features.length > 0) {
      try {
        const geoLayer = L.geoJSON(boundaryGeojson);
        map.fitBounds(geoLayer.getBounds(), { padding: [20, 20], maxZoom: 11 });
      } catch (e) {
        // fallback center
        map.setView([30.3165, 78.0322], 10);
      }
    }
  }, [boundaryGeojson, map]);
  return null;
}

export const DistrictMap: React.FC<DistrictMapProps> = ({
  zones = [],
  boundaryGeojson,
  settlements = [],
  safeZones = [],
  assignments = [],
  selectedZoneId,
  onSelectZone,
  showBoundary = true,
  showHazardGrid = true,
  showSettlements = true,
  showSafeZones = true,
  showRelocationLinks = true,
  hazardFilter = null,
  heightClass = 'h-[580px]'
}) => {
  const mapCenter: [number, number] = [30.3165, 78.0322]; // Dehradun centroid

  const getZoneStyle = (feature: any) => {
    const props = feature?.properties || {};
    const hazard = props.hazard_label;
    const isSelected = props.zone_id === selectedZoneId;

    let fillColor = '#6B7280'; // grey
    let fillOpacity = 0.35;

    if (hazard === 'High') {
      fillColor = '#EF4444'; // Red
      fillOpacity = isSelected ? 0.8 : 0.55;
    } else if (hazard === 'Moderate') {
      fillColor = '#F97316'; // Orange
      fillOpacity = isSelected ? 0.75 : 0.45;
    } else if (hazard === 'Low') {
      fillColor = '#10B981'; // Green
      fillOpacity = isSelected ? 0.7 : 0.35;
    }

    return {
      fillColor,
      fillOpacity,
      color: isSelected ? '#38BDF8' : '#1E293B',
      weight: isSelected ? 3 : 1,
      dashArray: isSelected ? '' : '1, 2'
    };
  };

  const onEachZoneFeature = (feature: any, layer: L.Layer) => {
    const props = feature.properties || {};
    layer.on({
      click: () => {
        if (onSelectZone) {
          onSelectZone(props.zone_id);
        }
      }
    });
  };

  const filteredZones = hazardFilter
    ? zones.filter((z) => z.properties.hazard_label?.toLowerCase() === hazardFilter.toLowerCase())
    : zones;

  const [isLightMode, setIsLightMode] = useState<boolean>(() =>
    document.documentElement.classList.contains('light')
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLightMode(document.documentElement.classList.contains('light'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const tileUrl = isLightMode
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
  const tileAttribution = '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, DeLorme, NAVTEQ';

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-border shadow-2xl`}>
      <MapContainer
        center={mapCenter}
        zoom={10}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <MapBoundsController boundaryGeojson={boundaryGeojson} />

        {/* Dark Theme Base Map Layer (CARTO with key or ESRI Dark Canvas fallback) */}
        <TileLayer
          attribution={tileAttribution}
          url={tileUrl}
          maxZoom={18}
        />

        {/* District Boundary Overlay */}
        {showBoundary && boundaryGeojson && (
          <GeoJSON
            key="district-boundary"
            data={boundaryGeojson}
            style={{
              color: '#06B6D4',
              weight: 2.5,
              dashArray: '6, 6',
              fillColor: '#0B132B',
              fillOpacity: 0.05
            }}
          />
        )}

        {/* Hazard Grid Cells */}
        {showHazardGrid && filteredZones.length > 0 && (
          <GeoJSON
            key={`zones-grid-${filteredZones.length}-${selectedZoneId || 'none'}-${hazardFilter || 'all'}`}
            data={
              {
                type: 'FeatureCollection',
                features: filteredZones
              } as any
            }
            style={getZoneStyle}
            onEachFeature={onEachZoneFeature}
          />
        )}

        {/* Relocation Assignment Links (OD Lines) */}
        {showRelocationLinks &&
          assignments.map((link, idx) => (
            <Polyline
              key={`link-${link.settlement_id}-${link.site_id}-${idx}`}
              positions={[
                [link.origin_lat, link.origin_lon],
                [link.dest_lat, link.dest_lon]
              ]}
              pathOptions={{
                color: '#38BDF8', // Cyan/Sky blue
                weight: Math.min(6, Math.max(1.8, link.assigned_population / 250)),
                opacity: 0.85,
                dashArray: '4, 6'
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-cyan-400">Proposed Relocation Link</p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">From:</span> {link.settlement_name}
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">To:</span> {link.site_name}
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Relocated Population:</span>{' '}
                    <strong className="text-emerald-400">{link.assigned_population} persons</strong>
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Geodesic Distance:</span> {link.distance_km} km
                  </p>
                </div>
              </Popup>
            </Polyline>
          ))}

        {/* Vulnerable Settlement Markers */}
        {showSettlements &&
          settlements.map((s) => (
            <CircleMarker
              key={s.settlement_id}
              center={[s.latitude, s.longitude]}
              radius={7}
              pathOptions={{
                fillColor: '#EF4444',
                fillOpacity: 0.9,
                color: '#FFFFFF',
                weight: 1.5
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-red-400">{s.name}</p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Hazard:</span>{' '}
                    <span className="text-red-400 font-semibold">{s.hazard_susceptibility} Susceptibility</span>
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Relocation Demand:</span>{' '}
                    <strong className="text-white">{s.relocation_demand || s.population} persons</strong>
                  </p>
                  <p className="text-gray-400 text-[11px]">{s.data_source}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* Candidate Safe Site Markers */}
        {showSafeZones &&
          safeZones.map((site) => (
            <CircleMarker
              key={site.site_id}
              center={[site.latitude, site.longitude]}
              radius={9}
              pathOptions={{
                fillColor: site.is_excluded ? '#6B7280' : '#10B981',
                fillOpacity: 0.95,
                color: '#06B6D4',
                weight: 2
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-teal-300">{site.name}</p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Available Net Capacity:</span>{' '}
                    <strong className="text-emerald-400">{site.available_capacity} persons</strong>
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Total Usable:</span> {site.total_usable_capacity} |{' '}
                    <span className="text-gray-400">Occupancy:</span> {site.existing_occupancy}
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Limiting Resource:</span>{' '}
                    <span className="text-amber-300">{site.bottleneck_resource}</span>
                  </p>
                  <p className="text-gray-300">
                    <span className="text-gray-400">Accessibility:</span> {site.road_accessibility}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>

      {/* Floating Map Legend */}
      <div className="absolute bottom-4 left-4 z-20 bg-white/95 dark:bg-[#0E1526]/90 backdrop-blur border border-border rounded-lg p-3 text-xs shadow-xl space-y-1.5 max-w-xs">
        <p className="font-semibold text-slate-800 dark:text-gray-200 text-[11px] uppercase tracking-wider">Map Legend</p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-700 dark:text-gray-300">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-500 inline-block"></span>
            <span>High Hazard (Red)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block"></span>
            <span>Moderate (Orange)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span>
            <span>Low (Green)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-400 border border-cyan-400 inline-block"></span>
            <span>Safe Candidate Site</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 border border-white inline-block"></span>
            <span>Vulnerable Hamlet</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-4 h-0.5 bg-cyan-400 inline-block border-t border-dashed border-cyan-300"></span>
            <span>Relocation Link</span>
          </div>
        </div>
      </div>
    </div>
  );
};
