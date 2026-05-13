import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Key, 
  Shield, 
  Database, 
  Eye, 
  EyeOff,
  RefreshCw,
  X,
  Plus,
  Check,
  AlertCircle
} from 'lucide-react';
import { useToast } from '../lib/ToastContext';

const ControlPanel = () => {
  const [showAddKey, setShowAddKey] = useState(false);
  const { showToast } = useToast();
  const [keys, setKeys] = useState([
    { id: 1, name: 'OpenAI Core', status: 'Active', lastUsed: '2 mins ago', visible: false },
    { id: 2, name: 'Anthropic Neural', status: 'Active', lastUsed: '14 mins ago', visible: false },
    { id: 3, name: 'Stability Matrix', status: 'Inactive', lastUsed: 'Never', visible: false },
    { id: 4, name: 'Pinecone Vector', status: 'Active', lastUsed: '1 hour ago', visible: false },
  ]);

  const toggleVisibility = (id: number) => {
    setKeys(keys.map(k => k.id === id ? { ...k, visible: !k.visible } : k));
  };

  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('New node authorization successful', 'success');
    setShowAddKey(false);
  };

  const handleRefreshKey = (name: string) => {
    showToast(`Rotating keys for ${name}...`, 'info');
    setTimeout(() => showToast(`Keys rotated for ${name}`, 'success'), 1500);
  };

  const [security, setSecurity] = useState({ encryption: true, autonomy: false });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Control</h1>
          <p className="text-slate-400 mt-1">Configure global API nodes and security protocols.</p>
        </div>
      </div>

      <div className="space-y-6">
        <section className="bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                <Key size={20} />
              </div>
              <h2 className="text-lg font-bold text-white">API Key Management</h2>
            </div>
            <button 
              onClick={() => setShowAddKey(true)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition-all"
            >
              Add New Node
            </button>
          </div>
          <div className="divide-y divide-white/5">
            {keys.map((key) => (
              <div key={key.id} className="p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${key.status === 'Active' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-slate-600'}`} />
                  <div>
                    <p className="text-sm font-bold text-white">{key.name}</p>
                    <p className="text-xs text-slate-500">Last accessed: {key.lastUsed}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-slate-400 group-hover:text-white transition-colors">
                    {key.visible ? 'sk-7f8a9b0c1d2e3f4g5h6i7j8k9l0m' : 'sk-••••••••••••••••••••'}
                  </div>
                  <button 
                    onClick={() => toggleVisibility(key.id)}
                    className="p-2 text-slate-500 hover:text-cyan-400 transition-colors"
                  >
                    {key.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button 
                    onClick={() => handleRefreshKey(key.name)}
                    className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Shield size={20} />
              </div>
              <h2 className="text-lg font-bold text-white">Security Protocol</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Neural Encryption</span>
                <button 
                  onClick={() => setSecurity(s => ({ ...s, encryption: !s.encryption }))}
                  className={`w-10 h-5 rounded-full relative transition-colors ${security.encryption ? 'bg-cyan-500' : 'bg-slate-700'}`}
                >
                  <motion.div 
                    animate={{ x: security.encryption ? 20 : 0 }}
                    className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" 
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Agent Autonomy</span>
                <button 
                  onClick={() => setSecurity(s => ({ ...s, autonomy: !s.autonomy }))}
                  className={`w-10 h-5 rounded-full relative transition-colors ${security.autonomy ? 'bg-cyan-500' : 'bg-slate-700'}`}
                >
                  <motion.div 
                    animate={{ x: security.autonomy ? 20 : 0 }}
                    className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" 
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-400">
                <Database size={20} />
              </div>
              <h2 className="text-lg font-bold text-white">Data Retention</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Memory Buffer</span>
                <span className="text-sm font-mono text-white">128 GB</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full w-[45%]" />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Add Key Modal */}
      <AnimatePresence>
        {showAddKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddKey(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowAddKey(false)}
                className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-2">Link New Node</h2>
              <p className="text-slate-400 text-sm mb-8">Establish a secure connection with an external AI provider.</p>
              
              <form onSubmit={handleAddKey} className="space-y-6">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Provider Name</label>
                  <input 
                    required
                    placeholder="e.g. Meta Llama Node"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">API Key</label>
                  <input 
                    type="password"
                    required
                    placeholder="sk-••••••••••••••••••••"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-cyan-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:bg-cyan-500 transition-all"
                >
                  <Plus size={20} />
                  Authorize Node
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ControlPanel;
