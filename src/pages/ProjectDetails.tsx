import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  ChevronLeft, 
  Clock, 
  AlertTriangle, 
  CheckCircle2,
  Calendar,
  User as UserIcon,
  MessageSquare,
  Trash2,
  Edit,
  X,
  FileSpreadsheet,
  Mail
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import GmailShareModal from '../components/GmailShareModal.tsx';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  Assignee?: { username: string };
}

export default function ProjectDetails() {
  const { user } = useAuth();
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [loadingTask, setLoadingTask] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [activeKanbanTab, setActiveKanbanTab] = useState<'todo' | 'in_progress' | 'completed'>('todo');
  
  // Task Form (for creation)
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');

  // Gmail Modal Configuration States
  const [gmailModalType, setGmailModalType] = useState<'report' | 'assignee' | 'deadline'>('report');
  const [gmailPrefilledRecipient, setGmailPrefilledRecipient] = useState('');
  const [gmailPrefilledSubject, setGmailPrefilledSubject] = useState('');
  const [gmailPrefilledMessage, setGmailPrefilledMessage] = useState('');
  const [gmailModalViewName, setGmailModalViewName] = useState('');
  const [gmailTasksList, setGmailTasksList] = useState<any[]>([]);
  const [notifyAssigneeCheck, setNotifyAssigneeCheck] = useState(false);

  const openTaskModal = () => {
    setNotifyAssigneeCheck(false);
    setIsTaskModalOpen(true);
  };

  const openGmailReport = () => {
    setGmailModalType('report');
    setGmailPrefilledRecipient('');
    setGmailPrefilledSubject(`TeamTask Report: ${project?.name || 'Project'} (${format(new Date(), 'yyyy-MM-dd')})`);
    setGmailPrefilledMessage('');
    setGmailModalViewName(project?.name || 'Project');
    setGmailTasksList(project?.Tasks || []);
    setIsGmailModalOpen(true);
  };

  const triggerDeadlineNotification = () => {
    if (!project) return;
    const recipientEmails = project.Members?.map((m: any) => m.email).filter(Boolean).join(', ') || '';
    const formattedDeadline = project.deadline ? format(new Date(project.deadline), 'MMMM dd, yyyy') : 'Indefinite';
    
    setGmailModalType('deadline');
    setGmailPrefilledRecipient(recipientEmails);
    setGmailPrefilledSubject(`🚨 Urgent: Project Deadline Approaching - "${project.name}"`);
    setGmailPrefilledMessage(`Hello Team,\n\nThis is an urgent notification that the deadline for our project "${project.name}" is approaching. The project is due on ${formattedDeadline}.\n\nPlease review your assigned tasks, make sure their status is accurately tracked in our workspace, and coordinate to finish outstanding deliverables.\n\nBest regards,\n${user?.username || 'Project Lead'}`);
    setGmailModalViewName(project.name);
    setGmailTasksList(project.Tasks || []);
    setIsGmailModalOpen(true);
  };

  const getDaysRemaining = () => {
    if (!project?.deadline) return null;
    const deadlineDate = new Date(project.deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleExportCSV = () => {
    if (!project || !project.Tasks) return;
    const headers = ['Task ID', 'Title', 'Description', 'Priority', 'Status', 'Due Date', 'Assignee'];
    const rows = project.Tasks.map((t: any) => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.priority,
      t.status,
      t.dueDate ? format(new Date(t.dueDate), 'yyyy-MM-dd') : '---',
      `"${(t.Assignee?.username || '').replace(/"/g, '""')}"`
    ]);
    const csvString = [headers.join(','), ...rows.map((e: any) => e.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${project.name.toLowerCase().replace(/\s+/g, '_')}_tasks_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      console.error('Failed to fetch project');
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskDetails = async (taskId: number) => {
    setLoadingTask(true);
    try {
      const response = await api.get(`/tasks/${taskId}`);
      setSelectedTask(response.data);
    } catch (error) {
      alert('Failed to load task details');
    } finally {
      setLoadingTask(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;

    try {
      const response = await api.post(`/tasks/${selectedTask.id}/comments`, { content: newComment });
      setSelectedTask((prev: any) => ({
        ...prev,
        Comments: [...(prev.Comments || []), response.data]
      }));
      setNewComment('');
    } catch (error) {
      alert('Failed to add comment');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        dueDate: taskDueDate,
        assigneeId: taskAssignee ? Number(taskAssignee) : null,
        projectId: Number(id)
      });
      
      const createdTitle = taskTitle;
      const createdDesc = taskDesc;
      const createdPriority = taskPriority;
      const createdDueDate = taskDueDate;
      const createdAssigneeId = taskAssignee;

      setIsTaskModalOpen(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskDueDate('');
      setTaskAssignee('');
      fetchProject();

      // If notify assignee is checked and there is an assignee
      if (notifyAssigneeCheck && createdAssigneeId) {
        const selectedMember = project?.Members?.find((m: any) => m.id === Number(createdAssigneeId));
        if (selectedMember && selectedMember.email) {
          const assigneeName = selectedMember.username;
          const assigneeEmail = selectedMember.email;
          const priorityLabel = createdPriority === 'high' ? 'Critical Alpha' : createdPriority === 'medium' ? 'Medium Priority' : 'Low Intensity';
          const dueDateLabel = createdDueDate ? format(new Date(createdDueDate), 'MMMM dd, yyyy') : 'Indefinite';
          
          setGmailModalType('assignee');
          setGmailPrefilledRecipient(assigneeEmail);
          setGmailPrefilledSubject(`New Task Assignment: ${createdTitle}`);
          setGmailPrefilledMessage(`Hello ${assigneeName},\n\nYou have been assigned a new task: "${createdTitle}" in project "${project?.name || ''}".\n\nPriority: ${priorityLabel}\nDue Date: ${dueDateLabel}\n\nPlease click to view details and log your status updates.`);
          setGmailModalViewName(project?.name || 'Project');
          setGmailTasksList([{
            id: Date.now(),
            title: createdTitle,
            description: createdDesc,
            priority: createdPriority,
            dueDate: createdDueDate,
            Project: { name: project?.name || 'Project' },
            Assignee: { username: assigneeName }
          }]);
          setIsGmailModalOpen(true);
        }
      }
    } catch (error) {
      alert('Failed to create task');
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchProject();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div className="space-y-8 animate-pulse">
    <div className="h-12 w-48 bg-neutral-200 rounded-xl" />
    <div className="h-40 bg-neutral-100 rounded-[2.5rem]" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
       {[1,2,3].map(i => <div key={i} className="h-96 bg-neutral-50 rounded-[2rem]" />)}
    </div>
  </div>;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="text-green-500" size={18} />;
      case 'in_progress': return <Clock className="text-amber-500" size={18} />;
      default: return <div className="w-[18px] h-[18px] rounded-full border-2 border-neutral-300" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-50 text-red-600 border-red-100';
      case 'low': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-amber-50 text-amber-600 border-amber-100';
    }
  };

  const tasksByStatus = {
    todo: project?.Tasks?.filter((t: any) => t.status === 'todo') || [],
    in_progress: project?.Tasks?.filter((t: any) => t.status === 'in_progress') || [],
    completed: project?.Tasks?.filter((t: any) => t.status === 'completed') || []
  };

  return (
    <div className="space-y-6 sm:space-y-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-3 sm:space-y-4 w-full">
          <Link to="/projects" className="inline-flex items-center gap-2 text-neutral-400 font-bold uppercase tracking-widest text-xs hover:text-black transition-colors">
            <ChevronLeft size={14} /> Back to Library
          </Link>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h1 className="text-3xl xs:text-4xl sm:text-5xl font-black tracking-tighter break-words max-w-full">{project?.name}</h1>
            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-neutral-100 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-neutral-500 shrink-0">
              {project?.status}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 font-medium italic max-w-2xl leading-relaxed">{project?.description}</p>
          {project?.Members && project.Members.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2" id={`project-assigned-team-details-${project.id}`}>
              {project.Members.map((m: any) => (
                <div key={m.id} className="inline-flex items-center gap-2 bg-neutral-50 border border-neutral-200 pl-2 pr-3 py-1 rounded-full" id={`project-member-${project.id}-${m.id}`}>
                  <div className="w-5 h-5 bg-black text-white rounded-full flex items-center justify-center text-[9px] font-black uppercase">
                    {m.username.charAt(0)}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] font-black text-neutral-800 leading-none">{m.username}</span>
                    <span className="text-[8px] text-neutral-400 font-mono leading-none">{m.email}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto">
          <button 
            onClick={handleExportCSV}
            className="flex-1 xs:flex-none flex items-center justify-center gap-2 px-4 py-3 sm:px-5 sm:py-4 bg-white border border-neutral-200 text-neutral-800 hover:border-black rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
            title="Export project tasks to CSV"
          >
            <FileSpreadsheet size={14} className="text-neutral-500" />
            <span>Export CSV</span>
          </button>
          
          <button 
            onClick={openGmailReport}
            className="flex-1 xs:flex-none flex items-center justify-center gap-2 px-4 py-3 sm:px-5 sm:py-4 bg-white border border-neutral-200 text-neutral-800 hover:border-black rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
            title="Share project report via Gmail"
          >
            <Mail size={14} className="text-neutral-500" />
            <span>Share Gmail</span>
          </button>

          {user?.role === 'admin' && (
            <button 
              onClick={openTaskModal}
              className="w-full xs:w-auto bg-black text-white px-6 py-3.5 sm:px-8 sm:py-4 rounded-2xl font-black uppercase tracking-widest text-xs sm:text-sm hover:bg-neutral-800 transition-all shadow-lg text-center"
            >
              Deploy Task
            </button>
          )}
        </div>
      </div>

      {project?.deadline && (
        <div className={cn(
          "p-6 rounded-[2rem] border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm",
          getDaysRemaining() !== null && getDaysRemaining()! <= 14 && getDaysRemaining()! >= 0
            ? "bg-red-50 border-red-100 text-red-950"
            : "bg-neutral-50 border-neutral-100 text-neutral-800"
        )}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-3 rounded-2xl",
              getDaysRemaining() !== null && getDaysRemaining()! <= 14 && getDaysRemaining()! >= 0
                ? "bg-red-100 text-red-700 animate-pulse"
                : "bg-neutral-100 text-neutral-600"
            )}>
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Strategic Timeline Limit</p>
              <h4 className="text-lg font-black tracking-tight">
                Deadline: {format(new Date(project.deadline), 'MMMM dd, yyyy')} 
                {getDaysRemaining() !== null && (
                  <span className="font-medium text-sm ml-2 italic">
                    ({getDaysRemaining()! < 0 ? 'Overdue' : `${getDaysRemaining()!} days remaining`})
                  </span>
                )}
              </h4>
            </div>
          </div>
          
          <button 
            onClick={triggerDeadlineNotification}
            className={cn(
              "flex items-center gap-2 px-5 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm",
              getDaysRemaining() !== null && getDaysRemaining()! <= 14 && getDaysRemaining()! >= 0
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-black hover:bg-neutral-800 text-white"
            )}
            title="Warn all project members of approaching deadline"
          >
            <Mail size={14} />
            <span>Notify Team via Gmail</span>
          </button>
        </div>
      )}

      {/* Mobile Kanban Tabs */}
      <div className="flex md:hidden bg-neutral-100 p-1 rounded-2xl gap-1">
        {(Object.keys(tasksByStatus) as Array<keyof typeof tasksByStatus>).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveKanbanTab(status)}
            className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex flex-col xs:flex-row items-center justify-center gap-1.5 ${
              activeKanbanTab === status 
                ? 'bg-white text-black shadow-sm' 
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            <span>{status.replace('_', ' ')}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black ${
              activeKanbanTab === status ? 'bg-neutral-100 text-neutral-600' : 'bg-neutral-200 text-neutral-400'
            }`}>
              {tasksByStatus[status].length}
            </span>
          </button>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-start">
        {(Object.keys(tasksByStatus) as Array<keyof typeof tasksByStatus>).map((status) => (
          <div 
            key={status} 
            className={`bg-neutral-100 p-4 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] min-h-[400px] sm:min-h-[500px] flex flex-col ${
              activeKanbanTab === status ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="flex justify-between items-center mb-6 px-2">
               <h3 className="text-sm font-black uppercase tracking-[0.2em] text-neutral-400">
                 {status.replace('_', ' ')}
               </h3>
               <span className="bg-white px-3 py-1 rounded-full text-[10px] font-black text-neutral-400 border border-neutral-200">
                 {tasksByStatus[status].length}
               </span>
            </div>
            
            <div className="space-y-4 flex-1">
              {tasksByStatus[status].map((task: any) => (
                <motion.div 
                  key={task.id}
                  layoutId={String(task.id)}
                  onClick={() => fetchTaskDetails(task.id)}
                  className="bg-white p-5 rounded-3xl shadow-sm border border-neutral-200 hover:border-black transition-colors cursor-pointer group"
                >
                   <div className="flex justify-between items-start mb-4">
                      <div className={`px-2 py-0.5 rounded-lg border text-[8px] font-black uppercase tracking-widest ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </div>
                      {user?.role === 'admin' && (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               // TODO: Implement task edit
                             }} 
                             className="text-neutral-400 hover:text-black"
                            >
                              <Edit size={14} />
                            </button>
                           <button 
                             onClick={async (e) => {
                               e.stopPropagation();
                               if (confirm('Are you sure you want to delete this task? It will be removed even if its due date or deadline has not been reached.')) {
                                 try {
                                   await api.delete(`/tasks/${task.id}`);
                                   fetchProject();
                                 } catch (error) {
                                   alert('Failed to delete task.');
                                 }
                               }
                             }} 
                             className="text-neutral-400 hover:text-red-500"
                            >
                             <Trash2 size={14} />
                           </button>
                        </div>
                      )}
                   </div>
                   
                   <h4 className="text-lg font-bold tracking-tight mb-2">{task.title}</h4>
                   <p className="text-xs text-neutral-500 line-clamp-2 mb-6 font-medium italic opacity-70">
                     {task.description}
                   </p>

                   <div className="flex items-center justify-between pt-4 border-t border-dotted border-neutral-100">
                      <div className="flex items-center gap-2">
                         <div className="w-6 h-6 bg-neutral-50 rounded-full flex items-center justify-center border border-neutral-200">
                            <UserIcon size={12} className="text-neutral-400" />
                         </div>
                         <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                           {task.Assignee?.username || 'Unassigned'}
                         </span>
                      </div>
                      
                      <div className="flex gap-3">
                         {user?.role === 'admin' && status !== 'completed' && (
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               updateTaskStatus(task.id, 'completed');
                             }} 
                             className="text-neutral-300 hover:text-green-500 transition-colors"
                           >
                             <CheckCircle2 size={18} />
                           </button>
                         )}
                         {user?.role === 'admin' && status === 'todo' && (
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               updateTaskStatus(task.id, 'in_progress');
                             }} 
                             className="text-neutral-300 hover:text-amber-500 transition-colors"
                           >
                             <Clock size={18} />
                           </button>
                         )}
                         <div className="text-neutral-300 hover:text-black">
                            <MessageSquare size={16} />
                         </div>
                      </div>
                   </div>
                </motion.div>
              ))}

              {tasksByStatus[status].length === 0 && (
                <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-neutral-200 rounded-3xl opacity-30 select-none">
                   <AlertTriangle size={24} />
                   <p className="text-[10px] font-black uppercase tracking-widest mt-2">No Records</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Creation Modal */}
      <AnimatePresence>
        {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsTaskModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-10">
               <div className="flex justify-between items-center mb-10">
                  <h2 className="text-3xl font-black uppercase tracking-tight">System Provision</h2>
                  <button onClick={() => setIsTaskModalOpen(false)} className="p-2 hover:bg-neutral-100 rounded-xl transition-colors">
                    <X size={24} />
                  </button>
               </div>

               <form onSubmit={handleCreateTask} className="space-y-6">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Task Title</label>
                    <input required type="text" className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Task Description</label>
                    <textarea className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold h-24 resize-none" value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="Provide optional details..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Priority</label>
                      <select className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black font-bold uppercase tracking-widest text-[10px]" value={taskPriority} onChange={e => setTaskPriority(e.target.value as any)}>
                         <option value="low">Low Intensity</option>
                         <option value="medium">Medium Priority</option>
                         <option value="high">Critical Alpha</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Due Date</label>
                      <input required type="date" className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black font-bold" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-3">Assign Operator</label>
                    <select className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black font-bold uppercase tracking-widest text-[10px]" value={taskAssignee} onChange={e => setTaskAssignee(e.target.value)}>
                       <option value="">Unassigned</option>
                       {project?.Members?.map((m: any) => (
                         <option key={m.id} value={m.id}>{m.username}</option>
                       ))}
                    </select>
                  </div>

                  {taskAssignee && (
                    <div className="flex items-center justify-between p-4 bg-neutral-50 border border-neutral-100 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                          <Mail size={16} />
                        </div>
                        <div>
                          <span className="block text-xs font-black uppercase tracking-wide text-neutral-900">Notify Assignee</span>
                          <span className="text-[10px] text-neutral-400 font-bold">Transmit briefing email via Gmail</span>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={notifyAssigneeCheck} 
                          onChange={(e) => setNotifyAssigneeCheck(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                      </label>
                    </div>
                  )}
                  <button type="submit" className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200 mt-4">
                     Confirm Provision
                  </button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Task Detail Modal */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setSelectedTask(null)} 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div>
                   <div className={`inline-block px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest mb-4 ${getPriorityColor(selectedTask.priority)}`}>
                    {selectedTask.priority} Intensity
                  </div>
                  <h2 className="text-3xl font-black tracking-tight">{selectedTask.title}</h2>
                </div>
                <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-neutral-100 rounded-xl transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 pt-0 space-y-8 hide-scrollbar">
                <div className="grid grid-cols-2 gap-8 border-b border-neutral-100 pb-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Assigned Operator</p>
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-neutral-900 rounded-full flex items-center justify-center border border-neutral-800 text-white shadow-lg">
                          {selectedTask.Assignee ? (
                            <span className="font-bold text-sm">{selectedTask.Assignee.username.charAt(0).toUpperCase()}</span>
                          ) : (
                            <UserIcon size={18} className="text-neutral-500" />
                          )}
                       </div>
                       <div className="text-left">
                          <p className="font-black text-sm tracking-tight">{selectedTask.Assignee?.username || 'Unassigned'}</p>
                          <p className="text-[9px] text-neutral-400 uppercase font-bold tracking-widest">{selectedTask.Assignee ? 'Verified Agent' : 'Awaiting Assignment'}</p>
                       </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Expiration Date</p>
                    <div className="flex items-center gap-2 font-bold h-10">
                       <Calendar size={14} className="text-neutral-400" />
                       {selectedTask.dueDate ? format(new Date(selectedTask.dueDate), 'MMMM dd, yyyy') : 'Indefinite'}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Task Objective</p>
                  <p className="text-neutral-600 font-medium leading-relaxed italic">
                    {selectedTask.description || 'No detailed instructions available.'}
                  </p>
                </div>

                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Task Status</p>
                   <div className="flex gap-2">
                      {['todo', 'in_progress', 'completed'].map((status) => (
                        <button
                          key={status}
                          disabled={user?.role !== 'admin'}
                          onClick={async () => {
                            await updateTaskStatus(selectedTask.id, status);
                            setSelectedTask((prev: any) => ({ ...prev, status }));
                          }}
                          className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                            selectedTask.status === status 
                              ? "bg-black text-white border-black" 
                              : "bg-neutral-50 text-neutral-400 border-neutral-100 hover:border-black",
                            user?.role !== 'admin' && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          {status.replace('_', ' ')}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-6 pt-8 border-t border-neutral-100">
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Comm Logs ({selectedTask.Comments?.length || 0})</p>
                   
                   <div className="space-y-4">
                      {selectedTask.Comments?.map((comment: any) => (
                        <div key={comment.id} className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
                           <div className="flex justify-between mb-2">
                              <span className="text-[10px] font-bold uppercase text-neutral-400">{comment.User?.username}</span>
                              <span className="text-[9px] font-medium text-neutral-300">{format(new Date(comment.createdAt), 'MMM dd, HH:mm')}</span>
                           </div>
                           <p className="text-xs font-medium text-neutral-600">{comment.content}</p>
                        </div>
                      ))}
                      
                      {(!selectedTask.Comments || selectedTask.Comments.length === 0) && (
                        <p className="text-center py-4 text-[10px] font-bold text-neutral-300 uppercase tracking-widest italic">No entry logs found.</p>
                      )}
                   </div>

                   <form onSubmit={handleAddComment} className="relative">
                      <input 
                        type="text" 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Log message..."
                        className="w-full bg-neutral-100 border border-neutral-200 px-5 py-4 rounded-2xl pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black transition-all"
                      />
                      <button 
                        type="submit"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black text-white rounded-xl hover:bg-neutral-800 transition-colors"
                      >
                         <Plus size={16} />
                      </button>
                   </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <GmailShareModal 
        isOpen={isGmailModalOpen} 
        onClose={() => setIsGmailModalOpen(false)} 
        tasks={gmailTasksList} 
        viewName={gmailModalViewName || project?.name || 'Project'}
        type={gmailModalType}
        prefilledRecipient={gmailPrefilledRecipient}
        prefilledSubject={gmailPrefilledSubject}
        prefilledMessage={gmailPrefilledMessage}
      />
    </div>
  );
}
