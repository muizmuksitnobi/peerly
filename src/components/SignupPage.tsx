'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { usePeerlyStore } from '@/lib/store';
import { toast } from 'sonner';
import Image from 'next/image';

export default function SignupPage() {
  const { signUp } = useAuth();
  const { navigateTo } = usePeerlyStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const result = await signUp(email, password, name);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      toast.success('Account created! Welcome to Peerly');
      navigateTo('home');
    }
  };

  return (
    <div className="min-h-screen bg-peerly-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Image
            src="/peerly-logo.png"
            alt="Peerly"
            width={80}
            height={80}
            className="mx-auto mb-4"
            priority
          />
          <h1 className="text-2xl font-bold text-peerly-text">Join Peerly</h1>
          <p className="text-sm text-peerly-text-secondary mt-1">Create an account to get started</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-peerly-text mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="w-full pl-10 pr-4 py-2.5 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-peerly-text mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full pl-10 pr-4 py-2.5 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-peerly-text mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-10 pr-10 py-2.5 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-peerly-text-secondary hover:text-peerly-text"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-peerly-primary hover:bg-peerly-primary-hover text-white font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Switch to login */}
        <p className="text-center text-sm text-peerly-text-secondary mt-4">
          Already have an account?{' '}
          <button
            onClick={() => navigateTo('login')}
            className="text-peerly-primary hover:text-peerly-primary-hover font-medium transition-colors"
          >
            Sign in
          </button>
        </p>
      </motion.div>
    </div>
  );
}
