import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  Code, 
  Download, 
  Search, 
  Filter, 
  HardDrive, 
  ChevronRight,
  MoreVertical,
  ExternalLink,
  FileCode,
  FileJson,
  FileArchive,
  Trash2
} from 'lucide-react';
import { useToast } from '../lib/ToastContext';

interface ProjectFile {
  id: number;
  project_id: number;
  name: string;
  type: string;
  size: string;
  content: string;
  created_at: string;
}

interface Project {
  id: number;
  title: string;
}

const NeuralStorage = () => {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | 'all'>( 'all');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [filesRes, projectsRes] = await Promise.all([
          fetch('/api/files'),
          fetch('/api/projects')
        ]);
        const filesData = await filesRes.json();
        const projectsData = await projectsRes.json();
        setFiles(filesData);
        setProjects(projectsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredFiles = selectedProjectId === 'all' 
    ? files 
    : files.filter(f => f.project_id === selectedProjectId);

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'code': return <FileCode className="text-blue-400" size={20} />;
      case 'json': return <FileJson className="text-yellow-400" size={20} />;
      case 'image': return <ImageIcon className="text-purple-400" size={20} />;
      case 'archive': return <FileArchive className="text-orange-400" size={20} />;
      default: return <FileText className="text-slate-400" size={20} />;
    }
  };

  const handleDownload = (file: ProjectFile) => {
    const element = document.createElement("a");
    const blob = new Blob([file.content || 'Simulated file content for ' + file.name], { type: "text/plain" });
    element.href = URL.createObjectURL(blob);
    element.download = file.name;
    document.body.appendChild(element);
    element.click();
    showToast(`Downloading ${file.name}`, 'success');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Neural Storage</h1>
          <p className="text-slate-400 mt-1">Manage and deploy generated mission outputs from the agency vault.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
          <HardDrive size={18} className="text-cyan-400" />
          <span className="text-sm font-mono text-white">VAULT: 4.2 GB USED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Projects / Folders */}
        <div className="space-y-4">
          <h3 className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold px-2">Project Directories</h3>
          <div className="space-y-1">
            <button 
              onClick={() => setSelectedProjectId('all')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${selectedProjectId === 'all' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-white/5'}`}
            >
              <Folder size={18} />
              <span className="text-sm font-medium">All Deliverables</span>
            </button>
            {projects.map(project => (
              <button 
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${selectedProjectId === project.id ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <Folder size={18} />
                <span className="text-sm font-medium truncate">{project.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main: File Explorer */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center gap-4 bg-[#0a0a0a] p-2 rounded-2xl border border-white/5">
            <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl">
              <Search size={18} className="text-slate-500" />
              <input type="text" placeholder="Search files..." className="bg-transparent border-none focus:outline-none text-sm text-white w-full" />
            </div>
            <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all">
              <Filter size={14} />
            </button>
          </div>

          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold">File Name</th>
                  <th className="px-6 py-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold">Project</th>
                  <th className="px-6 py-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold">Size</th>
                  <th className="px-6 py-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold">Created</th>
                  <th className="px-6 py-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredFiles.map((file, i) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    key={file.id} 
                    className="group hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {getFileIcon(file.type)}
                        <span className="text-sm font-medium text-white group-hover:text-cyan-400 transition-colors">{file.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500">{projects.find(p => p.id === file.project_id)?.title || 'Unknown'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono text-slate-400">{file.size}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500">{new Date(file.created_at).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleDownload(file)}
                          className="p-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-all"
                        >
                          <Download size={16} />
                        </button>
                        <button className="p-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-white transition-all">
                          <ExternalLink size={16} />
                        </button>
                        <button className="p-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-red-400 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {filteredFiles.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                          <HardDrive size={24} className="text-slate-700" />
                        </div>
                        <p className="text-sm text-slate-500">No mission outputs found in this directory.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeuralStorage;
