import React, { useEffect, useState } from 'react';
import { Activity, MapPin, Database, Sun, Moon } from 'lucide-react';
import { fetchHealth } from '../../services/api';

interface NavbarProps {
  onToggleSidebar?: () => void;
  activeDataMode?: string;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeDataMode = 'demo',
  theme = 'dark',
  onToggleTheme
}) => {
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((data) => setServerOnline(data.status === 'online'))
      .catch(() => setServerOnline(false));
  }, []);

  const isDark = theme === 'dark';

  return (
    <header className="h-16 border-b border-border bg-white/90 dark:bg-[#0E1526]/90 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-40 transition-colors duration-200">
      {/* Brand & Tagline */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center p-1.5 shadow-lg shadow-cyan-500/10 dark:shadow-cyan-950/50">
          <img src="/logo.svg" alt="GeoSafe AI Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-600 to-teal-500 dark:from-cyan-400 dark:to-teal-300 bg-clip-text text-transparent">
              GeoSafe AI
            </span>
            <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/40">
              SIH26191
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-gray-400 hidden sm:block">
            Predict Hazards. Plan Safer Futures.
          </p>
        </div>
      </div>

      {/* District, System Status & Theme Toggle */}
      <div className="flex items-center space-x-3">
        {/* Active District Tag */}
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-md bg-surface border border-border text-xs text-slate-700 dark:text-gray-300">
          <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>Dehradun, Uttarakhand</span>
        </div>

        {/* Data Mode Indicator */}
        <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-md border text-xs font-medium ${
          activeDataMode === 'real'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
        }`}>
          <Database className="w-3.5 h-3.5" />
          <span className="capitalize">{activeDataMode === 'real' ? 'Real-Data Mode' : 'Demo Mode (Physically Grounded)'}</span>
        </div>

        {/* Backend Connectivity Status */}
        <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-slate-700 dark:text-gray-300">
          <Activity className={`w-3.5 h-3.5 ${
            serverOnline === true ? 'text-emerald-500 dark:text-emerald-400 animate-pulse' :
            serverOnline === false ? 'text-rose-500' : 'text-gray-500'
          }`} />
          <span className="hidden sm:inline">
            {serverOnline === true ? 'API Connected' : serverOnline === false ? 'API Offline' : 'Connecting...'}
          </span>
        </div>

        {/* Light / Dark Mode Toggle Switch */}
        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            role="switch"
            aria-checked={!isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-surface border border-border hover:bg-surfaceHover transition-colors"
          >
            <Sun className={`w-3.5 h-3.5 transition-colors ${!isDark ? 'text-amber-500' : 'text-gray-500'}`} />
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                isDark ? 'bg-cyan-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                  isDark ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <Moon className={`w-3.5 h-3.5 transition-colors ${isDark ? 'text-cyan-400' : 'text-slate-400'}`} />
          </button>
        )}
      </div>
    </header>
  );
};
