import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  Target, 
  Activity, 
  ArrowUpRight, 
  Cpu, 
  BrainCircuit,
  Clock,
  Globe,
  MessageSquare,
  Palette,
  Gamepad2,
  RefreshCw,
  Compass,
  Image as ImageIcon,
  Presentation
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../lib/ToastContext';

interface Agent {
  id: number;
  name: string;
  role: string;
  performance: number;
}

interface Project {
  id: number;
  title: string;
  type: string;
  status: string;
  progress: number;
  deadline: string;
}

const Dashboard = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState({ capital: 1000000, revenue: 0, growth: 0 });
  const [syncing, setSyncing] = useState(false);
  const { showToast } = useToast();

  const fetchData = async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const [s, a, p] = await Promise.all([
        fetch('/api/stats').then(res => res.json()),
        fetch('/api/agents').then(res => res.json()),
        fetch('/api/projects').then(res => res.json())
      ]);
      setStats(s);
      setAgents(a);
      setProjects(p);
      if (!silent) showToast('Neural data synchronized', 'success');
    } catch (err) {
      if (!silent) showToast('Synchronization failed', 'error');
    } finally {
      if (!silent) setSyncing(false);
    }
  };

  // Auto-sync projects progress on dashboard every 30 seconds to save API quota
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData(true);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const metrics = [
    { label: 'Active Agents', value: agents.length, icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { label: 'Live Projects', value: projects.filter(p => p.status === 'active').length, icon: Target, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Success Rate', value: '94.2%', icon: Activity, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Neural Load', value: '62%', icon: Cpu, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  ];

  const getProjectIcon = (type: string) => {
    switch (type) {
      case 'website': return <Globe size={24} className="text-blue-400" />;
      case 'chatbot': return <MessageSquare size={24} className="text-green-400" />;
      case 'branding': return <Palette size={24} className="text-purple-400" />;
      case 'game': return <Gamepad2 size={24} className="text-orange-400" />;
      case 'research': return <Compass size={24} className="text-cyan-400" />;
      case 'visuals': return <ImageIcon size={24} className="text-pink-400" />;
      case 'presentation': return <Presentation size={24} className="text-yellow-400" />;
      default: return <Globe size={24} className="text-blue-400" />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Operation Overview</h1>
          <p className="text-slate-400 mt-1">Real-time neural network performance and agency metrics.</p>
        </div>
        <button 
          onClick={() => fetchData()}
          disabled={syncing}
          className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center gap-2 hover:bg-cyan-500/20 transition-all disabled:opacity-50"
        >
          <RefreshCw size={16} className={`text-cyan-400 ${syncing ? 'animate-spin' : ''}`} />
          <span className="text-sm font-mono text-cyan-400">SYNC: {new Date().toLocaleTimeString()}</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={m.label}
            className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/5 hover:border-white/10 transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${m.bg}`}>
                <m.icon size={24} className={m.color} />
              </div>
              <ArrowUpRight size={20} className="text-slate-600 group-hover:text-white transition-colors" />
            </div>
            <p className="text-slate-400 text-sm font-medium">{m.label}</p>
            <p className="text-2xl font-bold text-white mt-1">{m.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Projects */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <BrainCircuit size={20} className="text-purple-400" />
              Active Operations
            </h2>
            <Link to="/projects" className="text-sm text-cyan-400 hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {projects.slice(0, 5).map((project) => (
              <div key={project.id} className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/5 flex items-center justify-between group hover:border-cyan-500/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center">
                    {getProjectIcon(project.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white group-hover:text-cyan-400 transition-colors">{project.title}</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{project.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={false}
                        animate={{ width: `${project.progress}%` }}
                        className="bg-cyan-500 h-full" 
                      />
                    </div>
                    <span className="text-xs font-mono text-slate-400">{project.progress}%</span>
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Deadline: {new Date(project.deadline).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="p-12 text-center border-2 border-dashed border-white/5 rounded-2xl">
                <p className="text-slate-500">No active projects. Initialize a new operation.</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Agents */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users size={20} className="text-cyan-400" />
            Top Performers
          </h2>
          <div className="space-y-4">
            {agents.slice(0, 5).map((agent) => (
              <div key={agent.id} className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/5 flex items-center gap-4">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[#0a0a0a] rounded-full" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{agent.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase">{agent.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-cyan-400">{agent.performance}%</p>
                  <p className="text-[10px] text-slate-500 uppercase">Eff.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
