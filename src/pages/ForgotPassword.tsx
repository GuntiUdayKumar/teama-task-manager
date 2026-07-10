import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.ts';
import { motion } from 'motion/react';
import { Mail, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '', link: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '', link: '' });

    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage({ 
        type: 'success', 
        text: 'A reset link has been generated. Since this is a demo, please use the link provided below:',
        link: response.data.resetUrl
      });
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to process request',
        link: ''
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="bg-white p-10 rounded-[2.5rem] border border-neutral-200 shadow-2xl">
          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-tight mb-2">Password Recovery</h1>
            <p className="text-neutral-500 font-medium tracking-wide italic">Enter your account email to receive a recovery link.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-[10px] text-blue-600 font-bold uppercase tracking-widest leading-relaxed">
              Note: Email delivery is simulated in this environment. The reset link is provided below for your convenience.
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 mb-2 pl-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-400">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  required
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-bold placeholder:text-neutral-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {message.text && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-2xl flex flex-col gap-2 text-sm font-bold ${
                  message.type === 'success' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  {message.text}
                </div>
                {message.link && (
                  <a 
                    href={message.link} 
                    className="mt-2 p-3 bg-white rounded-xl border border-green-200 text-xs font-mono break-all hover:bg-green-100 transition-colors flex items-center justify-between"
                  >
                    <span>{message.link}</span>
                    <span className="text-[9px] bg-green-500 text-white px-2 py-1 rounded-full uppercase">Reset Link</span>
                  </a>
                )}
              </motion.div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-neutral-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-neutral-200"
            >
              <Send size={18} />
              {loading ? 'Processing...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-neutral-100 flex justify-center">
            <Link to="/login" className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-neutral-400 hover:text-black transition-colors">
              <ArrowLeft size={14} />
              Abort and Return
            </Link>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Operational Integrity Verified</p>
        </div>
      </motion.div>
    </div>
  );
}
