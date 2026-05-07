'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import api from '@/lib/api';
import { Internship } from '@/types';
import { MapPin, Clock, DollarSign, Users, Calendar, CheckCircle, ArrowLeft, Bookmark, BookmarkCheck } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import toast from 'react-hot-toast';

export default function InternshipDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const [internship, setInternship] = useState<Internship | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user?.savedInternships?.includes(id as string)) {
      setIsSaved(true);
    }
  }, [user, id]);

  useEffect(() => {
    api.get(`/internships/${id}`).then(({ data }) => {
      setInternship(data.internship);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      const { data } = await api.post('/applications', { internshipId: id, coverLetter });
      setResult(data);
      setApplyModal(false);
      toast.success('Application submitted successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to apply');
      setResult({ error: err.response?.data?.message || 'Failed to apply' });
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    try {
      const { data } = await api.post('/users/save-internship', { internshipId: id });
      setIsSaved(data.isSaved);
      toast.success(data.message);
      
      // Update local user state
      if (user) {
        const updatedSaved = data.isSaved 
          ? [...(user.savedInternships || []), id]
          : (user.savedInternships || []).filter((i: string) => i !== id);
        updateUser({ ...user, savedInternships: updatedSaved });
      }
    } catch (error) {
      toast.error('Failed to save internship');
    }
  };

  if (loading) return <DashboardLayout><p className="text-surface-200">Loading...</p></DashboardLayout>;
  if (!internship) return <DashboardLayout><p className="text-surface-200">Internship not found.</p></DashboardLayout>;

  const company = internship.company as any;

  return (
    <DashboardLayout>
      <Link href="/student/internships" className="inline-flex items-center gap-2 text-surface-200 hover:text-white mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Internships
      </Link>

      {result && (
        <div className={`mb-6 p-4 rounded-xl ${result.error ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'}`}>
          {result.error || `Applied! Match Score: ${result.scores?.matchScore}% | Resume Score: ${result.scores?.resumeScore}%`}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold font-display text-white">{internship.title}</h1>
                <Link href={`/companies/${company?._id}`} className="text-primary-400 mt-1 hover:text-primary-300 hover:underline inline-block">
                  {company?.companyProfile?.companyName}
                </Link>
              </div>
              <StatusBadge status={internship.status} />
            </div>
            <p className="text-surface-200 leading-relaxed">{internship.description}</p>
          </Card>

          <Card>
            <h2 className="font-semibold text-white mb-3">Requirements</h2>
            <ul className="space-y-2">
              {internship.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-surface-200">
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" /> {req}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="font-semibold text-white mb-3">Skills Required</h2>
            <div className="flex flex-wrap gap-2">
              {internship.skills.map((skill) => <Badge key={skill} variant="primary" size="md">{skill}</Badge>)}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-primary-400" /><div><p className="text-surface-700">Location</p><p className="text-white">{internship.location}</p></div></div>
              <div className="flex items-center gap-3"><Clock className="w-4 h-4 text-accent-400" /><div><p className="text-surface-700">Duration</p><p className="text-white">{internship.duration}</p></div></div>
              <div className="flex items-center gap-3"><DollarSign className="w-4 h-4 text-emerald-400" /><div><p className="text-surface-700">Stipend</p><p className="text-white">${internship.stipend.min} - ${internship.stipend.max}/mo</p></div></div>
              <div className="flex items-center gap-3"><Users className="w-4 h-4 text-amber-400" /><div><p className="text-surface-700">Openings</p><p className="text-white">{internship.openings}</p></div></div>
              <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-red-400" /><div><p className="text-surface-700">Deadline</p><p className="text-white">{new Date(internship.deadline).toLocaleDateString()}</p></div></div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button className="flex-1" size="lg" onClick={() => setApplyModal(true)} disabled={!!result}>
                {result ? 'Already Applied' : 'Apply Now'}
              </Button>
              <button
                onClick={handleSave}
                className={`p-3 rounded-xl border-2 transition-colors flex-shrink-0 cursor-pointer ${
                  isSaved 
                    ? 'border-primary-500 bg-primary-500/10 text-primary-400' 
                    : 'border-surface-700 hover:border-surface-600 text-surface-200 hover:text-white bg-surface-800/50'
                }`}
                title={isSaved ? "Remove from saved" : "Save for later"}
              >
                {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
              </button>
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={applyModal} onClose={() => setApplyModal(false)} title="Apply for Internship" size="lg">
        <div className="space-y-4">
          <p className="text-sm text-surface-200">Applying for <strong className="text-white">{internship.title}</strong> at {company?.companyProfile?.companyName}</p>
          <Textarea label="Cover Letter" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Write why you're a great fit..." rows={5} />
          <Button onClick={handleApply} loading={applying} className="w-full">Submit Application</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
