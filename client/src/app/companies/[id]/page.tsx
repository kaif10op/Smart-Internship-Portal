'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import api from '@/lib/api';
import { Internship } from '@/types';
import { Building2, MapPin, Globe, Briefcase, DollarSign, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CompanyProfilePage() {
  const { id } = useParams();
  const [company, setCompany] = useState<any>(null);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const { data } = await api.get(`/users/company/${id}`);
        setCompany(data.company);
        setInternships(data.internships);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 pt-24 pb-12">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 pt-24 pb-12 text-center">
          <Building2 className="w-16 h-16 text-surface-700 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Company Not Found</h1>
          <Link href="/internships" className="text-primary-400 hover:text-primary-300">Browse Internships</Link>
        </div>
      </div>
    );
  }

  const profile = company.profile;

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Company Header */}
      <div className="bg-surface-800/30 border-b border-surface-700/50 pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-4">
          <Link href="/internships" className="inline-flex items-center gap-2 text-surface-200 hover:text-white mb-8 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Internships
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex flex-shrink-0 items-center justify-center border border-primary-500/20 overflow-hidden">
              {profile?.logo ? (
                <img src={profile.logo} alt={profile.companyName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold font-display text-primary-300">
                  {(profile?.companyName || 'C').charAt(0)}
                </span>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-4xl font-bold font-display text-white mb-3">{profile?.companyName}</h1>
              <div className="flex flex-wrap items-center gap-4 text-surface-200 text-sm mb-6">
                {profile?.industry && (
                  <span className="flex items-center gap-1.5 bg-surface-800/50 px-3 py-1.5 rounded-lg border border-surface-700/50">
                    <Briefcase className="w-4 h-4 text-primary-400" /> {profile.industry}
                  </span>
                )}
                {profile?.location && (
                  <span className="flex items-center gap-1.5 bg-surface-800/50 px-3 py-1.5 rounded-lg border border-surface-700/50">
                    <MapPin className="w-4 h-4 text-accent-400" /> {profile.location}
                  </span>
                )}
                {profile?.website && (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-surface-800/50 px-3 py-1.5 rounded-lg border border-surface-700/50 hover:bg-surface-700 transition-colors">
                    <Globe className="w-4 h-4 text-emerald-400" /> Website
                  </a>
                )}
              </div>
              
              <div className="max-w-3xl">
                <h3 className="text-sm font-semibold text-white mb-2">About Company</h3>
                <p className="text-surface-200 leading-relaxed text-sm">
                  {profile?.description || 'No description provided.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Internships List */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold font-display text-white">Open Roles at {profile?.companyName}</h2>
          <Badge variant="primary">{internships.length} Available</Badge>
        </div>

        {internships.length === 0 ? (
          <Card className="text-center py-16">
            <Briefcase className="w-12 h-12 text-surface-700 mx-auto mb-3" />
            <p className="text-surface-200">No open internships at the moment.</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((intern) => (
              <Link href={`/student/internships/${intern._id}`} key={intern._id}>
                <Card hover className="h-full flex flex-col group">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant={intern.type === 'remote' ? 'info' : 'default'}>{intern.type}</Badge>
                    <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">Active</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-400 transition-colors">{intern.title}</h3>
                  <p className="text-sm text-surface-200 line-clamp-2 mb-4 flex-1">{intern.description}</p>
                  
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {intern.skills.slice(0, 3).map((s) => <Badge key={s} size="sm">{s}</Badge>)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs text-surface-200 pt-4 border-t border-white/5">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-surface-400" /> {intern.location}</span>
                    <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-surface-400" /> ${intern.stipend.min}/mo</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
