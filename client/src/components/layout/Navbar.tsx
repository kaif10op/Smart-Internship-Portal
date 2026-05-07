'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import Button from '@/components/ui/Button';
import { Menu, X, Zap, LogOut, User, LayoutDashboard } from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return '/login';
    const routes: Record<string, string> = { student: '/student/dashboard', company: '/company/dashboard', admin: '/admin/dashboard' };
    return routes[user.role] || '/login';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-primary-500/30 transition-all">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display gradient-text">InternHub</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/internships" className="text-surface-200 hover:text-white transition-colors text-sm font-medium">
              Browse Internships
            </Link>
            {user ? (
              <div className="flex items-center gap-3">
                <NotificationsDropdown />
                <Link href={getDashboardLink()}>
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Button>
                </Link>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5">
                  <User className="w-4 h-4 text-primary-400" />
                  <span className="text-sm text-surface-200">
                    {user.role === 'student' ? user.studentProfile?.firstName : user.role === 'company' ? user.companyProfile?.companyName : 'Admin'}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={logout}>
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login"><Button variant="ghost" size="sm">Log In</Button></Link>
                <Link href="/register"><Button variant="primary" size="sm">Get Started</Button></Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 hover:bg-white/5 rounded-lg cursor-pointer" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden glass border-t border-white/5 p-4 space-y-3 animate-slide-up">
          <Link href="/internships" className="block px-4 py-2 text-surface-200 hover:text-white hover:bg-white/5 rounded-xl transition-colors" onClick={() => setMobileOpen(false)}>Browse Internships</Link>
          {user ? (
            <>
              <Link href={getDashboardLink()} className="block px-4 py-2 text-surface-200 hover:text-white hover:bg-white/5 rounded-xl" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-xl cursor-pointer" onClick={() => { logout(); setMobileOpen(false); }}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="block px-4 py-2 text-surface-200 hover:text-white hover:bg-white/5 rounded-xl" onClick={() => setMobileOpen(false)}>Log In</Link>
              <Link href="/register" className="block" onClick={() => setMobileOpen(false)}><Button variant="primary" className="w-full">Get Started</Button></Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
