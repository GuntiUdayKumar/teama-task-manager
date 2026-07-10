import { useEffect, useState } from 'react';
import api from '../services/api.ts';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Hash,
  User as UserIcon,
  Search,
  Filter,
  FileSpreadsheet,
  Mail
} from 'lucide-react';
import { format } from 'date-fns';
import GmailShareModal from '../components/GmailShareModal.tsx';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  Project?: { name: string };
  Assignee?: { username: string };
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Task ID', 'Title', 'Description', 'Project', 'Priority', 'Status', 'Due Date', 'Assignee'];
    const rows = filteredTasks.map(t => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${(t.Project?.name || '').replace(/"/g, '""')}"`,
      t.priority,
      t.status,
      t.dueDate ? format(new Date(t.dueDate), 'yyyy-MM-dd') : '---',
      `"${(t.Assignee?.username || '').replace(/"/g, '""')}"`
    ]);
    const csvString = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tasks_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTasks = tasks.filter(t => filterStatus === 'all' || t.status === filterStatus);

  if (loading) return <div className="space-y-6 animate-pulse">
    {[1,2,3,4,5].map(i => <div key={i} className="h-20 bg-neutral-100 rounded-2xl" />)}
  </div>;

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Inventory</h1>
          <p className="text-neutral-500 font-medium tracking-wide italic">Detailed breakdown of active assignments and operational status.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-stretch sm:items-center">
          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-3 bg-white border border-neutral-200 text-neutral-800 hover:border-black rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
              title="Export filtered tasks as CSV file"
            >
              <FileSpreadsheet size={14} className="text-neutral-500" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setIsGmailModalOpen(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-3 bg-black hover:bg-neutral-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-black/10"
              title="Send report securely using Google Mail"
            >
              <Mail size={14} />
              <span>Share Gmail</span>
            </button>
          </div>

          <div className="flex gap-1 bg-white p-1.5 rounded-2xl shadow-sm border border-neutral-200 overflow-x-auto">
             {['all', 'todo', 'in_progress', 'completed'].map((s) => (
               <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  filterStatus === s ? 'bg-black text-white shadow-md' : 'text-neutral-400 hover:text-neutral-900'
                }`}
               >
                 {s.replace('_', ' ')}
               </button>
             ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm overflow-hidden">
        {/* Desktop and Tablet Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-neutral-400">Assignment</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-neutral-400">Initiative</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-neutral-400">Priority</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-neutral-400">Status</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-right">Schedule</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <motion.tr 
                  key={task.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="group hover:bg-neutral-50 transition-colors border-b border-neutral-50 last:border-0"
                >
                  <td className="px-8 py-6">
                     <div className="flex flex-col">
                        <span className="text-sm font-black tracking-tight group-hover:underline underline-offset-4 decoration-2">{task.title}</span>
                        <span className="text-[10px] text-neutral-400 font-mono mt-1 flex items-center gap-1">
                          <Hash size={10} /> {String(task.id).padStart(4, '0')}
                        </span>
                     </div>
                  </td>
                  <td className="px-8 py-6">
                     <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-black opacity-20" />
                       <span className="text-xs font-bold text-neutral-600">{task.Project?.name}</span>
                     </div>
                  </td>
                  <td className="px-8 py-6">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter inline-block border ${
                       task.priority === 'high' ? 'bg-red-50 text-red-600 border-red-100' :
                       task.priority === 'low' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                       'bg-amber-50 text-amber-600 border-amber-100'
                     }`}>
                       {task.priority}
                     </span>
                  </td>
                  <td className="px-8 py-6">
                     <div className="flex items-center gap-2">
                        {task.status === 'completed' ? <CheckCircle2 size={16} className="text-green-500" /> : 
                         task.status === 'in_progress' ? <Clock size={16} className="text-amber-500" /> : 
                         <AlertCircle size={16} className="text-neutral-300" />}
                        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">{task.status.replace('_', ' ')}</span>
                     </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                     <div className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center justify-end gap-2">
                       <Calendar size={12} />
                       {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : '---'}
                     </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile List View (Cards) */}
        <div className="block md:hidden divide-y divide-neutral-100">
          {filteredTasks.map((task) => (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 space-y-4 hover:bg-neutral-50/50 transition-colors"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-black tracking-tight text-neutral-900 break-words">{task.title}</span>
                  <span className="text-[9px] text-neutral-400 font-mono mt-1 flex items-center gap-1">
                    <Hash size={9} /> {String(task.id).padStart(4, '0')}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border shrink-0 ${
                  task.priority === 'high' ? 'bg-red-50 text-red-600 border-red-100' :
                  task.priority === 'low' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                  'bg-amber-50 text-amber-600 border-amber-100'
                }`}>
                  {task.priority}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                  <div className="w-1.5 h-1.5 rounded-full bg-black opacity-20" />
                  <span className="font-bold">{task.Project?.name || 'No Project'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Calendar size={12} />
                  <span>{task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'No due date'}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-dotted border-neutral-100">
                <div className="flex items-center gap-2">
                  {task.status === 'completed' ? <CheckCircle2 size={14} className="text-green-500" /> : 
                   task.status === 'in_progress' ? <Clock size={14} className="text-amber-500" /> : 
                   <AlertCircle size={14} className="text-neutral-300" />}
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{task.status.replace('_', ' ')}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredTasks.length === 0 && (
          <div className="p-12 sm:p-20 flex flex-col items-center justify-center opacity-20">
             <Filter size={40} className="sm:w-12 sm:h-12" />
             <p className="mt-4 font-black uppercase tracking-widest text-xs sm:text-sm text-center">No assignments matching current filter criteria.</p>
          </div>
        )}
      </div>

      <GmailShareModal 
        isOpen={isGmailModalOpen} 
        onClose={() => setIsGmailModalOpen(false)} 
        tasks={filteredTasks} 
        viewName={filterStatus === 'all' ? 'All Inventory Tasks' : `Inventory Tasks (${filterStatus.replace('_', ' ')})`}
      />
    </div>
  );
}

const Calendar = ({ size }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);
