'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import api from '@/lib/api';
import { Internship } from '@/types';
import { CheckCircle, XCircle, Clock, MapPin, Users } from 'lucide-react';

export default function AdminInternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/admin/internships${params}`);
      setInternships(data.internships || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filter]);

  const handleApproval = async (id: string, approved: boolean) => {
    await api.put(`/admin/internships/${id}/approve`, { approved });
    fetchData();
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">Manage Internships</h1>
        <p className="text-surface-200">Approve or reject internship postings.</p>
      </div>

      <div className="flex gap-2 mb-6">
        {['pending', 'approved', 'rejected', ''].map((s) => (
          <Button key={s} variant={filter === s ? 'primary' : 'ghost'} size="sm" onClick={() => setFilter(s)}>
            {s === '' ? 'All' : s === 'pending' ? `⏳ Pending` : s === 'approved' ? '✅ Approved' : '❌ Rejected'}
          </Button>
        ))}
      </div>

      {loading ? <p className="text-surface-200">Loading...</p> : internships.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-16 h-16 text-surface-700 mx-auto mb-4" />
          <p className="text-surface-200">No internships in this category</p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((intern) => {
            const company = intern.company as any;
            return (
              <Card key={intern._id}>
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-white">{intern.title}</h3>
                      <StatusBadge status={intern.status} />
                    </div>
                    <p className="text-sm text-primary-400 mb-1">{company?.companyProfile?.companyName || company?.email}</p>
                    <p className="text-xs text-surface-200 line-clamp-2 mb-2">{intern.description}</p>
                    <div className="flex items-center gap-4 text-xs text-surface-200">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {intern.location}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {intern.openings} openings</span>
                      <span>{intern.type}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {intern.skills.slice(0, 5).map((s) => <Badge key={s} size="sm">{s}</Badge>)}
                    </div>
                  </div>
                  {intern.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <Button size="sm" onClick={() => handleApproval(intern._id, true)}>
                        <CheckCircle className="w-4 h-4" /> Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleApproval(intern._id, false)}>
                        <XCircle className="w-4 h-4" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
