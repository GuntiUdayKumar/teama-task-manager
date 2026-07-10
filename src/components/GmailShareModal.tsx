import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  Send, 
  CheckCircle, 
  AlertTriangle,
  FileSpreadsheet,
  LogOut,
  UserCheck,
  Loader2
} from 'lucide-react';
import { 
  googleSignIn, 
  getAccessToken, 
  googleSignOut, 
  initGoogleAuth 
} from '../services/googleAuth.ts';
import { format } from 'date-fns';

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

interface GmailShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  viewName: string; // e.g. "Inventory Task List" or Project Name
  type?: 'report' | 'assignee' | 'deadline';
  prefilledRecipient?: string;
  prefilledSubject?: string;
  prefilledMessage?: string;
  onSuccess?: () => void;
}

export default function GmailShareModal({ 
  isOpen, 
  onClose, 
  tasks, 
  viewName,
  type = 'report',
  prefilledRecipient = '',
  prefilledSubject = '',
  prefilledMessage = '',
  onSuccess
}: GmailShareModalProps) {
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [attachCsv, setAttachCsv] = useState(true);

  // Sync auth state
  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      const unsubscribe = initGoogleAuth(
        (user, accessToken) => {
          setGoogleUser(user);
          setToken(accessToken);
          setLoading(false);
        },
        () => {
          setGoogleUser(null);
          setToken(null);
          setLoading(false);
        }
      );

      // Pre-fill fields based on type
      if (type === 'assignee') {
        setRecipient(prefilledRecipient);
        setSubject(prefilledSubject || `New Task Assignment: ${tasks[0]?.title || ''}`);
        setMessageText(prefilledMessage || `Hello,\n\nYou have been assigned a new task: "${tasks[0]?.title || ''}" in project "${viewName}". Please log in to view details and update progress.`);
        setAttachCsv(false);
      } else if (type === 'deadline') {
        setRecipient(prefilledRecipient);
        setSubject(prefilledSubject || `🚨 Deadline Approaching: Project "${viewName}"`);
        setMessageText(prefilledMessage || `Hello Team,\n\nThis is a friendly reminder that the deadline for project "${viewName}" is approaching. Please review outstanding tasks and update their status.`);
        setAttachCsv(false);
      } else {
        setRecipient(prefilledRecipient);
        setSubject(prefilledSubject || `TeamTask Report: ${viewName} (${format(new Date(), 'yyyy-MM-dd')})`);
        setMessageText(prefilledMessage || `Hello,\n\nPlease find the attached task status report from our TeamTask workspace for "${viewName}".\n\nTotal tasks: ${tasks.length}\nCompleted: ${tasks.filter(t => t.status === 'completed').length}\nIn Progress: ${tasks.filter(t => t.status === 'in_progress').length}\n\nBest regards,\nTeamTask Automation`);
        setAttachCsv(true);
      }
      
      setSendSuccess(null);
      setErrorMessage(null);

      return () => unsubscribe();
    }
  }, [isOpen, viewName, tasks, type, prefilledRecipient, prefilledSubject, prefilledMessage]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setToken(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to authenticate with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await googleSignOut();
      setGoogleUser(null);
      setToken(null);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateCsvContent = (): string => {
    const headers = ['Task ID', 'Title', 'Description', 'Project', 'Priority', 'Status', 'Due Date', 'Assignee'];
    const rows = tasks.map(t => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${(t.Project?.name || '').replace(/"/g, '""')}"`,
      t.priority,
      t.status,
      t.dueDate ? format(new Date(t.dueDate), 'yyyy-MM-dd') : '---',
      `"${(t.Assignee?.username || '').replace(/"/g, '""')}"`
    ]);
    return [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  };

  const generateHtmlContent = (): string => {
    if (type === 'assignee') {
      const t = tasks[0];
      const priorityColor = t?.priority === 'high' ? '#ef4444' : t?.priority === 'medium' ? '#f59e0b' : '#3b82f6';
      return `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; background-color: #ffffff;">
          <div style="margin-bottom: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 16px;">
            <h2 style="color: #111827; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.025em; margin: 0 0 8px 0;">New Task Assignment</h2>
            <p style="color: #6b7280; font-size: 14px; margin: 0;">Project: <strong>${viewName}</strong></p>
          </div>
          
          <p style="color: #374151; font-size: 14px; line-height: 1.5; margin-bottom: 24px; white-space: pre-line;">
            ${messageText.replace(/\n/g, '<br />')}
          </p>

          <div style="background-color: #f9fafb; border: 1px solid #f3f4f6; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
            <h3 style="color: #111827; font-size: 15px; font-weight: bold; margin: 0 0 12px 0; text-transform: uppercase;">Task Details</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              ${t ? `
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; width: 120px; font-weight: bold;">Title:</td>
                  <td style="padding: 6px 0; color: #111827; font-weight: bold;">${t.title}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-weight: bold;">Priority:</td>
                  <td style="padding: 6px 0;"><span style="text-transform: uppercase; font-weight: bold; font-size: 11px; color: ${priorityColor}">${t.priority}</span></td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-weight: bold;">Due Date:</td>
                  <td style="padding: 6px 0; color: #4b5563;">${t.dueDate ? format(new Date(t.dueDate), 'MMMM dd, yyyy') : '---'}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-weight: bold;">Description:</td>
                  <td style="padding: 6px 0; color: #4b5563; font-style: italic;">${t.description || 'No description provided.'}</td>
                </tr>
              ` : '<tr><td colspan="2">No task specified</td></tr>'}
            </table>
          </div>

          <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; text-align: center; color: #9ca3af; font-size: 11px;">
            Sent securely via TeamTask Google Workspace integration.
          </div>
        </div>
      `;
    }

    if (type === 'deadline') {
      const activeTasks = tasks.filter(t => t.status !== 'completed');
      return `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; background-color: #ffffff;">
          <div style="margin-bottom: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 16px;">
            <h2 style="color: #ef4444; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.025em; margin: 0 0 8px 0;">⚠️ Project Deadline Approaching</h2>
            <p style="color: #6b7280; font-size: 14px; margin: 0;">Project: <strong>${viewName}</strong></p>
          </div>
          
          <p style="color: #374151; font-size: 14px; line-height: 1.5; margin-bottom: 24px; white-space: pre-line;">
            ${messageText.replace(/\n/g, '<br />')}
          </p>

          ${activeTasks.length > 0 ? `
            <h3 style="color: #111827; font-size: 14px; font-weight: bold; text-transform: uppercase; margin-bottom: 12px; padding-bottom: 4px; border-bottom: 2px solid #111827;">Outstanding Tasks (${activeTasks.length})</h3>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 24px;">
              <thead>
                <tr style="border-bottom: 1px solid #111827; text-align: left;">
                  <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Task</th>
                  <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Priority</th>
                  <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Status</th>
                  <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Due Date</th>
                  <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Assignee</th>
                </tr>
              </thead>
              <tbody>
                ${activeTasks.map(t => {
                  const statusColor = t.status === 'in_progress' ? '#f59e0b' : '#9ca3af';
                  const priorityColor = t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#f59e0b' : '#3b82f6';
                  return `
                    <tr style="border-bottom: 1px solid #f3f4f6;">
                      <td style="padding: 10px 8px; font-weight: bold; color: #111827;">${t.title}</td>
                      <td style="padding: 10px 8px;"><span style="color: ${priorityColor}; font-weight: bold; text-transform: uppercase; font-size: 10px;">${t.priority}</span></td>
                      <td style="padding: 10px 8px;"><span style="color: ${statusColor}; font-weight: bold; text-transform: uppercase; font-size: 10px;">${t.status.replace('_', ' ')}</span></td>
                      <td style="padding: 10px 8px; color: #6b7280;">${t.dueDate ? format(new Date(t.dueDate), 'MMM dd, yyyy') : '---'}</td>
                      <td style="padding: 10px 8px; color: #4b5563;">${t.Assignee?.username || 'Unassigned'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          ` : '<p style="color: #22c55e; font-size: 14px; font-weight: bold; margin-bottom: 24px;">✅ All project tasks are completed!</p>'}

          <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; text-align: center; color: #9ca3af; font-size: 11px;">
            Sent securely via TeamTask Google Workspace integration.
          </div>
        </div>
      `;
    }

    const rowsHtml = tasks.map(t => {
      const statusColor = t.status === 'completed' ? '#22c55e' : t.status === 'in_progress' ? '#f59e0b' : '#9ca3af';
      const priorityColor = t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#f59e0b' : '#3b82f6';
      
      return `
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 12px 8px; font-weight: bold; color: #111827;">${t.title}</td>
          <td style="padding: 12px 8px; color: #4b5563;">${t.Project?.name || '---'}</td>
          <td style="padding: 12px 8px;"><span style="color: ${priorityColor}; font-weight: bold; text-transform: uppercase; font-size: 10px;">${t.priority}</span></td>
          <td style="padding: 12px 8px;"><span style="color: ${statusColor}; font-weight: bold; text-transform: uppercase; font-size: 10px;">${t.status.replace('_', ' ')}</span></td>
          <td style="padding: 12px 8px; color: #6b7280;">${t.dueDate ? format(new Date(t.dueDate), 'MMM dd, yyyy') : '---'}</td>
          <td style="padding: 12px 8px; color: #4b5563;">${t.Assignee?.username || 'Unassigned'}</td>
        </tr>
      `;
    }).join('');

    return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; background-color: #ffffff;">
        <div style="margin-bottom: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 16px;">
          <h2 style="color: #111827; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.025em; margin: 0 0 8px 0;">TeamTask operational Report</h2>
          <p style="color: #6b7280; font-size: 14px; margin: 0;">Status summary for view: <strong>${viewName}</strong></p>
        </div>
        
        <p style="color: #374151; font-size: 14px; line-height: 1.5; margin-bottom: 24px; white-space: pre-line;">
          ${messageText.replace(/\n/g, '<br />')}
        </p>

        <h3 style="color: #111827; font-size: 16px; font-weight: bold; text-transform: uppercase; margin-bottom: 16px;">Exported Tasks (${tasks.length})</h3>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 24px;">
          <thead>
            <tr style="border-bottom: 2px solid #111827; text-align: left;">
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Task</th>
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Project</th>
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Priority</th>
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Status</th>
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Due Date</th>
              <th style="padding: 8px; font-weight: 800; text-transform: uppercase; color: #6b7280; font-size: 10px;">Assignee</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; text-align: center; color: #9ca3af; font-size: 11px;">
          Sent securely via TeamTask Google Workspace integration.
        </div>
      </div>
    `;
  };

  const handleSendEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !recipient) return;

    setSending(true);
    setSendSuccess(null);
    setErrorMessage(null);

    try {
      const csvContent = attachCsv ? generateCsvContent() : undefined;
      const csvFilename = attachCsv ? `tasks_report_${format(new Date(), 'yyyy-MM-dd')}.csv` : undefined;
      
      const htmlText = generateHtmlContent();
      
      // Build MIME RFC822 message
      const boundary = 'tasks_export_boundary_unique';
      let mailParts = [
        `To: ${recipient}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: 7bit',
        '',
        htmlText,
        ''
      ];

      if (csvContent && csvFilename) {
        // Base64 encode the CSV data safely
        const base64Csv = btoa(unescape(encodeURIComponent(csvContent)));
        mailParts.push(
          `--${boundary}`,
          `Content-Type: text/csv; name="${csvFilename}"`,
          'Content-Transfer-Encoding: base64',
          `Content-Disposition: attachment; filename="${csvFilename}"`,
          '',
          base64Csv,
          ''
        );
      }

      mailParts.push(`--${boundary}--`);

      const rawContent = btoa(unescape(encodeURIComponent(mailParts.join('\r\n'))))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      // Send via Gmail REST API
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ raw: rawContent })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error?.message || 'Failed to send email through Gmail API');
      }

      setSendSuccess(true);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setSendSuccess(false);
      setErrorMessage(err.message || 'An error occurred while sending email');
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        {/* Backdrop close */}
        <div className="absolute inset-0" onClick={onClose} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10"
        >
          {/* Header */}
          <div className="p-10 pb-4 border-b border-neutral-50 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
                <Mail size={24} />
              </div>
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tight">
                  {type === 'assignee' ? 'Task Alert' : type === 'deadline' ? 'Deadline Alert' : 'Gmail Sharing'}
                </h2>
                <p className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mt-0.5">
                  {type === 'assignee' ? 'Notify assigned team member' : type === 'deadline' ? 'Notify team of milestone' : 'Distribute reports instantly'}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-3 hover:bg-neutral-100 rounded-2xl transition-colors text-neutral-400 hover:text-neutral-900"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-10 pt-6 overflow-y-auto flex-1">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 size={40} className="animate-spin text-neutral-900" />
                <p className="text-xs font-black uppercase tracking-widest text-neutral-400">Verifying Identity...</p>
              </div>
            ) : !token ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-8">
                <div className="w-20 h-20 bg-neutral-50 border border-neutral-200 rounded-[2rem] flex items-center justify-center text-neutral-400">
                  <Mail size={36} />
                </div>
                <div className="max-w-md">
                  <h3 className="text-xl font-black uppercase tracking-tight mb-2">Connect your Google Account</h3>
                  <p className="text-neutral-500 text-sm font-medium">
                    {type === 'assignee' 
                      ? 'Authorize TeamTask to securely compose and send a beautifully structured task assignment email to your team member via your Gmail account.'
                      : type === 'deadline'
                        ? 'Authorize TeamTask to securely compose and send a project deadline alert email to all team members via your Gmail account.'
                        : 'Authorize TeamTask to compose and securely send a beautifully structured operational summary and CSV spreadsheet report via your Gmail account.'}
                  </p>
                </div>
                
                {errorMessage && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold w-full max-w-md flex items-center gap-3">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Styled GSI button */}
                <button 
                  onClick={handleSignIn}
                  className="gsi-material-button flex items-center justify-center bg-white hover:bg-neutral-50 border border-neutral-200 rounded-2xl px-6 py-4 shadow-sm font-bold text-sm tracking-tight transition-all cursor-pointer select-none max-w-xs w-full gap-3 active:scale-95"
                >
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                  <span>Sign in with Google</span>
                </button>
              </div>
            ) : sendSuccess === true ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-20 h-20 bg-green-50 text-green-500 rounded-[2rem] flex items-center justify-center shadow-inner">
                  <CheckCircle size={44} />
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                    {type === 'assignee' ? 'Task Alert Sent' : type === 'deadline' ? 'Deadline Alert Sent' : 'Report Transmitted'}
                  </h3>
                  <p className="text-neutral-500 text-sm font-medium max-w-md">
                    {type === 'assignee' 
                      ? `The task assignment notification email has been sent successfully to `
                      : type === 'deadline'
                        ? `The project deadline alert email has been sent successfully to `
                        : `The operational task list report has been sent successfully to `}
                    <strong className="text-neutral-800">{recipient}</strong> via your Google Account.
                  </p>
                </div>
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition-colors"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => setSendSuccess(null)}
                    className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendEmail} className="space-y-6">
                {/* Active user status banner */}
                <div className="flex justify-between items-center p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
                  <div className="flex items-center gap-2">
                    <UserCheck size={16} className="text-green-500" />
                    <span className="text-xs text-neutral-500 font-bold">
                      Authenticated: <strong className="text-neutral-800">{googleUser?.email}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-600 hover:underline"
                  >
                    <LogOut size={12} />
                    Disconnect
                  </button>
                </div>

                {sendSuccess === false && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold flex items-center gap-3">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span>{errorMessage || 'Failed to dispatch email. Please check your credentials.'}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">
                      Recipient Email (To)
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. supervisor@company.com"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">
                      Email Subject
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter email subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">
                      Introductory Message (Email Body)
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Add custom notes..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black outline-none transition-all resize-none"
                    />
                  </div>

                  {/* Attachment toggle option */}
                  <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-150 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-green-50 text-green-600 rounded-xl">
                        <FileSpreadsheet size={18} />
                      </div>
                      <div>
                        <span className="block text-xs font-black uppercase tracking-wide">Attach CSV Report</span>
                        <span className="text-[10px] text-neutral-400 font-bold">Includes full breakdown of all ${tasks.length} tasks</span>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={attachCsv} 
                        onChange={(e) => setAttachCsv(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                    </label>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-4 bg-neutral-100 hover:bg-neutral-200 rounded-2xl text-xs font-black uppercase tracking-widest transition-colors text-neutral-800"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={sending}
                    className="flex-1 py-4 bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 disabled:bg-neutral-300"
                  >
                    {sending ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        <span>{type === 'assignee' ? 'Send Notification' : type === 'deadline' ? 'Send Alert' : 'Send Report'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
