import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion } from 'motion/react';
import { UserPlus, ArrowRight } from 'lucide-react';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('member');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/signup', { username, email, password, role });
      login(response.data.token, response.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white overflow-hidden">
       {/* Left Pane - Editorial Split */}
       <div className="hidden md:flex md:w-1/2 bg-neutral-100 text-black p-20 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-12 h-12 bg-black rounded-xl rotate-45 mb-10 flex items-center justify-center">
            <div className="w-4 h-4 bg-white" />
          </div>
          <h1 className="text-8xl font-black uppercase leading-[0.85] tracking-tight mb-8">
            Build<br />Better<br />Together
          </h1>
          <p className="text-xl text-neutral-500 font-medium max-w-md">
            Join the collective of high-achievers and scale your operational excellence.
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-4 text-neutral-400 font-mono text-sm tracking-widest uppercase">
          <span className="w-8 h-px bg-neutral-300" />
          EST. 2026 / SYSTEM_V1
        </div>

        <div className="absolute top-1/2 -right-20 -translate-y-1/2 text-[30rem] font-black text-white select-none pointer-events-none transform rotate-12">
          JOIN
        </div>
      </div>

      {/* Right Pane - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md space-y-8 p-10 bg-white"
        >
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Create Account</h2>
            <p className="text-neutral-500 font-medium">Start your journey with TeamTask today.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Username</label>
                <input
                  type="text"
                  required
                  placeholder="jdoe"
                  className="w-full px-5 py-3 border-b-2 border-neutral-200 focus:outline-none focus:border-black transition-all font-medium bg-transparent"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  className="w-full px-5 py-3 border-b-2 border-neutral-200 focus:outline-none focus:border-black transition-all font-medium bg-transparent"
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
                  className="w-full px-5 py-3 border-b-2 border-neutral-200 focus:outline-none focus:border-black transition-all font-medium bg-transparent"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Role</label>
                <div className="flex gap-4">
                  {(['member', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-3 rounded-xl text-sm font-bold uppercase tracking-widest border-2 transition-all ${
                        role === r ? 'bg-black text-white border-black' : 'bg-transparent text-neutral-400 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm font-semibold text-center">
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-neutral-800 transition-all disabled:opacity-50 group"
            >
              {loading ? 'Creating Account...' : 'Continue'}
              {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /> }
            </button>
          </form>

          <p className="text-center text-neutral-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-black font-bold hover:underline decoration-2 underline-offset-4">
              Login
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
