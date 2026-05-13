import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Settings, 
  TrendingUp, 
  Zap, 
  Cpu, 
  DollarSign,
  BrainCircuit,
  Bell,
  HardDrive
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ToastProvider, useToast } from './lib/ToastContext';

// Pages
import Dashboard from './pages/Dashboard';
import AgentRoster from './pages/AgentRoster';
import ProjectCenter from './pages/ProjectCenter';
import Workflow from './pages/Workflow';
import ControlPanel from './pages/ControlPanel';
import NeuralStorage from './pages/NeuralStorage';

const AppContent = () => {
  return (
    <div className="flex h-screen bg-[#050505] text-slate-200 font-sans overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents" element={<AgentRoster />} />
            <Route path="/projects" element={<ProjectCenter />} />
            <Route path="/workflow" element={<Workflow />} />
            <Route path="/settings" element={<ControlPanel />} />
            <Route path="/storage" element={<NeuralStorage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ToastProvider>
      <Router>
        <AppContent />
      </Router>
    </ToastProvider>
  );
};

const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/agents', icon: Users, label: 'AI Agents' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/workflow', icon: BrainCircuit, label: 'Workflows' },
    { path: '/storage', icon: HardDrive, label: 'Neural Storage' },
    { path: '/settings', icon: Settings, label: 'Control Panel' },
  ];

  return (
    <div className="w-64 bg-[#0a0a0a] border-r border-white/5 flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
          <Cpu size={20} className="text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
          NEURAL CORE
        </span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-white/10 text-cyan-400' 
                  : 'hover:bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-cyan-400' : 'group-hover:text-cyan-400'} />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-white/5">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-purple-500/5 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider">System Status</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
          <p className="text-sm font-semibold text-white">All Systems Nominal</p>
          <div className="mt-3 w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-cyan-500 h-full w-[82%]" />
          </div>
        </div>
      </div>
    </div>
  );
};

const Header = () => {
  const [stats, setStats] = useState({ capital: 1000000, revenue: 0, growth: 0 });
  const { showToast } = useToast();

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));
  }, []);

  const handleZapClick = () => {
    showToast('Neural synchronization triggered', 'info');
  };

  const handleProfileClick = () => {
    showToast('Admin profile access restricted', 'error');
  };

  return (
    <header className="h-20 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 px-8 flex items-center justify-between z-10 shrink-0">
      <div className="flex items-center gap-8">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">Total Capital</span>
          <div className="flex items-center gap-2">
            <DollarSign size={16} className="text-green-400" />
            <span className="text-xl font-bold text-white tracking-tight">
              {stats.capital?.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">Growth Rate</span>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-cyan-400" />
            <span className="text-xl font-bold text-white tracking-tight">
              +{stats.growth}%
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={handleZapClick}
          className="p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors relative group"
        >
          <Zap size={20} className="text-yellow-400 group-hover:scale-110 transition-transform" />
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#050505]" />
        </button>
        <button className="p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
          <Bell size={20} className="text-slate-400" />
        </button>
        <div 
          onClick={handleProfileClick}
          className="flex items-center gap-3 pl-4 border-l border-white/10 cursor-pointer group"
        >
          <div className="text-right">
            <p className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">Admin Unit</p>
            <p className="text-[10px] text-slate-500 uppercase">Core Access</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10 group-hover:border-cyan-500/50 transition-all" />
        </div>
      </div>
    </header>
  );
};

export default App;
