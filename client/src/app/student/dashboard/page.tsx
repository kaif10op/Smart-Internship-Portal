'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/ui/Card';
import Card from '@/components/ui/Card';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Application, Internship } from '@/types';
import { Briefcase, FileText, Star, TrendingUp, ArrowRight, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [recommendations, setRecommendations] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, recsRes] = await Promise.all([
          api.get('/applications'),
          api.get('/internships/recommendations'),
        ]);
        setApplications(appsRes.data.applications || []);
        setRecommendations(recsRes.data.recommendations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statsData = [
    { title: 'Total Applications', value: applications.length, icon: <FileText className="w-6 h-6" />, color: 'primary' as const },
    { title: 'Shortlisted', value: applications.filter((a) => a.status === 'shortlisted').length, icon: <Star className="w-6 h-6" />, color: 'accent' as const },
    { title: 'Accepted', value: applications.filter((a) => a.status === 'accepted').length, icon: <TrendingUp className="w-6 h-6" />, color: 'success' as const },
    { title: 'Pending', value: applications.filter((a) => a.status === 'pending').length, icon: <Clock className="w-6 h-6" />, color: 'warning' as const },
  ];

  return (
    <DashboardLayout>
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">
          Welcome back, <span className="gradient-text">{user?.studentProfile?.firstName || 'Student'}</span>! 👋
        </h1>
        <p className="text-surface-200">Here&apos;s what&apos;s happening with your applications.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Applications */}
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-lg font-semibold font-display text-white">Recent Applications</h2>
            <Link href="/student/applications" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-6 space-y-4">
            {loading ? (
              <p className="text-surface-200 text-sm">Loading...</p>
            ) : applications.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="w-12 h-12 text-surface-700 mx-auto mb-3" />
                <p className="text-surface-200 text-sm">No applications yet</p>
                <Link href="/student/internships" className="text-sm text-primary-400 hover:text-primary-300 mt-2 inline-block">Browse Internships</Link>
              </div>
            ) : (
              applications.slice(0, 5).map((app) => {
                const internship = app.internship as Internship;
                return (
                  <div key={app._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="text-sm font-medium text-white truncate">{internship?.title || 'Internship'}</p>
                      <p className="text-xs text-surface-200 mt-0.5">{new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* AI Recommendations */}
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-lg font-semibold font-display text-white">🤖 AI Recommendations</h2>
            <Link href="/student/internships" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              See All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-6 space-y-4">
            {loading ? (
              <p className="text-surface-200 text-sm">Loading...</p>
            ) : recommendations.length === 0 ? (
              <p className="text-surface-200 text-sm text-center py-4">Update your skills to get recommendations!</p>
            ) : (
              recommendations.slice(0, 5).map((rec) => (
                <Link key={rec._id} href={`/student/internships/${rec._id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-white truncate">{rec.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="w-3 h-3 text-surface-700" />
                      <p className="text-xs text-surface-200">{rec.location}</p>
                    </div>
                  </div>
                  <Badge variant="primary" size="md">{rec.matchScore}% Match</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
