import React from 'react';
import {
  LayoutDashboard,
  AlertTriangle,
  ShieldCheck,
  Navigation,
  Sliders,
  Brain,
  Database,
  Info,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export type PageId =
  | 'dashboard'
  | 'hazard'
  | 'safezones'
  | 'relocation'
  | 'simulator'
  | 'ai-performance'
  | 'data-sources'
  | 'about';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  collapsed,
  onToggleCollapse
}) => {
  const navItems: Array<{ id: PageId; label: string; icon: React.ElementType; badge?: string }> = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'hazard', label: 'Hazard Analysis', icon: AlertTriangle, badge: 'ML' },
    { id: 'safezones', label: 'Safe-Zone Assessment', icon: ShieldCheck },
    { id: 'relocation', label: 'Relocation Planner', icon: Navigation, badge: 'Opt' },
    { id: 'simulator', label: 'Scenario Simulator', icon: Sliders },
    { id: 'ai-performance', label: 'AI Performance', icon: Brain },
    { id: 'data-sources', label: 'Data & Methodology', icon: Database },
    { id: 'about', label: 'About Project', icon: Info },
  ];

  return (
    <aside
      className={`bg-[#0D1322] border-r border-[#1F293D] flex flex-col transition-all duration-300 z-30 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Navigation links */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectPage(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center rounded-lg px-3 py-2.5 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/80 to-cyan-900/30 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-950'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-surfaceHover/70'
              } ${collapsed ? 'justify-center' : 'justify-between'}`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-cyan-400' : 'text-gray-400'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!collapsed && item.badge && (
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-gray-800 text-gray-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="p-3 border-t border-[#1F293D]">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-2 rounded-md hover:bg-surfaceHover text-gray-400 hover:text-gray-200 transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
