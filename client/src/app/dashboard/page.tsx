'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function DashboardRedirect() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }

    const routes: Record<string, string> = {
      student: '/student/dashboard',
      company: '/company/dashboard',
      admin: '/admin/dashboard',
    };

    router.replace(routes[user.role] || '/login');
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-950">
      <div className="text-center">
        <div className="relative mb-4">
          <div className="w-12 h-12 border-4 border-surface-700 rounded-full mx-auto"></div>
          <div className="w-12 h-12 border-4 border-primary-500 rounded-full absolute top-0 left-1/2 -translate-x-1/2 border-t-transparent animate-spin"></div>
        </div>
        <p className="text-surface-200">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}
