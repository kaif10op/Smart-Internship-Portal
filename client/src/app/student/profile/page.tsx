'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import FileUpload from '@/components/ui/FileUpload';
import ResumeReviewModal from '@/components/ui/ResumeReviewModal';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Save, Plus, X, User, GraduationCap, Code, Link as LinkIcon, FileText, Bot } from 'lucide-react';

export default function StudentProfile() {
  const { user, updateUser } = useAuth();
  const profile = user?.studentProfile;

  const [form, setForm] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    phone: profile?.phone || '',
    university: profile?.university || '',
    degree: profile?.degree || '',
    graduationYear: profile?.graduationYear || 2026,
    bio: profile?.bio || '',
    skills: profile?.skills || [],
    avatar: profile?.avatar || '',
    resumeUrl: profile?.resumeUrl || '',
    resumeText: profile?.resumeText || '',
    socialLinks: profile?.socialLinks || { linkedin: '', github: '', portfolio: '' },
  });

  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm({ ...form, skills: [...form.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.put('/users/profile', { studentProfile: form });
      updateUser(data.user);
      setMessage('Profile saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">My Profile</h1>
        <p className="text-surface-200">Manage your profile to stand out to employers.</p>
      </div>

      {message && (
        <div className={`mb-6 p-3 rounded-xl text-sm ${message.includes('success') ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
          {message}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-400" /> Personal Information
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Alice" />
              <Input label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Johnson" />
              <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" />
              <Input label="Graduation Year" type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: parseInt(e.target.value) })} />
            </div>
            <div className="mt-4">
              <Textarea label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell employers about yourself..." rows={3} />
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-accent-400" /> Education
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="University" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} placeholder="MIT" />
              <Input label="Degree" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="Computer Science" />
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
              <Code className="w-5 h-5 text-emerald-400" /> Skills
            </h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {form.skills.map((skill) => (
                <Badge key={skill} variant="primary" size="md">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="ml-1.5 hover:text-red-400 cursor-pointer"><X className="w-3 h-3" /></button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input placeholder="Add a skill (e.g., React)" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
              <Button variant="outline" onClick={addSkill} size="sm"><Plus className="w-4 h-4" /></Button>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-amber-400" /> Social Links
            </h2>
            <div className="space-y-3">
              <Input label="LinkedIn" value={form.socialLinks.linkedin} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} placeholder="linkedin.com/in/yourname" />
              <Input label="GitHub" value={form.socialLinks.github} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })} placeholder="github.com/yourname" />
              <Input label="Portfolio" value={form.socialLinks.portfolio} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, portfolio: e.target.value } })} placeholder="yourportfolio.com" />
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <div className="text-center">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500/30 to-accent-500/30 mx-auto mb-4 relative group overflow-hidden">
                {form.avatar ? (
                  <img src={form.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary-300">
                      {(form.firstName || 'S').charAt(0)}{(form.lastName || '').charAt(0)}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <FileUpload label="" accept="image/*" value={form.avatar} onChange={(url) => setForm({ ...form, avatar: url })} className="p-0 border-0 bg-transparent w-full h-full absolute inset-0 opacity-0" />
                  <span className="text-xs text-white pointer-events-none">Change</span>
                </div>
              </div>
              <h3 className="font-semibold text-white">{form.firstName} {form.lastName}</h3>
              <p className="text-sm text-surface-200">{form.university}</p>
              <p className="text-xs text-surface-700 mt-1">{form.degree}</p>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-accent-400"/> Resume Document</h3>
            <FileUpload 
              label="Upload PDF Resume" 
              accept=".pdf" 
              value={form.resumeUrl} 
              onChange={(url) => setForm({ ...form, resumeUrl: url })} 
            />
            <div className="my-4 border-t border-surface-700/50" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Resume Text (For AI Matching)</h3>
              <Button size="sm" variant="outline" onClick={() => setReviewModalOpen(true)} className="gap-2">
                <Bot className="w-4 h-4 text-primary-400" /> Get AI Review
              </Button>
            </div>
            <Textarea
              value={form.resumeText}
              onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
              placeholder="Paste your resume text here for AI scoring..."
              rows={8}
              className="text-xs"
            />
            <p className="text-xs text-surface-700 mt-2">Used for AI skill matching & resume scoring</p>
          </Card>

          <Button onClick={handleSave} loading={saving} className="w-full" size="lg">
            <Save className="w-4 h-4" /> Save Profile
          </Button>
        </div>
      </div>
      <ResumeReviewModal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} />
    </DashboardLayout>
  );
}
