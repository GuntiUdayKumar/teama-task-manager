import { useEffect, useState } from 'react';
import api from '../services/api.ts';
import { motion } from 'motion/react';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  Plus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';

interface Stats {
  projectsCount: number;
  tasksCount: number;
  completedTasksCount: number;
  pendingTasksCount: number;
  overdueTasksCount: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-64 bg-neutral-200 rounded-3xl" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-3xl" />)}
    </div>
  </div>;

  const chartData = [
    { name: 'Completed', value: stats?.completedTasksCount || 0, color: '#10b981' },
    { name: 'Pending', value: stats?.pendingTasksCount || 0, color: '#f59e0b' },
    { name: 'Overdue', value: stats?.overdueTasksCount || 0, color: '#ef4444' },
  ];

  const StatCard = ({ title, value, icon: Icon, colorClass, trend }: any) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-4 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-neutral-200 shadow-sm flex flex-col justify-between"
    >
      <div className="flex justify-between items-start mb-3 sm:mb-4">
        <div className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl ${colorClass}`}>
          <Icon size={20} className="sm:w-6 sm:h-6" />
        </div>
        {trend && (
          <div className="flex items-center gap-0.5 sm:gap-1 text-green-600 text-[9px] sm:text-xs font-bold uppercase tracking-widest bg-green-50 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full shrink-0">
            <TrendingUp size={10} className="sm:w-3 sm:h-3" /> {trend}
          </div>
        )}
      </div>
      <div>
        <p className="text-[10px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest truncate">{title}</p>
        <p className="text-xl xs:text-2xl sm:text-4xl font-black mt-1 leading-none">{value}</p>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6 sm:space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-1.5 sm:mb-2">Performance Overview</h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-medium tracking-wide italic">Real-time indicators of team productivity and output.</p>
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
          <Link to="/projects" className="w-full sm:w-auto bg-black text-white px-5 py-3 sm:px-6 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200 text-sm">
            <Plus size={18} />
            New Project
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard 
          title="Active Projects" 
          value={stats?.projectsCount} 
          icon={Briefcase} 
          colorClass="bg-blue-50 text-blue-600"
          trend="+2%"
        />
        <StatCard 
          title="Completed Tasks" 
          value={stats?.completedTasksCount} 
          icon={CheckCircle2} 
          colorClass="bg-green-50 text-green-600"
          trend="+15%"
        />
        <StatCard 
          title="Pending Tasks" 
          value={stats?.pendingTasksCount} 
          icon={Clock} 
          colorClass="bg-amber-50 text-amber-600"
        />
        <StatCard 
          title="Overdue Alert" 
          value={stats?.overdueTasksCount} 
          icon={AlertCircle} 
          colorClass="bg-red-50 text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-neutral-200 shadow-sm min-h-[400px]">
          <div className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center mb-6 sm:mb-10">
            <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight">Task Distribution</h3>
            <div className="flex flex-wrap gap-4 sm:gap-6 items-center">
               {chartData.map(d => (
                 <div key={d.name} className="flex items-center gap-2">
                   <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                   <span className="text-[10px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest">{d.name}</span>
                 </div>
               ))}
            </div>
          </div>
          <div className="h-[280px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 700, fill: '#A3A3A3' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 700, fill: '#A3A3A3' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8f8f8' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px 20px' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-black text-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] relative overflow-hidden flex flex-col justify-between min-h-[350px] lg:min-h-0">
           <div>
             <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight mb-3 sm:mb-4">Sprint Goal</h3>
             <p className="text-neutral-400 text-sm font-medium">95% completion rate target for the current quarter. Keep up the momentum.</p>
           </div>

           <div className="space-y-6 relative z-10">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                  <span>Progress</span>
                  <span>{stats ? Math.round((stats.completedTasksCount / (stats.tasksCount || 1)) * 100) : 0}%</span>
                </div>
                <div className="h-3 bg-neutral-900 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: stats ? `${(stats.completedTasksCount / (stats.tasksCount || 1)) * 100}%` : 0 }}
                    className="h-full bg-white"
                   />
                </div>
              </div>

              <button className="w-full bg-white text-black py-3.5 sm:py-4 rounded-2xl font-bold hover:bg-neutral-100 transition-all flex items-center justify-center gap-2 text-sm">
                 View Report
                 <ArrowRight size={18} />
              </button>
           </div>

           <div className="absolute -bottom-10 -right-10 text-[8rem] sm:text-[10rem] font-black text-neutral-900 select-none pointer-events-none opacity-50 italic">
             %
           </div>
        </div>
      </div>
    </div>
  );
}

const ArrowRight = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);
