import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, User, KeyRound, AlertCircle, ArrowRight, ShieldCheck, KanbanSquare } from 'lucide-react';
import { api } from '../lib/api';
import { AuthResponse } from '../types';

interface AuthScreenProps {
  onSuccess: (data: AuthResponse) => void;
}

export default function AuthScreen({ onSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await api.auth.login({ username, password });
        onSuccess(res);
      } else {
        const res = await api.auth.signup({ username, password, name });
        onSuccess(res);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setUsername('');
    setPassword('');
    setName('');
  };

  return (
    <div id="auth_container" className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] text-slate-800 font-sans">
      {/* Left Column: Ambient Display Card */}
      <div id="auth_brand_column" className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-800 p-12 flex-col justify-between text-white">
        {/* Abstract background decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center space-x-3">
          <div className="p-2 bg-white/10 rounded-xl border border-white/20 text-white">
            <KanbanSquare className="w-5 h-5" />
          </div>
          <span className="font-sans font-bold tracking-tight text-lg text-white">Vortex Task Manager</span>
        </div>

        <div className="relative z-10 my-auto max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight leading-tight text-white mb-6">
              Organize your workspace <br />
              <span className="text-indigo-200 font-extrabold bg-clip-text">in real-time.</span>
            </h1>
            <p className="text-indigo-100/80 text-sm leading-relaxed mb-8">
              Experience seamless task tracking with a beautifully unified Kanban board, instant cross-tab synchronization, responsive status filtering, and custom categories.
            </p>
          </motion.div>

          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="mt-1 p-1 bg-white/10 rounded-lg text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white">Secure Local Accounts</h4>
                <p className="text-xs text-indigo-100/60">Fast authentication leveraging secure hashing protocols.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="mt-1 p-1 bg-white/10 rounded-lg text-white">
                <KanbanSquare className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white">Live Inter-Tab Updates</h4>
                <p className="text-xs text-indigo-100/60">Instantly update task statuses using real-time WebSockets.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-indigo-200/50">
          &copy; 2026 Vortex Task Manager. All rights reserved.
        </div>
      </div>

      {/* Right Column: Interaction Form */}
      <div id="auth_form_column" className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-16 bg-white">
        <div className="w-full max-w-md">
          {/* Logo for smaller displays */}
          <div className="lg:hidden flex items-center space-x-3 mb-8">
            <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-600">
              <KanbanSquare className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-lg text-slate-900">Vortex Task Manager</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {isLogin ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {isLogin ? 'Enter your details below to log into your account.' : 'Join us to design and prioritize your daily workflow.'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start space-x-2 text-rose-600 text-xs">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="signup_name"
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Username</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="auth_username"
                    type="text"
                    required
                    placeholder="demo"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="auth_password"
                    type="password"
                    required
                    placeholder={isLogin ? '••••••••' : 'At least 6 characters'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              {isLogin && (
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">Quick Demo Account:</span>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('demo');
                        setPassword('demo123');
                      }}
                      className="text-[10px] px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 hover:border-indigo-200 text-indigo-700 rounded-lg transition-colors font-semibold"
                    >
                      Use Demo User
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('sarah');
                        setPassword('demo123');
                      }}
                      className="text-[10px] px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 hover:border-indigo-200 text-indigo-700 rounded-lg transition-colors font-semibold"
                    >
                      Use Sarah
                    </button>
                  </div>
                </div>
              )}

              <button
                id="auth_submit_btn"
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-100 transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : isLogin ? 'Log In' : 'Create Account'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </motion.form>
          </AnimatePresence>

          <div className="mt-8 text-center text-xs">
            <span className="text-slate-500">{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>{' '}
            <button
              id="auth_mode_toggle"
              type="button"
              onClick={toggleMode}
              className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors focus:outline-none cursor-pointer"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
