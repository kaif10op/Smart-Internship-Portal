'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import api from '@/lib/api';
import { Application, Internship } from '@/types';
import { FileText, Calendar, TrendingUp, Clock, Video } from 'lucide-react';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications').then(({ data }) => {
      setApplications(data.applications || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">My Applications</h1>
        <p className="text-surface-200">Track the status of all your internship applications.</p>
      </div>

      {loading ? (
        <p className="text-surface-200">Loading...</p>
      ) : applications.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-surface-700 mx-auto mb-4" />
          <p className="text-surface-200 text-lg">No applications yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const internship = app.internship as Internship;
            const company = internship?.company as any;
            return (
              <Card key={app._id} className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary-300">{(company?.companyProfile?.companyName || 'C').charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{internship?.title}</h3>
                    <p className="text-sm text-primary-400">{company?.companyProfile?.companyName}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-surface-200">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(app.appliedAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Match: {app.matchScore}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-surface-700">Resume Score</p>
                      <p className="text-sm font-semibold text-white">{app.resumeScore}/100</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                </div>
                
                {app.status === 'interview_scheduled' && app.interviewDate && (
                  <div className="mt-4 pt-4 border-t border-white/5 bg-primary-500/5 rounded-xl p-4 border border-primary-500/10">
                    <h4 className="text-sm font-semibold text-primary-400 mb-2">Interview Scheduled</h4>
                    <div className="flex flex-col sm:flex-row gap-4 text-sm text-surface-200">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-surface-400" />
                        {new Date(app.interviewDate).toLocaleString()}
                      </div>
                      {app.interviewLink && (
                        <div className="flex items-center gap-2">
                          <Video className="w-4 h-4 text-emerald-400" />
                          <a href={app.interviewLink} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">
                            Join Meeting
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
