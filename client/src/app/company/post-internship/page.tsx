'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Textarea, Select } from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import api from '@/lib/api';
import { Plus, X, Send } from 'lucide-react';

export default function PostInternship() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', type: 'full-time', duration: '', location: '',
    openings: 1, deadline: '', skills: [] as string[],
    requirements: [] as string[],
    stipend: { min: 0, max: 0, currency: 'USD' },
  });
  const [newSkill, setNewSkill] = useState('');
  const [newReq, setNewReq] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm({ ...form, skills: [...form.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const addReq = () => {
    if (newReq.trim()) {
      setForm({ ...form, requirements: [...form.requirements, newReq.trim()] });
      setNewReq('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/internships', form);
      router.push('/company/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to post internship');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">Post New Internship</h1>
        <p className="text-surface-200">Create a new internship opportunity for students.</p>
      </div>

      {error && <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <Card>
          <h2 className="font-semibold text-white mb-4">Basic Information</h2>
          <div className="space-y-4">
            <Input label="Job Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Full Stack Developer Intern" required />
            <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the internship role..." rows={5} required />
            <div className="grid md:grid-cols-3 gap-4">
              <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} options={[
                { value: 'full-time', label: 'Full-time' }, { value: 'part-time', label: 'Part-time' },
                { value: 'remote', label: 'Remote' }, { value: 'hybrid', label: 'Hybrid' },
              ]} />
              <Input label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="3 months" />
              <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="San Francisco, CA" />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <Input label="Min Stipend ($)" type="number" value={form.stipend.min} onChange={(e) => setForm({ ...form, stipend: { ...form.stipend, min: parseInt(e.target.value) } })} />
              <Input label="Max Stipend ($)" type="number" value={form.stipend.max} onChange={(e) => setForm({ ...form, stipend: { ...form.stipend, max: parseInt(e.target.value) } })} />
              <Input label="Openings" type="number" value={form.openings} onChange={(e) => setForm({ ...form, openings: parseInt(e.target.value) })} min={1} />
            </div>
            <Input label="Application Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required />
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-white mb-4">Required Skills</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {form.skills.map((s) => (
              <Badge key={s} variant="primary" size="md">{s} <button type="button" onClick={() => setForm({ ...form, skills: form.skills.filter((x) => x !== s) })} className="ml-1 cursor-pointer"><X className="w-3 h-3" /></button></Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="e.g., React" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
            <Button type="button" variant="outline" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-white mb-4">Requirements</h2>
          <ul className="space-y-2 mb-4">
            {form.requirements.map((r, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-surface-200">
                <span className="flex-1">• {r}</span>
                <button type="button" onClick={() => setForm({ ...form, requirements: form.requirements.filter((_, j) => j !== i) })} className="text-red-400 hover:text-red-300 cursor-pointer"><X className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Input placeholder="e.g., Currently pursuing CS degree" value={newReq} onChange={(e) => setNewReq(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addReq())} />
            <Button type="button" variant="outline" onClick={addReq}><Plus className="w-4 h-4" /></Button>
          </div>
        </Card>

        <Button type="submit" loading={loading} size="lg" className="w-full">
          <Send className="w-4 h-4" /> Submit for Approval
        </Button>
      </form>
    </DashboardLayout>
  );
}
