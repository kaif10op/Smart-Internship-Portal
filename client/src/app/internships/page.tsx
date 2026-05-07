'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import { CardSkeleton } from '@/components/ui/Skeleton';
import api from '@/lib/api';
import { Internship } from '@/types';
import { Search, MapPin, DollarSign, Briefcase, Clock } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function PublicInternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchInternships = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (type) params.set('type', type);
      params.set('page', page.toString());
      const { data } = await api.get(`/internships?${params}`);
      setInternships(data.internships);
      setTotalPages(data.pagination.pages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInternships(); }, [page, type]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold font-display text-white mb-3">
            Browse <span className="gradient-text">Internships</span>
          </h1>
          <p className="text-surface-200 max-w-xl mx-auto">Find the perfect internship to kickstart your career.</p>
        </div>

        <Card className="mb-8">
          <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchInternships(); }} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input placeholder="Search internships..." value={search} onChange={(e) => setSearch(e.target.value)} icon={<Search className="w-4 h-4" />} />
            </div>
            <Select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} options={[
              { value: '', label: 'All Types' }, { value: 'full-time', label: 'Full-time' },
              { value: 'part-time', label: 'Part-time' }, { value: 'remote', label: 'Remote' }, { value: 'hybrid', label: 'Hybrid' },
            ]} className="w-full md:w-40" />
            <Button type="submit"><Search className="w-4 h-4" /> Search</Button>
          </form>
        </Card>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : internships.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="w-16 h-16 text-surface-700 mx-auto mb-4" />
            <p className="text-surface-200 text-lg">No internships found</p>
          </div>
        ) : (
          <>
            <motion.div 
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              initial="hidden"
              animate="show"
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1 }
                }
              }}
            >
              {internships.map((intern) => {
                const company = intern.company as any;
                return (
                  <motion.div 
                    key={intern._id}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      show: { opacity: 1, y: 0 }
                    }}
                  >
                    <Link href={`/student/internships/${intern._id}`}>
                    <Card hover className="h-full flex flex-col">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-sm font-bold text-primary-300">
                          {(company?.companyProfile?.companyName || 'C').charAt(0)}
                        </div>
                        <Badge variant={intern.type === 'remote' ? 'info' : 'default'}>{intern.type}</Badge>
                      </div>
                      <h3 className="text-base font-semibold text-white mb-1">{intern.title}</h3>
                      <div className="text-sm text-primary-400 mb-2 relative z-10 w-fit">
                        <Link href={`/companies/${company?._id}`} onClick={(e) => e.stopPropagation()} className="hover:text-primary-300 hover:underline">
                          {company?.companyProfile?.companyName}
                        </Link>
                      </div>
                      <p className="text-xs text-surface-200 line-clamp-2 mb-4 flex-1">{intern.description}</p>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {intern.skills.slice(0, 4).map((s) => <Badge key={s} size="sm">{s}</Badge>)}
                      </div>
                      <div className="flex items-center justify-between text-xs text-surface-200 pt-3 border-t border-white/5">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {intern.location}</span>
                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> ${intern.stipend.min}-{intern.stipend.max}</span>
                      </div>
                    </Card>
                  </Link>
                  </motion.div>
                );
              })}
            </motion.div>
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <span className="flex items-center px-4 text-sm text-surface-200">Page {page} of {totalPages}</span>
                <Button variant="ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
