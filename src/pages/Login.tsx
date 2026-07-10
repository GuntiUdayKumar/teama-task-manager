import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion } from 'motion/react';
import { LogIn, ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.token, response.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white overflow-hidden">
      {/* Left Pane - Editorial Split */}
      <div className="hidden md:flex md:w-1/2 bg-black text-white p-20 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-12 h-12 bg-white rounded-xl rotate-45 mb-10 flex items-center justify-center">
            <div className="w-4 h-4 bg-black" />
          </div>
          <h1 className="text-8xl font-black uppercase leading-[0.85] tracking-tight mb-8">
            Manage<br />Your<br />Legacy
          </h1>
          <p className="text-xl text-neutral-400 font-medium max-w-md">
            The world's most disciplined task management system for high-performance teams.
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-4 text-neutral-500 font-mono text-sm tracking-widest uppercase">
          <span className="w-8 h-px bg-neutral-800" />
          EST. 2026 / SYSTEM_V1
        </div>

        {/* Decorative Background Element */}
        <div className="absolute top-1/2 -right-20 -translate-y-1/2 text-[30rem] font-black text-neutral-900 select-none pointer-events-none opacity-20 transform -rotate-12">
          TT
        </div>
      </div>

      {/* Right Pane - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-neutral-50">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8 bg-white p-10 rounded-3xl shadow-2xl shadow-neutral-200 border border-neutral-100"
        >
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-neutral-500 font-medium">Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex justify-end pr-1">
                <Link to="/forgot-password" className="text-[10px] font-black uppercase tracking-widest text-neutral-400 hover:text-black transition-colors">
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-red-500 text-sm font-semibold bg-red-50 p-4 rounded-xl border border-red-100"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-neutral-800 transition-all disabled:opacity-50 group shadow-xl shadow-neutral-200"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /> }
            </button>
          </form>

          <p className="text-center text-neutral-500 font-medium">
            Don't have an account?{' '}
            <Link to="/signup" className="text-black font-bold hover:underline decoration-2 underline-offset-4">
              Create one
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
