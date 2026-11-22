import React, { useEffect, useState } from 'react';
import { Activity, MapPin, Database } from 'lucide-react';
import { fetchHealth } from '../../services/api';

interface NavbarProps {
  onToggleSidebar?: () => void;
  activeDataMode?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeDataMode = 'demo' }) => {
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((data) => setServerOnline(data.status === 'online'))
      .catch(() => setServerOnline(false));
  }, []);

  return (
    <header className="h-16 border-b border-[#1F293D] bg-[#0E1526]/90 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Tagline */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-lg bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center p-1.5 shadow-lg shadow-cyan-950/50">
          <img src="/logo.svg" alt="GeoSafe AI Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">
              GeoSafe AI
            </span>
            <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/40">
              SIH26191
            </span>
          </div>
          <p className="text-[11px] text-gray-400 hidden sm:block">
            Predict Hazards. Plan Safer Futures.
          </p>
        </div>
      </div>

      {/* District & System Status Badges */}
      <div className="flex items-center space-x-3">
        {/* Active District Tag */}
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-md bg-surface border border-border text-xs text-gray-300">
          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
          <span>Dehradun, Uttarakhand</span>
        </div>

        {/* Data Mode Indicator */}
        <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-md border text-xs font-medium ${
          activeDataMode === 'real'
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
        }`}>
          <Database className="w-3.5 h-3.5" />
          <span className="capitalize">{activeDataMode === 'real' ? 'Real-Data Mode' : 'Demo Mode (Physically Grounded)'}</span>
        </div>

        {/* Backend Connectivity Status */}
        <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-gray-300">
          <Activity className={`w-3.5 h-3.5 ${
            serverOnline === true ? 'text-emerald-400 animate-pulse' :
            serverOnline === false ? 'text-rose-500' : 'text-gray-500'
          }`} />
          <span className="hidden sm:inline">
            {serverOnline === true ? 'API Connected' : serverOnline === false ? 'API Offline' : 'Connecting...'}
          </span>
        </div>
      </div>
    </header>
  );
};
