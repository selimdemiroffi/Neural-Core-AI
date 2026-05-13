import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Cpu, 
  Zap, 
  Heart, 
  ShieldCheck,
  Code,
  PenTool,
  MessageSquare,
  BarChart,
  X,
  Loader2,
  Trash2,
  Terminal,
  Globe,
  Search,
  Database,
  Briefcase,
  Megaphone,
  BrainCircuit,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Presentation,
  Compass
} from 'lucide-react';
import { useToast } from '../lib/ToastContext';

interface Agent {
  id: number;
  name: string;
  role: string;
  performance: number;
  morale: number;
  salary: number;
  api_key_status: boolean;
  provider: string;
  api_key?: string;
}

const ROLES = [
  { id: 'prompt_engineer', label: 'Prompt Engineer', icon: BrainCircuit, color: 'text-pink-400', desc: 'Optimizes AI interactions and mission parameters.' },
  { id: 'code_gpt', label: 'ChatGPT Code Expert', icon: Code, color: 'text-emerald-400', desc: 'Advanced software engineering and complex logic implementation.' },
  { id: 'code_gemini', label: 'Gemini Code Assistant', icon: Terminal, color: 'text-blue-500', desc: 'Real-time code assistance, debugging, and refactoring.' },
  { id: 'image_gen', label: 'Visual Synthesis Unit', icon: ImageIcon, color: 'text-purple-400', desc: 'High-fidelity AI image generation and visual assets.' },
  { id: 'slides_pro', label: 'Presentation Architect', icon: Presentation, color: 'text-orange-400', desc: 'Automated slide deck creation and business storytelling.' },
  { id: 'web_researcher', label: 'Neural Researcher', icon: Compass, color: 'text-cyan-400', desc: 'Autonomous web browsing, data extraction, and competitive analysis.' },
  { id: 'ui_ux_designer', label: 'UI/UX Designer', icon: PenTool, color: 'text-indigo-400', desc: 'Creates high-fidelity visuals and user experiences.' },
  { id: 'copywriter', label: 'Copywriter', icon: MessageSquare, color: 'text-green-400', desc: 'Generates persuasive text and documentation.' },
  { id: 'social_media', label: 'Social Media Expert', icon: Megaphone, color: 'text-red-400', desc: 'Manages audience growth and ad campaigns.' },
  { id: 'seo_analyst', label: 'SEO Analyst', icon: Search, color: 'text-yellow-400', desc: 'Optimizes search visibility and organic traffic.' },
  { id: 'data_scientist', icon: Database, label: 'Data Scientist', color: 'text-slate-400', desc: 'Analyzes complex datasets for strategic insights.' },
  { id: 'project_manager', icon: Briefcase, label: 'Project Manager', color: 'text-rose-400', desc: 'Coordinates agent workflows and deadlines.' }
];

