'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Zap, Mail, Lock, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      toast.success('Successfully logged in!');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const routes: Record<string, string> = {
        student: '/student/dashboard',
        company: '/company/dashboard',
        admin: '/admin/dashboard',
      };
      router.push(routes[user.role] || '/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      await login(email, password);
      toast.success(`Logged in as demo ${email.split('@')[0]}`);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const routes: Record<string, string> = { student: '/student/dashboard', company: '/company/dashboard', admin: '/admin/dashboard' };
      router.push(routes[user.role] || '/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 animated-gradient opacity-10" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/15 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-500/10 rounded-full blur-[100px]" />

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-display gradient-text">InternHub</span>
          </Link>
          <h1 className="text-2xl font-bold font-display text-white mb-1">Welcome Back</h1>
          <p className="text-surface-200 text-sm">Sign in to continue to your dashboard</p>
        </div>

        <div className="glass rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={<Lock className="w-4 h-4" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-surface-200">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium">Sign Up</Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5">
            <p className="text-xs text-surface-700 text-center mb-3">Quick Demo Login</p>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => demoLogin('alice@student.com', 'student123')} className="px-3 py-2 rounded-xl text-xs font-medium bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 transition-colors cursor-pointer">Student</button>
              <button type="button" onClick={() => demoLogin('hr@techcorp.com', 'company123')} className="px-3 py-2 rounded-xl text-xs font-medium bg-accent-500/10 text-accent-400 hover:bg-accent-500/20 transition-colors cursor-pointer">Company</button>
              <button type="button" onClick={() => demoLogin('admin@portal.com', 'admin123')} className="px-3 py-2 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors cursor-pointer">Admin</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
