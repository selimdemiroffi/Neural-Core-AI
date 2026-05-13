import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BrainCircuit, 
  ArrowRight, 
  Zap, 
  Layers, 
  Network,
  Settings2,
  X,
  Check
} from 'lucide-react';
import { useToast } from '../lib/ToastContext';

const Workflow = () => {
  const [showConfig, setShowConfig] = useState(false);
  const { showToast } = useToast();
  const [steps, setSteps] = useState([
    { id: 1, title: 'Input Synthesis', agent: 'Discovery Unit', status: 'completed' },
    { id: 2, title: 'Neural Processing', agent: 'Logic Core', status: 'active' },
    { id: 3, title: 'Creative Generation', agent: 'Design Agent', status: 'pending' },
    { id: 4, title: 'Quality Validation', agent: 'QA Auditor', status: 'pending' },
    { id: 5, title: 'Deployment', agent: 'System Admin', status: 'pending' },
  ]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Workflow Engine</h1>
          <p className="text-slate-400 mt-1">Visualize and optimize agent collaboration pipelines.</p>
        </div>
        <button 
          onClick={() => setShowConfig(true)}
          className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold flex items-center gap-2 hover:bg-white/10 transition-all"
        >
          <Settings2 size={20} className="text-purple-400" />
          Configure Pipeline
        </button>
      </div>

      <div className="relative p-12 bg-[#0a0a0a] border border-white/5 rounded-[2rem] overflow-hidden">
        {/* Background Grid Decor */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} 
        />

        <div className="relative flex items-center justify-between gap-4 overflow-x-auto pb-8 custom-scrollbar">
          {steps.map((step, i) => (
            <React.Fragment key={step.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative z-10 w-48 p-6 rounded-2xl border transition-all duration-500 shrink-0 ${
                  step.status === 'active' 
                    ? 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_30px_rgba(34,211,238,0.2)]' 
                    : step.status === 'completed'
                    ? 'bg-green-500/5 border-green-500/30'
                    : 'bg-white/5 border-white/10 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2 rounded-lg ${
                    step.status === 'active' ? 'bg-cyan-500 text-white' : 'bg-white/10 text-slate-400'
                  }`}>
                    <Network size={16} />
                  </div>
                  {step.status === 'active' && (
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  )}
                  {step.status === 'completed' && (
                    <Check size={16} className="text-green-500" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{step.title}</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">{step.agent}</p>
              </motion.div>

              {i < steps.length - 1 && (
                <div className="flex-1 min-w-[40px] flex flex-col items-center gap-1 opacity-20 shrink-0">
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-white to-transparent" />
                  <ArrowRight size={14} className="text-white" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Pipeline Efficiency</h4>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-white">92%</span>
              <span className="text-xs text-green-400 mb-1">+4.2%</span>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Active Threads</h4>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-white">14</span>
              <span className="text-xs text-cyan-400 mb-1">Optimal</span>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Neural Latency</h4>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-white">12ms</span>
              <span className="text-xs text-slate-400 mb-1">Ultra-low</span>
            </div>
          </div>
        </div>
      </div>

      {/* Config Modal */}
      <AnimatePresence>
        {showConfig && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfig(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowConfig(false)}
                className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-2">Configure Engine</h2>
              <p className="text-slate-400 text-sm mb-8">Modify the neural pipeline sequence and agent roles.</p>
              
              <div className="space-y-4">
                {steps.map((step) => (
                  <div key={step.id} className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-white">{step.title}</p>
                      <p className="text-[10px] text-slate-500 uppercase">{step.agent}</p>
                    </div>
                    <select 
                      value={step.status}
                      onChange={(e) => {
                        const newSteps = steps.map(s => s.id === step.id ? { ...s, status: e.target.value } : s);
                        setSteps(newSteps);
                      }}
                      className="bg-transparent border-none text-xs text-cyan-400 focus:outline-none"
                    >
                      <option value="completed">Completed</option>
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => {
                  setShowConfig(false);
                  showToast('Pipeline configuration updated', 'success');
                }}
                className="w-full mt-8 py-4 bg-purple-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:bg-purple-500 transition-all"
              >
                Save Configuration
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Workflow;
