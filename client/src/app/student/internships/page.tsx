'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import api from '@/lib/api';
import { Internship } from '@/types';
import { Search, MapPin, DollarSign, Briefcase, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function StudentInternships() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchInternships = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 9, status: 'approved' };
      if (search) params.search = search;
      if (type) params.type = type;
      const { data } = await api.get('/internships', { params });
      setInternships(data.internships || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, [page, type]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchInternships();
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">Browse Internships</h1>
        <p className="text-surface-200">Discover opportunities that match your skills and interests.</p>
      </div>

      {/* Search & Filters */}
      <Card className="mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-700" />
            <Input
              placeholder="Search by title, skill, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select 
            value={type} 
            onChange={(e) => { setType(e.target.value); setPage(1); }}
            options={[
              { value: '', label: 'All Types' },
              { value: 'full-time', label: 'Full-time' },
              { value: 'part-time', label: 'Part-time' },
              { value: 'remote', label: 'Remote' },
              { value: 'hybrid', label: 'Hybrid' }
            ]}
          />
          <Button type="submit">
            <Search className="w-4 h-4" /> Search
          </Button>
        </form>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse glass rounded-2xl h-64" />
          ))}
        </div>
      ) : internships.length === 0 ? (
        <Card className="text-center py-16">
          <Briefcase className="w-12 h-12 text-surface-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No internships found</h3>
          <p className="text-surface-200">Try adjusting your search filters or check back later.</p>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {internships.map((intern, index) => (
            <motion.div
              key={intern._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/student/internships/${intern._id}`}>
                <Card hover className="h-full flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center flex-shrink-0">
                      <Briefcase className="w-5 h-5 text-primary-400" />
                    </div>
                    <Badge variant={intern.type === 'remote' ? 'info' : intern.type === 'full-time' ? 'success' : 'warning'} size="sm">
                      {intern.type}
                    </Badge>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">{intern.title}</h3>
                  <p className="text-sm text-primary-400 mb-2">{(intern as any).company?.companyProfile?.companyName || 'Company'}</p>
                  <p className="text-xs text-surface-200 line-clamp-2 mb-4 flex-1">{intern.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {intern.skills?.slice(0, 3).map((skill) => (
                      <span key={skill} className="text-[10px] px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-300 border border-primary-500/20">
                        {skill}
                      </span>
                    ))}
                    {intern.skills && intern.skills.length > 3 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-800 text-surface-200">+{intern.skills.length - 3}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-surface-200 border-t border-white/5 pt-3">
                    {intern.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{intern.location}</span>
                    )}
                    {intern.stipend !== undefined && (
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{intern.stipend > 0 ? `$${intern.stipend}/mo` : 'Unpaid'}</span>
                    )}
                    {intern.duration && (
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{intern.duration}</span>
                    )}
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <span className="text-sm text-surface-200">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            Next <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </DashboardLayout>
  );
}
