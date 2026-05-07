'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/ui/Card';
import Card from '@/components/ui/Card';
import api from '@/lib/api';
import { ReportsData } from '@/types';
import { Users, Building2, Briefcase, FileText, Clock, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/reports').then(({ data }) => {
      setData(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const stats = data ? [
    { title: 'Total Students', value: data.overview.totalStudents, icon: <Users className="w-6 h-6" />, color: 'primary' as const },
    { title: 'Total Companies', value: data.overview.totalCompanies, icon: <Building2 className="w-6 h-6" />, color: 'accent' as const },
    { title: 'Total Internships', value: data.overview.totalInternships, icon: <Briefcase className="w-6 h-6" />, color: 'success' as const },
    { title: 'Total Applications', value: data.overview.totalApplications, icon: <FileText className="w-6 h-6" />, color: 'warning' as const },
    { title: 'Pending Approvals', value: data.overview.pendingInternships, icon: <Clock className="w-6 h-6" />, color: 'danger' as const },
  ] : [];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">
          Admin <span className="gradient-text">Dashboard</span> 🎓
        </h1>
        <p className="text-surface-200">Platform overview and management.</p>
      </div>

      {loading ? <p className="text-surface-200">Loading analytics...</p> : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {stats.map((s) => <StatsCard key={s.title} {...s} />)}
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <Card>
              <h2 className="text-lg font-semibold font-display text-white mb-4">Applications by Status</h2>
              <div className="space-y-3">
                {data?.applicationsByStatus.map((item) => {
                  const total = data.overview.totalApplications || 1;
                  const pct = Math.round((item.count / total) * 100);
                  const colors: Record<string, string> = {
                    pending: 'bg-amber-500', reviewed: 'bg-blue-500', shortlisted: 'bg-primary-500',
                    accepted: 'bg-emerald-500', rejected: 'bg-red-500',
                  };
                  return (
                    <div key={item._id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-surface-200 capitalize">{item._id}</span>
                        <span className="text-white font-medium">{item.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-800 overflow-hidden">
                        <div className={`h-full rounded-full ${colors[item._id] || 'bg-surface-700'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold font-display text-white mb-4">Top Skills in Demand</h2>
              <div className="space-y-3">
                {data?.topSkills.map((skill, i) => (
                  <div key={skill._id} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-primary-500/15 text-primary-400 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                    <span className="flex-1 text-sm text-surface-200">{skill._id}</span>
                    <span className="text-sm font-medium text-white">{skill.count} postings</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <h2 className="text-lg font-semibold font-display text-white mb-4">Recent Applications</h2>
              <div className="space-y-3">
                {data?.recentApplications.map((app: any) => (
                  <div key={app._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {app.student?.studentProfile?.firstName} {app.student?.studentProfile?.lastName}
                      </p>
                      <p className="text-xs text-surface-200">Applied for {app.internship?.title}</p>
                    </div>
                    <span className="text-xs text-surface-700">{new Date(app.appliedAt || app.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
