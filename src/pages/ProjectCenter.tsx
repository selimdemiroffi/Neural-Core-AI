import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Rocket, Globe, MessageSquare, Palette, Gamepad2, Search, Filter, ArrowRight, X, Loader2, BrainCircuit, ListTodo, Calendar, DollarSign, ChevronRight, CheckCircle2, Clock, Compass, Image as ImageIcon, Presentation, Terminal, Plus, Folder, FileText, Download, Eye, Send, User, Bot, Maximize2, Monitor, Smartphone, Code as CodeIcon, Layers, Layout, Shield, Cpu, Activity
} from 'lucide-react';
import { useToast } from '../lib/ToastContext';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface Project {
  id: number;
  title: string;
  type: string;
  status: string;
  description: string;
  detailed_prompt: string;
  progress: number;
  budget: number;
  deadline: string;
  roadmap?: { task: string; status: string; agent: string }[];
  manifest?: string[];
}

interface Revision {
  id: number;
  project_id: number;
  role: 'user' | 'agent';
  content: string;
  created_at: string;
}

const ProjectCenter = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showNewProject, setShowNewProject] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectFiles, setProjectFiles] = useState<any[]>([]);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [newRevision, setNewRevision] = useState('');
  const [viewMode, setViewMode] = useState<'details' | 'preview'>('details');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [loading, setLoading] = useState(false);
  const [sendingRevision, setSendingRevision] = useState(false);
  const { showToast } = useToast();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data);
      // Sync selected project
      if (selectedProject) {
        const updated = data.find((p: Project) => p.id === selectedProject.id);
        if (updated) setSelectedProject(updated);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  }, [selectedProject]);

  const fetchProjectFiles = async (projectId: number) => {
    try {
      const res = await fetch(`/api/files?project_id=${projectId}`);
      const data = await res.json();
      setProjectFiles(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRevisions = async (projectId: number) => {
    try {
      const res = await fetch(`/api/revisions?project_id=${projectId}`);
      const data = await res.json();
      setRevisions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchProjectFiles(selectedProject.id);
      fetchRevisions(selectedProject.id);
    }
  }, [selectedProject?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [revisions]);

  const handleDownloadZip = async () => {
    if (!selectedProject || projectFiles.length === 0) return;
    try {
      const zip = new JSZip();
      projectFiles.forEach(file => {
        zip.file(file.name, file.content);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `${selectedProject.title.replace(/\s+/g, '_').toLowerCase()}.zip`);
      showToast('Project ZIP downloaded successfully', 'success');
    } catch (error) {
      showToast('Failed to generate ZIP', 'error');
    }
  };

  // Enhanced Simulation Loop: Generates artifacts and updates progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProjects(currentProjects => {
        const hasActive = currentProjects.some(p => p.status === 'active' && p.progress < 100);
        if (!hasActive) return currentProjects;

        return currentProjects.map(p => {
          if (p.status === 'active' && p.progress < 100) {
            const increment = Math.floor(Math.random() * 3) + 2;
            const newProgress = Math.min(p.progress + increment, 99); // Stay at 99% until real AI generation is done
            
            // Build Manifest based on progress
            const items = ['Architecture Design', 'Environment Config', 'Neural Weights Init'];
            if (newProgress > 15) items.push('Core API Node');
            if (newProgress > 30) items.push('Frontend Scaffold');
            if (newProgress > 45) items.push('Database Schema');
            if (newProgress > 60) items.push('Auth Protocol');
            if (newProgress > 75) items.push('UI Components');
            if (newProgress > 85) items.push('Neural Optimization');
            if (newProgress > 95) items.push('Production Build');

            const roadmap = p.roadmap ? [...p.roadmap] : [];
            if (roadmap.length > 0) {
              const stepIndex = Math.floor((newProgress / 100) * roadmap.length);
              roadmap.forEach((step, idx) => {
                if (idx < stepIndex) step.status = 'completed';
                else if (idx === stepIndex && newProgress < 100) step.status = 'active';
                else if (idx === stepIndex && newProgress === 100) step.status = 'completed';
                else step.status = 'pending';
              });
            }

            return { ...p, progress: newProgress, roadmap, manifest: items };
          }
          return p;
        });
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSendRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevision.trim() || !selectedProject) return;

    setSendingRevision(true);
    const currentRev = newRevision;
    setNewRevision('');

    // Optimistically add user message for instant feedback
    const tempUserId = Date.now();
    setRevisions(prev => [...prev, { id: tempUserId, project_id: selectedProject.id, role: 'user', content: currentRev, created_at: new Date().toISOString() }]);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: selectedProject.id, content: currentRev })
      });
      
      if (!res.ok) throw new Error('API Error');
      const { userMessage, agentMessage } = await res.json();
      
      // Update with real messages
      setRevisions(prev => [...prev.filter(r => r.id !== tempUserId), userMessage, agentMessage]);
      showToast('Neural weights adjusted', 'info');
      
      const newProgress = Math.max(0, selectedProject.progress - 15);
      await fetch('/api/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedProject.id, progress: newProgress })
      });
      fetchProjects();
    } catch (err) { 
      showToast('Neural link failed', 'error'); 
      setRevisions(prev => prev.filter(r => r.id !== tempUserId));
    } finally { 
      setSendingRevision(false); 
    }
  };

  const [title, setTitle] = useState('');
  const [type, setType] = useState('website');
  const [description, setDescription] = useState('');
  const [detailedPrompt, setDetailedPrompt] = useState('');
  const [budget, setBudget] = useState(15000);

  const handlePropose = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const roadmap = [
      { task: 'Neural Instruction Synthesis', status: 'completed', agent: 'Prompt Engineer' },
      { task: 'Market & Technical Research', status: 'active', agent: 'Neural Researcher' },
      { task: 'Core Logic & Architecture', status: 'pending', agent: 'ChatGPT Code Expert' },
      { task: 'Visual Asset Generation', status: 'pending', agent: 'Visual Synthesis Unit' },
      { task: 'Mission Presentation Deck', status: 'pending', agent: 'Presentation Architect' }
    ];
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, type, description, detailed_prompt: detailedPrompt, budget, status: 'active', progress: 0, roadmap, manifest: ['Agent Sync'], created_at: new Date().toISOString() })
      });
      if (res.ok) {
        const newProj = await res.json();
        await fetchProjects();
        setShowNewProject(false);
        setTitle('');
        setDescription('');
        setDetailedPrompt('');
        showToast(`Mission ${title} launched. Orchestration started...`, 'success');

        // MULTI-AGENT ORCHESTRATION LOOP
        const runOrchestration = async () => {
          try {
            // 1. Marketing Manager Agent
            showToast('Marketing Agent is researching the market...', 'info');
            const mktRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'marketing', payload: { title: newProj.title, detailed_prompt: newProj.detailed_prompt } }) });
            const marketingProposal = await mktRes.json();
            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 15, manifest: ['Market Research Completed'] }) });

            // 2. PM Agent
            showToast('PM Agent is analyzing requirements...', 'info');
            const pmRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'pm', payload: { title: newProj.title, detailed_prompt: newProj.detailed_prompt, marketing_proposal: marketingProposal } }) });
            const pmPlan = await pmRes.json();
            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 30, manifest: ['Market Research Completed', 'PM Plan Created'] }) });
            
            // 3. Copywriter Agent
            showToast('Copywriter Agent is writing content...', 'info');
            const copyRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'copywriter', payload: { title: newProj.title, pm_plan: pmPlan } }) });
            const copyText = await copyRes.json();
            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 45, manifest: ['Market Research Completed', 'PM Plan Created', 'Copywriting Finished'] }) });

            // 4. Designer Agent
            showToast('Designer Agent is creating UI/UX system...', 'info');
            const designRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'designer', payload: { pm_plan: pmPlan, copy: copyText } }) });
            const designSystem = await designRes.json();
            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 60, manifest: ['Market Research', 'PM Plan', 'Copywriting', 'Design System Ready'] }) });
            
            // 5. Developer Agent (Initial Build)
            showToast('Developer Agent is writing code...', 'info');
            const devRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'developer', payload: { pm_plan: pmPlan, design: designSystem, copy: copyText } }) });
            let codeFiles = await devRes.json();
            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 85, manifest: ['Market Research', 'PM Plan', 'Copywriting', 'Design System Ready', 'Initial Code Built'] }) });

            // 6. QA Agent
            showToast('QA Agent is reviewing the code...', 'info');
            const qaRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'qa', payload: { pm_plan: pmPlan, files: codeFiles.files } }) });
            const qaResult = await qaRes.json();
            
            if (!qaResult.approved) {
              showToast(`QA Rejected: ${qaResult.feedback}. Developer revising...`, 'error');
              // 7. Revision Loop
              const devRevRes = await fetch('/api/orchestrator', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'developer', payload: { pm_plan: pmPlan, design: designSystem, copy: copyText, qa_feedback: qaResult.feedback } }) });
              codeFiles = await devRevRes.json();
              showToast('Developer completed revisions.', 'success');
            } else {
              showToast('QA Approved the build!', 'success');
            }

            // 8. Save Files & Finalize
            const allFiles = codeFiles.files;
            // Also save planning files
            allFiles.push({ name: 'marketing_proposal.json', content: JSON.stringify(marketingProposal, null, 2) });
            allFiles.push({ name: 'website_copy.json', content: JSON.stringify(copyText, null, 2) });
            allFiles.push({ name: 'design_system.json', content: JSON.stringify(designSystem, null, 2) });
            
            // We use the files endpoint to save
            await Promise.all(allFiles.map(file => fetch('/api/files', { 
              method: 'POST', 
              headers: { 'Content-Type': 'application/json' }, 
              body: JSON.stringify({ project_id: newProj.id, name: file.name, type: file.name.split('.').pop() || 'txt', size: `${Math.ceil(file.content.length / 1024)} KB`, content: file.content, created_at: new Date().toISOString() }) 
            })));

            await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: newProj.id, progress: 100, manifest: ['PM Plan Created', 'Design System Ready', 'Code Built', 'QA Approved', 'Deployed'] }) });
            fetchProjects();
            showToast(`Mission ${title} completed successfully!`, 'success');

          } catch (err) {
            console.error(err);
            showToast('Orchestration failed midway', 'error');
          }
        };

        runOrchestration();
      }
    } catch (err) { showToast('Launch failed', 'error'); } finally { setLoading(false); }
  };

  const projectTypes = [
    { type: 'website', icon: Globe, color: 'text-blue-400', label: 'Web Platform' },
    { type: 'chatbot', icon: MessageSquare, color: 'text-green-400', label: 'AI Assistant' },
    { type: 'branding', icon: Palette, color: 'text-purple-400', label: 'Brand Identity' },
    { type: 'game', icon: Gamepad2, color: 'text-orange-400', label: 'Game Engine' },
    { type: 'research', icon: Compass, color: 'text-cyan-400', label: 'Deep Research' },
    { type: 'visuals', icon: ImageIcon, color: 'text-pink-400', label: 'Visual Production' },
    { type: 'presentation', icon: Presentation, color: 'text-yellow-400', label: 'Corporate Deck' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Mission Control</h1>
          <p className="text-slate-400 mt-1">Define complex objectives and track autonomous execution.</p>
        </div>
        <button onClick={() => setShowNewProject(true)} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all active:scale-95"><Plus size={20} />New Mission</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-4 bg-[#0a0a0a] p-2 rounded-2xl border border-white/5">
            <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl"><Search size={18} className="text-slate-500" /><input type="text" placeholder="Search missions..." className="bg-transparent border-none focus:outline-none text-sm text-white w-full" /></div>
            <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all"><Filter size={14} /></button>
          </div>

          <div className="space-y-4">
            {projects.map((project, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`p-6 bg-[#0a0a0a] border cursor-pointer rounded-2xl flex items-center gap-6 hover:border-cyan-500/30 transition-all group ${selectedProject?.id === project.id ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-white/5'}`}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center shrink-0">
                  {React.createElement(projectTypes.find(t => t.type === project.type)?.icon || Globe, { size: 28, className: projectTypes.find(t => t.type === project.type)?.color })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{project.title}</h3>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-[9px] font-bold text-cyan-400 uppercase tracking-widest">{project.status}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">{project.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Progress</p>
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div initial={false} animate={{ width: `${project.progress}%` }} className="bg-cyan-500 h-full transition-all duration-1000" />
                    </div>
                    <span className="text-xs font-mono text-white">{project.progress}%</span>
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-6 min-h-[600px]">
          <AnimatePresence mode="wait">
            {selectedProject ? (
              <motion.div
                key={selectedProject.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-[#0a0a0a] border border-white/10 rounded-3xl sticky top-6 flex flex-col h-[calc(100vh-160px)]"
              >
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <div className="flex bg-white/5 rounded-xl p-1">
                    <button onClick={() => setViewMode('details')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'details' ? 'bg-cyan-500 text-white' : 'text-slate-500 hover:text-white'}`}>Operation</button>
                    <button onClick={() => setViewMode('preview')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'preview' ? 'bg-purple-500 text-white' : 'text-slate-500 hover:text-white'}`}><Eye size={14} />Live View</button>
                  </div>
                  <button onClick={() => setSelectedProject(null)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                  {viewMode === 'details' ? (
                    <>
                      <div>
                        <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4 inline-block">{selectedProject.type}</span>
                        <h2 className="text-2xl font-bold text-white mb-2">{selectedProject.title}</h2>
                        <p className="text-sm text-slate-400 leading-relaxed">{selectedProject.description}</p>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2"><Layers size={14} className="text-cyan-400" />Neural Artifacts</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedProject.manifest?.map((item, idx) => (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-3">
                              <CheckCircle2 size={12} className="text-green-500" />
                              <span className="text-[10px] text-slate-300 font-medium">{item}</span>
                            </motion.div>
                          ))}
                          {(!selectedProject.manifest || selectedProject.manifest.length === 0) && (
                            <div className="col-span-2 p-4 border border-dashed border-white/10 rounded-xl text-center text-[10px] text-slate-600 italic">Initializing artifact synthesis...</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2"><Terminal size={14} className="text-emerald-400" />Execution Log</h4>
                        <div className="p-4 bg-black rounded-xl border border-white/5 font-mono text-[10px] space-y-1 h-32 overflow-y-auto custom-scrollbar">
                          <p className="text-emerald-500">[SYSTEM] Neural link established...</p>
                          {selectedProject.progress > 5 && <p className="text-slate-400">[AGENT] {selectedProject.roadmap?.[0]?.agent}: Instruction synthesis complete.</p>}
                          {selectedProject.progress > 20 && <p className="text-slate-400">[SYSTEM] Deploying {selectedProject.roadmap?.[1]?.agent} to research node...</p>}
                          {selectedProject.progress > 40 && <p className="text-cyan-400">[AGENT] {selectedProject.roadmap?.[1]?.agent}: Data extraction {selectedProject.progress}% complete.</p>}
                          {selectedProject.progress > 60 && <p className="text-slate-400">[SYSTEM] Visual synthesis buffer initialized.</p>}
                          {selectedProject.progress > 80 && <p className="text-purple-400">[AGENT] {selectedProject.roadmap?.[3]?.agent}: Asset generation in progress.</p>}
                          {selectedProject.progress === 100 && <p className="text-green-500">[SYSTEM] Mission parameters fulfilled. Finalizing output.</p>}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2"><ListTodo size={14} className="text-cyan-400" />Mission Roadmap</h4>
                        <div className="space-y-3">
                          {selectedProject.roadmap?.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${step.status === 'completed' ? 'bg-green-500/20 border-green-500 text-green-500' : step.status === 'active' ? 'bg-cyan-500/20 border-cyan-500 text-cyan-500' : 'border-white/10 text-slate-600'}`}>
                                {step.status === 'completed' ? <CheckCircle2 size={10} /> : step.status === 'active' ? <Clock size={10} className="animate-spin" /> : <div className="w-1 h-1 bg-current rounded-full" />}
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${step.status === 'pending' ? 'text-slate-500' : 'text-white'}`}>{step.task}</p>
                                <p className="text-[9px] text-slate-500 uppercase">{step.agent}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {projectFiles.length > 0 && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2"><Folder size={14} className="text-yellow-400" />Deliverables</h4>
                            <button onClick={handleDownloadZip} className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg text-white text-[10px] font-bold flex items-center gap-1 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all active:scale-95">
                              <Download size={12} /> Bütün Projeyi İndir (ZIP)
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {projectFiles.map(file => (
                              <div key={file.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-all">
                                <div className="flex items-center gap-3"><FileText size={16} className="text-slate-400" /><span className="text-xs text-white truncate max-w-[150px]">{file.name}</span></div>
                                <button onClick={(e) => { e.stopPropagation(); const element = document.createElement("a"); const blob = new Blob([file.content], { type: "text/plain" }); element.href = URL.createObjectURL(blob); element.download = file.name; document.body.appendChild(element); element.click(); }} className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-cyan-400 transition-colors"><Download size={14} /></button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="h-full flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2"><Layout size={16} className="text-purple-400" />Neural Preview Engine</h3>
                        <div className="flex bg-white/5 rounded-lg p-1 gap-1">
                          <button onClick={() => setPreviewDevice('desktop')} className={`p-1.5 rounded ${previewDevice === 'desktop' ? 'bg-white/10 text-white' : 'text-slate-500'}`}><Monitor size={14} /></button>
                          <button onClick={() => setPreviewDevice('mobile')} className={`p-1.5 rounded ${previewDevice === 'mobile' ? 'bg-white/10 text-white' : 'text-slate-500'}`}><Smartphone size={14} /></button>
                        </div>
                      </div>
                      
                      <div className={`flex-1 bg-slate-900 rounded-2xl border border-white/10 overflow-hidden relative group transition-all duration-500 ${previewDevice === 'mobile' ? 'max-w-[280px] mx-auto' : 'w-full'}`}>
                        <div className="h-8 bg-slate-800 flex items-center px-4 gap-2 border-b border-white/5">
                          <div className="flex gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500/50" /><div className="w-2 h-2 rounded-full bg-yellow-500/50" /><div className="w-2 h-2 rounded-full bg-green-500/50" /></div>
                          <div className="flex-1 mx-4 h-5 bg-black/20 rounded flex items-center px-2 text-[8px] text-slate-500 font-mono truncate">https://{selectedProject.title.toLowerCase().replace(/\s+/g, '-')}.ai-agency.app</div>
                        </div>

                        <div className="h-full bg-[#050505] p-6 overflow-y-auto custom-scrollbar">
                          {selectedProject.progress < 15 ? (
                            <div className="h-full flex flex-col items-center justify-center gap-4 text-center opacity-40">
                              <Loader2 className="animate-spin text-cyan-400" size={32} />
                              <p className="text-xs text-slate-500 font-mono uppercase tracking-[0.2em]">Initializing Neural Frontend...</p>
                            </div>
                          ) : (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded bg-gradient-to-br from-cyan-500 to-purple-600" />
                                  <span className="text-[10px] font-bold text-white uppercase tracking-tighter">{selectedProject.title}</span>
                                </div>
                                <div className="flex gap-4"><div className="w-8 h-1 bg-white/10 rounded" /><div className="w-8 h-1 bg-white/10 rounded" /></div>
                              </div>

                              <div className="space-y-3 pt-4">
                                <div className="h-4 bg-white/10 rounded w-3/4 animate-pulse" />
                                <div className="h-2 bg-white/5 rounded w-full" />
                                <div className="h-2 bg-white/5 rounded w-1/2" />
                              </div>

                              {selectedProject.progress > 35 && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-4 py-4">
                                  <div className="h-24 bg-white/5 rounded-xl border border-white/5 flex flex-col items-center justify-center gap-2">
                                    <ImageIcon size={20} className="text-purple-500/50" />
                                    <span className="text-[8px] text-slate-600 uppercase font-bold">AI Image Node</span>
                                  </div>
                                  <div className="h-24 bg-white/5 rounded-xl border border-white/5 flex flex-col items-center justify-center gap-2">
                                    <CodeIcon size={20} className="text-cyan-500/50" />
                                    <span className="text-[8px] text-slate-600 uppercase font-bold">API Logic Node</span>
                                  </div>
                                </motion.div>
                              )}

                              {selectedProject.progress > 65 && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3 mb-4">
                                      <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center"><Activity size={14} className="text-cyan-400" /></div>
                                      <div className="flex-1 space-y-1"><div className="h-1.5 bg-white/10 rounded w-1/2" /><div className="h-1 bg-white/5 rounded w-full" /></div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                      <div className="h-10 bg-white/5 rounded-lg" />
                                      <div className="h-10 bg-white/5 rounded-lg" />
                                      <div className="h-10 bg-white/5 rounded-lg" />
                                    </div>
                                  </div>
                                </motion.div>
                              )}

                              {selectedProject.progress === 100 && (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="pt-4 flex flex-col items-center gap-4">
                                  <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                                  <div className="px-6 py-3 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded-2xl flex items-center gap-3">
                                    <Shield size={16} className="text-cyan-400" />
                                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Neural Build Stable</span>
                                  </div>
                                </motion.div>
                              )}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2"><MessageSquare size={14} className="text-cyan-400" />Neural Revisions</h4>
                        <div className="bg-black/40 rounded-2xl border border-white/5 p-4 h-64 flex flex-col">
                          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                            {revisions.map((rev) => (
                              <div key={rev.id} className={`flex ${rev.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${rev.role === 'user' ? 'bg-cyan-500 text-white rounded-tr-none' : 'bg-white/5 text-slate-300 rounded-tl-none border border-white/5'}`}>
                                  <div className="flex items-center gap-2 mb-1 opacity-60">
                                    {rev.role === 'user' ? <User size={10} /> : <Bot size={10} />}
                                    <span className="text-[9px] uppercase font-bold">{rev.role === 'user' ? 'Admin' : 'Agent'}</span>
                                  </div>
                                  {rev.content}
                                </div>
                              </div>
                            ))}
                            {revisions.length === 0 && <div className="h-full flex items-center justify-center text-slate-600 text-[10px] italic">No revisions yet. Initiate a request to refine the output.</div>}
                            <div ref={chatEndRef} />
                          </div>
                          <form onSubmit={handleSendRevision} className="mt-4 flex gap-2">
                            <input value={newRevision} onChange={(e) => setNewRevision(e.target.value)} placeholder="Describe your revision..." className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 transition-all" />
                            <button disabled={sendingRevision || !newRevision.trim()} type="submit" className="p-2 bg-cyan-500 rounded-xl text-white hover:bg-cyan-400 disabled:opacity-50 transition-all">{sendingRevision ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}</button>
                          </form>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4"><Rocket size={32} className="text-slate-700" /></div>
                <h3 className="text-white font-bold mb-2">No Mission Selected</h3>
                <p className="text-sm text-slate-500">Select an active mission from the list to view its neural roadmap and instructions.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showNewProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowNewProject(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-3xl bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-8 overflow-y-auto max-h-[90vh] custom-scrollbar">
              <div className="flex items-center justify-between">
                <div><h2 className="text-2xl font-bold text-white">Initialize New Mission</h2><p className="text-slate-400 text-sm">Define the high-level objectives and detailed neural instructions.</p></div>
                <button onClick={() => setShowNewProject(false)} className="p-2 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
              </div>
              <form onSubmit={handlePropose} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div><label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Mission Title</label><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Project Aether" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all" /></div>
                    <div><label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Mission Category</label><select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all">{projectTypes.map(t => <option key={t.type} value={t.type}>{t.label}</option>)}</select></div>
                    <div><label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Resource Allocation ($)</label><input type="number" required value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all" /></div>
                  </div>
                  <div className="space-y-4">
                    <div><label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Mission Summary</label><textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Briefly describe the objective..." className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all resize-none" /></div>
                    <div className="p-4 bg-pink-500/5 border border-pink-500/20 rounded-xl"><div className="flex items-center gap-2 mb-2"><BrainCircuit size={14} className="text-pink-400" /><span className="text-[10px] text-pink-400 uppercase font-bold tracking-widest">Neural Orchestration</span></div><p className="text-[10px] text-slate-500 leading-tight">Your Master Prompt will be processed by specialized units.</p></div>
                  </div>
                </div>
                <div className="space-y-4"><label className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Detailed Neural Instructions (Prompt)</label><textarea required value={detailedPrompt} onChange={(e) => setDetailedPrompt(e.target.value)} rows={6} placeholder="Provide a comprehensive breakdown..." className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 transition-all resize-none" /></div>
                <button disabled={loading} type="submit" className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all disabled:opacity-50">{loading ? <Loader2 className="animate-spin" size={20} /> : <Rocket size={20} />}{loading ? 'Transmitting Mission Data...' : 'Authorize & Launch Mission'}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectCenter;
