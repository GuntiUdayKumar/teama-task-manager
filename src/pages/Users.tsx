import { useEffect, useState } from 'react';
import api from '../services/api.ts';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  Mail, 
  Shield, 
  ShieldCheck,
  Search,
  MoreHorizontal
} from 'lucide-react';

interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'member';
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="space-y-6">
    {[1,2,3,4].map(i => <div key={i} className="h-20 bg-neutral-100 rounded-2xl animate-pulse" />)}
  </div>;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-black tracking-tight mb-2">Personnel</h1>
        <p className="text-neutral-500 font-medium tracking-wide italic">Active operators and system administrators within the collective.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
        <input 
          type="text" 
          placeholder="Locate personnel..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-neutral-200 rounded-[2rem] focus:outline-none focus:ring-2 focus:ring-black transition-all font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {filteredUsers.map((u) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 group hover:border-black transition-all"
          >
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
               <div className="w-12 h-12 sm:w-14 sm:h-14 bg-neutral-50 border-2 border-neutral-100 rounded-2xl flex items-center justify-center text-neutral-300 shrink-0">
                  <UserIcon size={20} className="sm:w-6 sm:h-6" />
               </div>
               <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-black tracking-tight flex items-center gap-2 truncate">
                    <span className="truncate">{u.username}</span>
                    {u.role === 'admin' ? 
                      <ShieldCheck size={16} className="text-black shrink-0" /> : 
                      <Shield size={16} className="text-neutral-300 shrink-0" />
                    }
                  </h3>
                  <div className="flex items-center gap-2 text-neutral-400 font-medium text-xs sm:text-sm mt-1 truncate">
                     <Mail size={12} className="shrink-0" />
                     <span className="truncate">{u.email}</span>
                  </div>
               </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t border-dotted border-neutral-100 sm:border-0 pt-3 sm:pt-0 gap-2 shrink-0">
               <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shrink-0 ${
                 u.role === 'admin' ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'
               }`}>
                 {u.role}
               </span>
               <button className="text-neutral-300 hover:text-black opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all p-1">
                  <MoreHorizontal size={18} />
               </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
