'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input, { Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import api from '@/lib/api';
import { Application, Internship } from '@/types';
import { Users, TrendingUp, FileText, CheckCircle, XCircle, Star, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ApplicantsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [selectedInternship, setSelectedInternship] = useState('');
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewLink, setInterviewLink] = useState('');
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    api.get('/internships/company').then(({ data }) => {
      setInternships(data.internships || []);
      if (data.internships?.length > 0) setSelectedInternship(data.internships[0]._id);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedInternship) return;
    setLoading(true);
    api.get(`/applications/internship/${selectedInternship}`).then(({ data }) => {
      setApplicants(data.applications || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [selectedInternship]);

  const updateStatus = async (appId: string, status: string, additionalData = {}) => {
    try {
      await api.put(`/applications/${appId}/status`, { status, ...additionalData });
      setApplicants((prev) => prev.map((a) => a._id === appId ? { ...a, status: status as any, ...additionalData } : a));
      toast.success('Status updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
      console.error(err);
    }
  };

  const handleSchedule = async () => {
    if (!interviewDate) {
      toast.error('Please select a date and time');
      return;
    }
    setScheduling(true);
    await updateStatus(selectedAppId, 'interview_scheduled', { interviewDate, interviewLink });
    setScheduling(false);
    setScheduleModalOpen(false);
    setInterviewDate('');
    setInterviewLink('');
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">Applicants</h1>
        <p className="text-surface-200">Review and manage applicants for your internships.</p>
      </div>

      <Card className="mb-6">
        <Select
          label="Select Internship"
          value={selectedInternship}
          onChange={(e) => setSelectedInternship(e.target.value)}
          options={[
            { value: '', label: 'Choose an internship...' },
            ...internships.map((i) => ({ value: i._id, label: `${i.title} (${i.applicationsCount} applicants)` })),
          ]}
        />
      </Card>

      {loading ? <p className="text-surface-200">Loading...</p> : applicants.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-16 h-16 text-surface-700 mx-auto mb-4" />
          <p className="text-surface-200">No applicants yet for this internship</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => {
            const student = app.student as any;
            const profile = student?.studentProfile;
            return (
              <Card key={app._id}>
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary-300">{(profile?.firstName || 'S').charAt(0)}{(profile?.lastName || '').charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{profile?.firstName} {profile?.lastName}</h3>
                    <p className="text-sm text-surface-200">{student?.email} · {profile?.university}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(profile?.skills || []).slice(0, 5).map((s: string) => <Badge key={s} size="sm">{s}</Badge>)}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-primary-400"><TrendingUp className="w-4 h-4" /><span className="font-bold">{app.matchScore}%</span></div>
                      <p className="text-xs text-surface-700">Match</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-accent-400"><Star className="w-4 h-4" /><span className="font-bold">{app.resumeScore}</span></div>
                      <p className="text-xs text-surface-700">Resume</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => updateStatus(app._id, 'shortlisted')} disabled={app.status === 'shortlisted' || app.status === 'interview_scheduled'}>
                      <CheckCircle className="w-3 h-3" /> Shortlist
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setSelectedAppId(app._id); setScheduleModalOpen(true); }} className="border-primary-500/30 text-primary-400 hover:bg-primary-500/10">
                      <Calendar className="w-3 h-3" /> Schedule
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => updateStatus(app._id, 'rejected')} disabled={app.status === 'rejected'}>
                      <XCircle className="w-3 h-3" /> Reject
                    </Button>
                  </div>
                </div>
                {app.coverLetter && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-xs text-surface-700 mb-1">Cover Letter</p>
                    <p className="text-sm text-surface-200">{app.coverLetter}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={scheduleModalOpen} onClose={() => setScheduleModalOpen(false)} title="Schedule Interview" size="md">
        <div className="space-y-4">
          <Input 
            label="Date & Time" 
            type="datetime-local" 
            value={interviewDate} 
            onChange={(e) => setInterviewDate(e.target.value)} 
          />
          <Input 
            label="Meeting Link (Optional)" 
            type="url" 
            placeholder="https://zoom.us/j/..." 
            value={interviewLink} 
            onChange={(e) => setInterviewLink(e.target.value)} 
          />
          <Button onClick={handleSchedule} loading={scheduling} className="w-full">
            Confirm & Notify Student
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
