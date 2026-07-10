import React, { useEffect, useState } from 'react';
import api from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Users as UsersIcon, 
  Calendar,
  ChevronRight,
  X,
  PlusCircle,
  Trash2,
  Edit2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string | null;
  createdAt: string;
  Members?: any[];
  Owner?: { username: string };
}

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState('active');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newDeadline, setNewDeadline] = useState('');
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);

  useEffect(() => {
    fetchProjects();
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
    } catch (error: any) {
      console.error('Failed to fetch projects:', error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setAllUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, {
          name: newName,
          description: newDesc,
          status: newStatus,
          priority: newPriority,
          deadline: newDeadline || null,
          memberIds: selectedMembers
        });
      } else {
        await api.post('/projects', { 
          name: newName, 
          description: newDesc, 
          status: newStatus,
          priority: newPriority,
          deadline: newDeadline || null,
          memberIds: selectedMembers 
        });
      }
      setIsModalOpen(false);
      setEditingProject(null);
      setNewName('');
      setNewDesc('');
      setNewStatus('active');
      setNewPriority('medium');
      setNewDeadline('');
      setSelectedMembers([]);
      fetchProjects();
    } catch (error: any) {
      console.error('Project launch failed:', error);
      alert(`Operation failed: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!confirm('Are you sure you want to delete this project? All associated data, tasks, and member profiles will be removed, even if the project deadline has not been reached.')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      fetchProjects();
    } catch (error) {
      alert('Failed to delete project.');
    }
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setNewName('');
    setNewDesc('');
    setNewStatus('active');
    setNewPriority('medium');
    setNewDeadline('');
    setSelectedMembers([]);
    setIsModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setNewName(project.name);
    setNewDesc(project.description || '');
    setNewStatus(project.status);
    setNewPriority(project.priority);
    setNewDeadline(project.deadline ? format(new Date(project.deadline), "yyyy-MM-dd'T'HH:mm") : '');
    setSelectedMembers(project.Members?.map(m => m.id) || []);
    setIsModalOpen(true);
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-1.5 sm:mb-2">Projects</h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-medium italic">High-level strategic initiatives and ongoing workflows.</p>
        </div>
        {user?.role === 'admin' && (
          <button 
            onClick={openCreateModal}
            className="w-full sm:w-auto bg-black text-white px-5 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200 text-sm"
          >
            <Plus size={18} />
            Create Project
          </button>
        )}
      </div>

      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
        <input 
          type="text" 
          placeholder="Filter initiatives..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-medium text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-neutral-100 rounded-[2rem] sm:rounded-[2.5rem] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <AnimatePresence>
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 p-5 sm:p-8 hover:border-black transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 px-3 py-1 bg-neutral-100 rounded-full text-[10px] font-black uppercase tracking-widest text-neutral-500">
                            <div className={`w-1.5 h-1.5 rounded-full ${project.status === 'active' ? 'bg-green-500' : project.status === 'completed' ? 'bg-blue-500' : 'bg-neutral-400'}`} />
                            {project.status.replace('_', ' ')}
                          </div>
                          <div className={`text-[9px] font-black uppercase tracking-[0.2em] px-2 ${
                            project.priority === 'high' ? 'text-red-500' : project.priority === 'medium' ? 'text-amber-500' : 'text-blue-500'
                          }`}>
                            {project.priority} Priority
                          </div>
                        </div>
                        {user?.role === 'admin' && (
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => openEditModal(project)}
                              className="p-1.5 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-lg transition-all"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteProject(project.id)}
                              className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                    </div>
                    
                    <h3 className="text-2xl font-black mb-3 tracking-tight group-hover:underline underline-offset-8 decoration-2">
                      {project.name}
                    </h3>
                    <p className="text-neutral-500 font-medium text-sm line-clamp-2 mb-8 italic">
                      {project.description || 'No description provided for this initiative.'}
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center -space-x-2">
                        {project.Members?.slice(0, 3).map((m, i) => (
                          <div key={i} className="w-8 h-8 rounded-full bg-neutral-100 border-2 border-white flex items-center justify-center text-[10px] font-bold">
                            {m.username.charAt(0).toUpperCase()}
                          </div>
                        ))}
                        {(project.Members?.length || 0) > 3 && (
                          <div className="w-8 h-8 rounded-full bg-black text-white border-2 border-white flex items-center justify-center text-[10px] font-bold">
                            +{(project.Members?.length || 0) - 3}
                          </div>
                        )}
                        <div className="ml-4 text-xs font-bold text-neutral-400 uppercase tracking-widest pl-4">
                          {project.Members?.length} Contributors
                        </div>
                    </div>

                    {project.Members && project.Members.length > 0 && (
                      <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 space-y-2" id={`assigned-members-details-${project.id}`}>
                        <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 block">Assigned Team Details</span>
                        <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                          {project.Members.map((m) => (
                            <div key={m.id} className="flex items-center justify-between text-[11px] py-1 border-b border-neutral-100 last:border-0" id={`member-item-${project.id}-${m.id}`}>
                              <span className="font-bold text-neutral-800">{m.username}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">{m.email}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-4 border-t border-dotted border-neutral-200 pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                            <Calendar size={14} />
                            {format(new Date(project.createdAt), 'MMM dd, yyyy')}
                          </div>
                          {project.deadline && (
                            <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-widest">
                               <span className="text-[10px] opacity-70">Due</span>
                               {format(new Date(project.deadline), 'MMM dd')}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
                            {user?.role === 'admin' ? (
                              <button
                                onClick={() => handleDeleteProject(project.id)}
                                className="text-red-500 hover:text-red-700 font-bold flex items-center gap-1.5 transition-colors text-xs uppercase tracking-widest"
                                id={`delete-project-btn-${project.id}`}
                              >
                                <Trash2 size={14} /> Delete Project
                              </button>
                            ) : (
                              <div />
                            )}
                            <Link to={`/projects/${project.id}`} className="text-black font-black flex items-center gap-1 hover:translate-x-1 transition-transform text-xs uppercase tracking-widest">
                              Detail <ChevronRight size={16} />
                            </Link>
                        </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-20 text-center"
              >
                <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-300">
                  <Search size={40} />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">No Initiatives Found</h3>
                <p className="text-neutral-500 font-medium italic">
                  {searchTerm 
                    ? `No projects matching "${searchTerm}" were discovered.`
                    : user?.role === 'admin' 
                      ? "Start by creating a new strategic project."
                      : "You are not currently involved in any active projects."
                  }
                </p>
                {user?.role === 'admin' && !searchTerm && (
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="mt-6 text-black font-black underline underline-offset-4 decoration-2 hover:opacity-70 transition-opacity"
                  >
                    Initiate New Project
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Create Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-10 pb-4 border-b border-neutral-50">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-black uppercase tracking-tight">
                    {editingProject ? 'Modify Initiative' : 'Initiate Project'}
                  </h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-neutral-100 rounded-xl transition-colors">
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-10 pt-6 overflow-y-auto">
                <form onSubmit={handleCreateProject} className="space-y-8">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Project Title</label>
                        <input 
                          required
                          type="text" 
                          className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold text-lg"
                          placeholder="e.g. Operation Apollo"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Initiative Status</label>
                        <div className="flex gap-2">
                          {['active', 'on_hold', 'completed'].map(status => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => setNewStatus(status)}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                                newStatus === status 
                                  ? 'bg-black text-white border-black' 
                                  : 'bg-white text-neutral-400 border-neutral-200 hover:border-black'
                              }`}
                            >
                              {status.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Initiative Priority</label>
                        <div className="flex gap-2">
                          {['low', 'medium', 'high'].map(priority => (
                            <button
                              key={priority}
                              type="button"
                              onClick={() => setNewPriority(priority as any)}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                                newPriority === priority 
                                  ? 'bg-black text-white border-black' 
                                  : 'bg-white text-neutral-400 border-neutral-200 hover:border-black'
                              }`}
                            >
                              {priority}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Target Deadline</label>
                        <input 
                          type="datetime-local" 
                          className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold"
                          value={newDeadline}
                          onChange={(e) => setNewDeadline(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Strategic Description</label>
                      <textarea 
                        rows={3}
                        className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-medium resize-none"
                        placeholder="Define the scope and mission objectives..."
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-xs font-black uppercase tracking-widest text-neutral-400">Assign Contributors</label>
                        <button 
                          type="button"
                          onClick={() => {
                            if (selectedMembers.length === allUsers.length) {
                              setSelectedMembers([]);
                            } else {
                              setSelectedMembers(allUsers.map(u => u.id));
                            }
                          }}
                          className="text-[10px] font-black uppercase tracking-widest text-black hover:underline"
                        >
                          {selectedMembers.length === allUsers.length ? 'Deselect All' : 'Select All'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-neutral-50 rounded-2xl border border-neutral-100">
                         {allUsers.map(u => (
                           <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              if (selectedMembers.includes(u.id)) {
                                setSelectedMembers(selectedMembers.filter(id => id !== u.id));
                              } else {
                                setSelectedMembers([...selectedMembers, u.id]);
                              }
                            }}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                              selectedMembers.includes(u.id) 
                                ? 'bg-black text-white border-black' 
                                : 'bg-white text-neutral-500 border-neutral-200 hover:border-black'
                            }`}
                           >
                             {u.username} {u.id === user?.id && '(You)'}
                             {selectedMembers.includes(u.id) ? <X size={12} /> : <PlusCircle size={12} />}
                           </button>
                         ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 pb-4">
                    <button 
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 px-6 py-4 border-2 border-neutral-200 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-neutral-50 transition-colors"
                    >
                      Abort
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 px-6 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200"
                    >
                      {editingProject ? 'Commit Changes' : 'Execute Launch'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