const PROVIDERS = [
  { id: 'openai', label: 'OpenAI (GPT-4o / DALL-E 3)', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/OpenAI_Logo.svg' },
  { id: 'google', label: 'Google (Gemini 1.5 Pro / Flash)', logo: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Google_Gemini_logo.svg' },
  { id: 'anthropic', label: 'Anthropic (Claude 3.5 Sonnet)', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Anthropic_logo.svg' },
  { id: 'midjourney', label: 'Midjourney Node (via API)', logo: '' },
  { id: 'perplexity', label: 'Perplexity (Online Research)', logo: '' }
];

const AgentRoster = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [showHireModal, setShowHireModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showKey, setShowKey] = useState<number | null>(null);
  const { showToast } = useToast();
  
  // Form State
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState(ROLES[0].id);
  const [newProvider, setNewProvider] = useState(PROVIDERS[0].id);
  const [newApiKey, setNewApiKey] = useState('');
  const [newSalary, setNewSalary] = useState(12000);

  const fetchAgents = async () => {
    const res = await fetch('/api/agents');
    const data = await res.json();
    setAgents(data);
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleHire = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          role: newRole,
          provider: newProvider,
          api_key: newApiKey,
          salary: newSalary,
          performance: Math.floor(Math.random() * 15) + 85,
          morale: 100,
          api_key_status: !!newApiKey,
          created_at: new Date().toISOString()
        })
      });
      if (res.ok) {
        await fetchAgents();
        setShowHireModal(false);
        setNewName('');
        setNewApiKey('');
        showToast(`Agent ${newName} initialized with ${newProvider}`, 'success');
      }
    } catch (err) {
      showToast('Agent initialization failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to decommission ${name}?`)) return;
    try {
      const res = await fetch('/api/agents', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        await fetchAgents();
        showToast(`${name} decommissioned`, 'info');
      }
    } catch (err) {
      showToast('Decommissioning failed', 'error');
    }
  };

  const getRoleIcon = (roleId: string) => {
    const role = ROLES.find(r => r.id === roleId);
    if (!role) return <Cpu size={18} />;
    const Icon = role.icon;
    return <Icon size={18} className={role.color} />;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">AI Agency Workforce</h1>
          <p className="text-slate-400 mt-1">Configure specialized AI agents with dedicated API nodes.</p>
        </div>
        <button 
          onClick={() => setShowHireModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all active:scale-95"
        >
          <Plus size={20} />
          Hire New Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent, i) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            key={agent.id}
            className="group relative bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all flex flex-col"
          >
            <div className="p-6 pb-4 border-b border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center">
                    {getRoleIcon(agent.role)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{agent.name}</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">{ROLES.find(r => r.id === agent.role)?.label || agent.role}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(agent.id, agent.name)}
                  className="p-2 text-slate-600 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-cyan-400" />
                  <span className="text-xs text-slate-400 font-medium">Provider</span>
                </div>
                <span className="text-xs font-bold text-white uppercase">{agent.provider}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Performance</p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-white">{agent.performance}%</span>
                    <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="bg-cyan-500 h-full" style={{ width: `${agent.performance}%` }} />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Salary</p>
                  <p className="text-sm font-mono text-white">${agent.salary?.toLocaleString()}</p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-2">Capabilities</p>
                <div className="flex flex-wrap gap-1.5">
                  {agent.role === 'prompt_engineer' && ['Optimization', 'Mission Design', 'Logic'].map(c => <span key={c} className="px-2 py-0.5 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded text-[9px] font-bold">{c}</span>)}
                  {agent.role === 'code_gpt' && ['GPT-4 Logic', 'System Architecture', 'Complex Refactoring'].map(c => <span key={c} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold">{c}</span>)}
                  {agent.role === 'code_gemini' && ['Real-time Debugging', 'Code Completion', 'Documentation'].map(c => <span key={c} className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded text-[9px] font-bold">{c}</span>)}
                  {agent.role === 'image_gen' && ['DALL-E 3', 'Midjourney', 'Visual Synthesis'].map(c => <span key={c} className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded text-[9px] font-bold">{c}</span>)}
                  {agent.role === 'slides_pro' && ['Deck Architecture', 'Visual Storytelling', 'Data Viz'].map(c => <span key={c} className="px-2 py-0.5 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded text-[9px] font-bold">{c}</span>)}
                  {agent.role === 'web_researcher' && ['Browsing', 'Data Scraping', 'Market Analysis'].map(c => <span key={c} className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded text-[9px] font-bold">{c}</span>)}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-white/5 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className={agent.api_key_status ? 'text-green-400' : 'text-red-400'} />
                <span className="text-[10px] text-slate-400 uppercase font-bold">API Key</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500">
                  {showKey === agent.id ? agent.api_key : '••••••••••••••••'}
                </span>
                <button 
                  onClick={() => setShowKey(showKey === agent.id ? null : agent.id)}
                  className="text-slate-500 hover:text-white transition-colors"
                >
                  {showKey === agent.id ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showHireModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowHireModal(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-3xl bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-8 overflow-y-auto max-h-[90vh] custom-scrollbar"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Hire AI Specialist</h2>
                  <p className="text-slate-400 text-sm">Assign a role and link a dedicated intelligence node.</p>
                </div>
                <button onClick={() => setShowHireModal(false)} className="p-2 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleHire} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Agent Name</label>
                      <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nexus-01" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Intelligence Provider</label>
                      <div className="grid grid-cols-1 gap-2">
                        {PROVIDERS.map(p => (
                          <button 
                            key={p.id}
                            type="button"
                            onClick={() => setNewProvider(p.id)}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${newProvider === p.id ? 'bg-cyan-500/10 border-cyan-500 text-white' : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/10'}`}
                          >
                            <span className="text-sm font-bold">{p.label}</span>
                            {newProvider === p.id && <Zap size={14} className="text-cyan-400" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Specialized Role</label>
                      <div className="grid grid-cols-1 gap-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {ROLES.map(r => (
                          <button 
                            key={r.id}
                            type="button"
                            onClick={() => setNewRole(r.id)}
                            className={`flex items-start gap-3 p-3 rounded-xl border transition-all text-left ${newRole === r.id ? 'bg-purple-500/10 border-purple-500' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                          >
                            <div className={`p-2 rounded-lg bg-white/5 ${newRole === r.id ? 'text-white' : 'text-slate-500'}`}><r.icon size={16} /></div>
                            <div>
                              <p className={`text-xs font-bold ${newRole === r.id ? 'text-white' : 'text-slate-400'}`}>{r.label}</p>
                              <p className="text-[9px] text-slate-500 leading-tight">{r.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-6 bg-white/5 border border-white/5 rounded-2xl">
                  <div>
                    <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Provider API Key</label>
                    <input 
                      type="password"
                      required
                      value={newApiKey}
                      onChange={(e) => setNewApiKey(e.target.value)}
                      placeholder="sk-••••••••••••••••••••"
                      className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 transition-all"
                    />
                    <p className="text-[9px] text-slate-500 mt-2 italic">This key is stored securely and used only for this agent's tasks.</p>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Monthly Resource Allocation ($)</label>
                    <input type="number" required value={newSalary} onChange={(e) => setNewSalary(Number(e.target.value))} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all" />
                  </div>
                </div>

                <button disabled={loading} type="submit" className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all disabled:opacity-50">
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />}
                  {loading ? 'Transmitting Neural Data...' : 'Finalize Hire'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentRoster;
