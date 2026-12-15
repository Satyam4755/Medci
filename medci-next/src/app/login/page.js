"use client";
import React, { useState, useContext } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/context/AuthContext';
import { useGlobalLoading } from '@/context/GlobalLoadingContext';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { theme } from '@/utils/theme';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const { startLoading, stopLoading } = useGlobalLoading();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    startLoading('Signing you in...');

    try {
      const data = await login(email, password);
      toast.success('Logged in successfully');
      if (data.role === 'Doctor') router.push('/doctor');
      else if (data.role === 'Patient') router.push('/patient');
      else router.push('/');
    } catch (error) {
      toast.error(error);
    } finally {
      setIsSubmitting(false);
      stopLoading();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 relative">
      {/* Medci Logo Header */}
      <div className="absolute top-6 left-6 md:top-10 md:left-12">
        <Link href="/">
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }}
            className="text-3xl font-bold text-foreground tracking-tight cursor-pointer"
          >
            Medci
          </motion.div>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card p-8 rounded-2xl border border-border shadow-xl z-10"
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-foreground">Welcome Back</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-muted-foreground mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-muted-foreground mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Enter your password"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full ${theme.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-3 rounded-lg transition flex items-center justify-center`}
          >
            {isSubmitting ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
              />
            ) : (
              'Log In'
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-muted-foreground">
          Don't have an account? <Link href="/signup" className="text-foreground font-medium hover:underline">Sign up</Link>
        </p>
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition flex items-center justify-center gap-2">
            <span>←</span> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
