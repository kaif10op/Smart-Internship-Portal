'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Zap, Mail, Lock, User, Building2, ArrowRight, GraduationCap } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';

const baseSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Min 6 characters required'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const studentSchema = baseSchema.and(z.object({
  firstName: z.string().min(2, 'Required'),
  lastName: z.string().min(2, 'Required'),
}));

const companySchema = baseSchema.and(z.object({
  companyName: z.string().min(2, 'Required'),
  industry: z.string().min(2, 'Required'),
  location: z.string().min(2, 'Required'),
}));

export default function RegisterPage() {
  const { register: registerAuth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') === 'company' ? 'company' : 'student';

  const [role, setRole] = useState<'student' | 'company'>(defaultRole);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(role === 'student' ? studentSchema : companySchema),
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await registerAuth({ ...data, role });
      toast.success('Account created successfully!');
      const routes: Record<string, string> = { student: '/student/dashboard', company: '/company/dashboard' };
      router.push(routes[role] || '/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (newRole: 'student' | 'company') => {
    setRole(newRole);
    reset(); // clear errors on role change
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 animated-gradient opacity-10" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary-500/15 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-accent-500/10 rounded-full blur-[100px]" />

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-display gradient-text">InternHub</span>
          </Link>
          <h1 className="text-2xl font-bold font-display text-white mb-1">Create Account</h1>
          <p className="text-surface-200 text-sm">Join InternHub and start your journey</p>
        </div>

        <div className="glass rounded-2xl p-8">
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => handleRoleChange('student')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                role === 'student' ? 'border-primary-500 bg-primary-500/10 text-primary-400' : 'border-surface-700/50 text-surface-200 hover:border-surface-700'
              }`}
            >
              <GraduationCap className="w-4 h-4" /> Student
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('company')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                role === 'company' ? 'border-accent-500 bg-accent-500/10 text-accent-400' : 'border-surface-700/50 text-surface-200 hover:border-surface-700'
              }`}
            >
              <Building2 className="w-4 h-4" /> Company
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {role === 'student' ? (
              <div className="grid grid-cols-2 gap-3">
                <Input label="First Name" placeholder="Alice" icon={<User className="w-4 h-4" />} error={errors.firstName?.message as string} {...register('firstName')} />
                <Input label="Last Name" placeholder="Johnson" error={errors.lastName?.message as string} {...register('lastName')} />
              </div>
            ) : (
              <>
                <Input label="Company Name" placeholder="TechCorp" icon={<Building2 className="w-4 h-4" />} error={errors.companyName?.message as string} {...register('companyName')} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Industry" placeholder="Technology" error={errors.industry?.message as string} {...register('industry')} />
                  <Input label="Location" placeholder="San Francisco" error={errors.location?.message as string} {...register('location')} />
                </div>
              </>
            )}

            <Input label="Email" type="email" placeholder="you@example.com" icon={<Mail className="w-4 h-4" />} error={errors.email?.message as string} {...register('email')} />
            <Input label="Password" type="password" placeholder="Min. 6 characters" icon={<Lock className="w-4 h-4" />} error={errors.password?.message as string} {...register('password')} />
            <Input label="Confirm Password" type="password" placeholder="••••••••" icon={<Lock className="w-4 h-4" />} error={errors.confirmPassword?.message as string} {...register('confirmPassword')} />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Create Account <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-surface-200">
            Already have an account?{' '}
            <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
