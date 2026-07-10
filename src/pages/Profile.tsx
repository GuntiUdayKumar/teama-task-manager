import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import api from '../services/api.ts';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Shield, Key, Save, AlertCircle, CheckCircle2, Briefcase, ChevronRight, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface Project {
  id: number;
  name: string;
  status: string;
  Members?: any[];
}

export default function Profile() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState(user?.username || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const hasChanges = username !== user?.username || password !== '';

  useEffect(() => {
    const fetchUserProjects = async () => {
      try {
        const response = await api.get('/projects');
        // Filter projects where current user is the owner or listed in the Members array
        const userProjects = (response.data || []).filter((p: any) => 
          p.ownerId === user?.id || p.Members?.some((m: any) => m.id === user?.id)
        );
        setProjects(userProjects);
      } catch (error: any) {
        console.error('Failed to fetch user projects:', error.response?.data?.message || error.message);
      } finally {
        setProjectsLoading(false);
      }
    };
    if (user) {
      fetchUserProjects();
    }
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanges) return;

    if (password && password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await api.put('/auth/profile', { username, password });
      const token = localStorage.getItem('token');
      if (token) {
        login(token, response.data.user);
      }
      setMessage({ type: 'success', text: 'Profile updated successfully' });
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-1.5 sm:mb-2">User Profile</h1>
        <p className="text-xs sm:text-sm text-neutral-500 font-medium tracking-wide italic">Manage your account credentials and personal preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Profile Info Summary */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-neutral-100 rounded-3xl border-2 border-neutral-200 flex items-center justify-center text-neutral-400 mb-5 sm:mb-6">
              <User size={40} className="sm:w-12 sm:h-12" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">{user?.username}</h2>
            <p className="text-xs sm:text-sm text-neutral-500 font-medium mb-5 sm:mb-6">{user?.email}</p>
            
            <div className="w-full pt-5 sm:pt-6 border-t border-dotted border-neutral-200 space-y-3">
              <div className="flex justify-between items-center px-2">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-neutral-400">Account Role</span>
                <span className="px-2.5 py-1 bg-black text-white rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
                  {user?.role}
                </span>
              </div>
              <div className="flex justify-between items-center px-2">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-neutral-400">Operator ID</span>
                <span className="text-[9px] sm:text-[10px] font-mono font-bold text-neutral-500">#{String(user?.id).padStart(4, '0')}</span>
              </div>
            </div>
          </motion.div>

          {/* User Projects Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm"
          >
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-neutral-400 flex items-center gap-2 mb-5 sm:mb-6">
              <Briefcase size={14} className="sm:w-4 sm:h-4" /> My Initiatives
            </h3>
            
            <div className="space-y-4">
              {projectsLoading ? (
                [1, 2].map(i => <div key={i} className="h-16 bg-neutral-50 rounded-2xl animate-pulse" />)
              ) : projects.length > 0 ? (
                projects.map((project) => (
                  <Link 
                    key={project.id} 
                    to={`/projects/${project.id}`}
                    className="flex justify-between items-center p-4 bg-neutral-50 rounded-2xl border border-transparent hover:border-black transition-all group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-black tracking-tight group-hover:underline underline-offset-2 truncate">{project.name}</p>
                      <p className="text-[9px] sm:text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{project.status}</p>
                    </div>
                    <ChevronRight size={16} className="text-neutral-300 group-hover:translate-x-1 transition-transform shrink-0" />
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                  <Briefcase size={28} className="mx-auto mb-3 text-neutral-300 sm:w-8 sm:h-8" />
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 px-4">No active projects associated with your account</p>
                </div>
              )}
            </div>
          </motion.div>

          <div className="bg-neutral-900 text-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] relative overflow-hidden">
             <h3 className="text-base sm:text-lg font-black uppercase tracking-tight mb-3 sm:mb-4 relative z-10">Security Notice</h3>
             <p className="text-neutral-400 text-xs sm:text-sm font-medium relative z-10 leading-relaxed">
               Regularly rotating your operational credentials is a core requirement for system integrity. Avoid reusing passwords from non-secure environments.
             </p>
             <div className="absolute -bottom-10 -right-10 text-[6rem] sm:text-[8rem] font-black text-neutral-800 select-none pointer-events-none italic opacity-50">
               !
             </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm"
          >
            <form onSubmit={handleUpdate} className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="space-y-4 sm:space-y-6">
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-neutral-400 flex items-center gap-2">
                    <User size={14} className="sm:w-4 sm:h-4" /> Basic Information
                  </h3>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 sm:mb-3">Public Username</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3.5 sm:px-5 sm:py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold text-sm sm:text-base"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 sm:mb-3">Email Access (Immutable)</label>
                    <div className="w-full px-4 py-3.5 sm:px-5 sm:py-4 bg-neutral-100 border border-neutral-100 rounded-2xl font-bold flex items-center gap-3 text-neutral-400 cursor-not-allowed text-xs sm:text-sm truncate">
                       <Mail size={16} className="shrink-0" />
                       <span className="truncate">{user?.email}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-neutral-400 flex items-center gap-2">
                    <Key size={14} className="sm:w-4 sm:h-4" /> Credentials
                  </h3>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 sm:mb-3">New Password (Optional)</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full px-4 py-3.5 sm:px-5 sm:py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold text-sm sm:text-base"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 sm:mb-3">Confirm Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full px-4 py-3.5 sm:px-5 sm:py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold text-sm sm:text-base"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {message.text && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-bold ${
                    message.type === 'success' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'
                  }`}
                >
                  {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {message.text}
                </motion.div>
              )}

              <div className="pt-5 sm:pt-6 border-t border-neutral-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="w-full sm:w-auto border border-neutral-200 text-neutral-600 hover:text-red-600 hover:bg-red-50 hover:border-red-100 px-8 py-3.5 sm:px-10 sm:py-4 rounded-2xl font-black uppercase tracking-widest text-xs sm:text-sm transition-all flex items-center justify-center gap-3"
                  id="profile-logout-btn"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
                <button 
                  type="submit"
                  disabled={loading || !hasChanges}
                  className="w-full sm:w-auto bg-black text-white px-8 py-3.5 sm:px-10 sm:py-4 rounded-2xl font-black uppercase tracking-widest text-xs sm:text-sm hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200 flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  {loading ? 'Processing...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
