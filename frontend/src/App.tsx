import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, PageId } from './components/layout/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { HazardAnalysis } from './pages/HazardAnalysis';
import { SafeZones } from './pages/SafeZones';
import { RelocationPlanner } from './pages/RelocationPlanner';
import { Simulator } from './pages/Simulator';
import { AIPerformance } from './pages/AIPerformance';
import { DataSources } from './pages/DataSources';
import { About } from './pages/About';
import { fetchHealth } from './services/api';

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dataMode, setDataMode] = useState<string>('demo');

  useEffect(() => {
    fetchHealth()
      .then((data) => {
        if (data && data.data_mode) {
          setDataMode(data.data_mode);
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={(p) => setActivePage(p)} />;
      case 'hazard':
        return <HazardAnalysis />;
      case 'safezones':
        return <SafeZones />;
      case 'relocation':
        return <RelocationPlanner />;
      case 'simulator':
        return <Simulator />;
      case 'ai-performance':
        return <AIPerformance />;
      case 'data-sources':
        return <DataSources />;
      case 'about':
        return <About onNavigate={(p) => setActivePage(p)} />;
      default:
        return <Dashboard onNavigate={(p) => setActivePage(p)} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-gray-100">
      <Navbar
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeDataMode={dataMode}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activePage={activePage}
          onSelectPage={(page) => setActivePage(page)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-[#090E1A]">
          <div className="max-w-7xl mx-auto">{renderPage()}</div>
        </main>
      </div>
    </div>
  );
};

export default App;
