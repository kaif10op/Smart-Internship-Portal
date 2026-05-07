'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/ui/Card';
import Card from '@/components/ui/Card';
import api from '@/lib/api';
import { ReportsData } from '@/types';
import { Users, Building2, Briefcase, FileText, TrendingUp } from 'lucide-react';

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/reports').then(({ data }) => {
      setData(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><p className="text-surface-200">Loading reports...</p></DashboardLayout>;
  if (!data) return <DashboardLayout><p className="text-surface-200">Failed to load reports.</p></DashboardLayout>;

  const stats = [
    { title: 'Students', value: data.overview.totalStudents, icon: <Users className="w-6 h-6" />, color: 'primary' as const },
    { title: 'Companies', value: data.overview.totalCompanies, icon: <Building2 className="w-6 h-6" />, color: 'accent' as const },
    { title: 'Internships', value: data.overview.totalInternships, icon: <Briefcase className="w-6 h-6" />, color: 'success' as const },
    { title: 'Applications', value: data.overview.totalApplications, icon: <FileText className="w-6 h-6" />, color: 'warning' as const },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">Reports & Analytics</h1>
        <p className="text-surface-200">Comprehensive platform analytics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((s) => <StatsCard key={s.title} {...s} />)}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card>
          <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-400" /> Monthly Applications
          </h2>
          <div className="space-y-3">
            {data.monthlyApplications.map((item) => {
              const maxCount = Math.max(...data.monthlyApplications.map((m) => m.count), 1);
              const pct = Math.round((item.count / maxCount) * 100);
              return (
                <div key={item._id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-surface-200">{item._id}</span>
                    <span className="text-white font-medium">{item.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold font-display text-white mb-4">Application Status Distribution</h2>
          <div className="space-y-4">
            {data.applicationsByStatus.map((item) => {
              const total = data.overview.totalApplications || 1;
              const pct = Math.round((item.count / total) * 100);
              const colors: Record<string, string> = {
                pending: 'from-amber-500 to-orange-500', reviewed: 'from-blue-500 to-indigo-500',
                shortlisted: 'from-primary-500 to-violet-500', accepted: 'from-emerald-500 to-teal-500',
                rejected: 'from-red-500 to-rose-500',
              };
              return (
                <div key={item._id} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors[item._id] || 'from-surface-700 to-surface-700'}`} />
                  <span className="text-sm text-surface-200 capitalize flex-1">{item._id}</span>
                  <span className="text-sm font-medium text-white">{item.count}</span>
                  <span className="text-xs text-surface-700 w-12 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold font-display text-white mb-4">🔥 Most In-Demand Skills</h2>
          <div className="space-y-3">
            {data.topSkills.map((skill, i) => {
              const maxCount = data.topSkills[0]?.count || 1;
              const pct = Math.round((skill.count / maxCount) * 100);
              return (
                <div key={skill._id} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 text-xs flex items-center justify-center font-bold text-primary-300">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-0.5">
                      <span className="text-white">{skill._id}</span>
                      <span className="text-surface-200">{skill.count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-800 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold font-display text-white mb-4">Platform Summary</h2>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/15">
              <p className="text-2xl font-bold text-white">{data.overview.totalStudents + data.overview.totalCompanies}</p>
              <p className="text-sm text-surface-200">Total registered users</p>
            </div>
            <div className="p-4 rounded-xl bg-accent-500/10 border border-accent-500/15">
              <p className="text-2xl font-bold text-white">
                {data.overview.totalApplications > 0 ? Math.round(data.overview.totalApplications / Math.max(data.overview.totalInternships, 1)) : 0}
              </p>
              <p className="text-sm text-surface-200">Avg. applications per internship</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/15">
              <p className="text-2xl font-bold text-white">{data.overview.pendingInternships}</p>
              <p className="text-sm text-surface-200">Pending approval</p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
