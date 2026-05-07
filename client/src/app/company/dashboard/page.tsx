'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/ui/Card';
import Card from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Internship } from '@/types';
import { Briefcase, Users, CheckCircle, Clock, ArrowRight, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/internships/company').then(({ data }) => {
      setInternships(data.internships || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const totalApps = internships.reduce((sum, i) => sum + i.applicationsCount, 0);

  const stats = [
    { title: 'Total Internships', value: internships.length, icon: <Briefcase className="w-6 h-6" />, color: 'primary' as const },
    { title: 'Total Applicants', value: totalApps, icon: <Users className="w-6 h-6" />, color: 'accent' as const },
    { title: 'Approved', value: internships.filter((i) => i.status === 'approved').length, icon: <CheckCircle className="w-6 h-6" />, color: 'success' as const },
    { title: 'Pending Approval', value: internships.filter((i) => i.status === 'pending').length, icon: <Clock className="w-6 h-6" />, color: 'warning' as const },
  ];

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-white mb-2">
            Welcome, <span className="gradient-text">{user?.companyProfile?.companyName || 'Company'}</span>! 🏢
          </h1>
          <p className="text-surface-200">Manage your internship postings and applicants.</p>
        </div>
        <Link href="/company/post-internship">
          <Button><PlusCircle className="w-4 h-4" /> Post Internship</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((s) => <StatsCard key={s.title} {...s} />)}
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-semibold font-display text-white">Your Internships</h2>
        </div>
        <div className="p-6 space-y-4">
          {loading ? <p className="text-surface-200">Loading...</p> : internships.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase className="w-12 h-12 text-surface-700 mx-auto mb-3" />
              <p className="text-surface-200">No internships posted yet</p>
              <Link href="/company/post-internship" className="text-primary-400 text-sm mt-2 inline-block">Post your first internship</Link>
            </div>
          ) : internships.map((intern) => (
            <div key={intern._id} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-white">{intern.title}</h3>
                <p className="text-xs text-surface-200 mt-1">{intern.applicationsCount} applicants · {intern.openings} openings · {intern.location}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={intern.status} />
                <Link href={`/company/applicants?internship=${intern._id}`} className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
                  View <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </DashboardLayout>
  );
}
