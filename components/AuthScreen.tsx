import React, { useState } from 'react';
import { Mail, Lock, LogIn, UserPlus, ArrowRight, BrainCircuit } from 'lucide-react';

interface AuthScreenProps {
  mode: 'LOGIN' | 'SIGNUP';
  onSwitchMode: () => void;
  onAuthSuccess: (email: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ mode, onSwitchMode, onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);

    // Simulate network delay for realism
    setTimeout(() => {
      const storedUsers = JSON.parse(localStorage.getItem('prac_master_users') || '{}');

      if (mode === 'LOGIN') {
        if (storedUsers[email] && storedUsers[email] === password) {
          localStorage.setItem('prac_master_current_user', email);
          onAuthSuccess(email);
        } else {
          setError('Incorrect email or password. Please try again.');
          setIsLoading(false);
        }
      } else {
        // SIGNUP
        if (storedUsers[email]) {
          setError('An account with this email already exists.');
          setIsLoading(false);
        } else {
          storedUsers[email] = password;
          localStorage.setItem('prac_master_users', JSON.stringify(storedUsers));
          localStorage.setItem('prac_master_current_user', email);
          onAuthSuccess(email);
        }
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
        
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 rounded-2xl mb-4 shadow-xl">
            <BrainCircuit className="w-8 h-8 text-teal-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">PRAC Master</h1>
          <p className="text-slate-500">
            {mode === 'LOGIN' ? 'Welcome back, explorer.' : 'Start your practical journey today.'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            {mode === 'LOGIN' ? 'Log In' : 'Create Account'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600 font-medium animate-pulse">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {mode === 'LOGIN' ? 'Log In' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-slate-600 text-sm">
              {mode === 'LOGIN' ? "Don't have an account?" : "Already have an account?"}
            </p>
            <button
              onClick={() => {
                setError('');
                onSwitchMode();
              }}
              className="mt-2 text-teal-600 font-semibold hover:text-teal-700 transition"
            >
              {mode === 'LOGIN' ? 'Create account' : 'Log in here'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
