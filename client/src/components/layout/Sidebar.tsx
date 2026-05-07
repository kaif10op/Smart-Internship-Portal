'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import {
  LayoutDashboard, User, Briefcase, FileText, Users, BarChart3,
  CheckCircle, PlusCircle, Zap, LogOut
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const studentNav: NavItem[] = [
    { label: 'Dashboard', href: '/student/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'My Profile', href: '/student/profile', icon: <User className="w-5 h-5" /> },
    { label: 'Browse Internships', href: '/student/internships', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'My Applications', href: '/student/applications', icon: <FileText className="w-5 h-5" /> },
  ];

  const companyNav: NavItem[] = [
    { label: 'Dashboard', href: '/company/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Post Internship', href: '/company/post-internship', icon: <PlusCircle className="w-5 h-5" /> },
    { label: 'Applicants', href: '/company/applicants', icon: <Users className="w-5 h-5" /> },
  ];

  const adminNav: NavItem[] = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Users', href: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { label: 'Internships', href: '/admin/internships', icon: <CheckCircle className="w-5 h-5" /> },
    { label: 'Reports', href: '/admin/reports', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const navItems = user?.role === 'student' ? studentNav : user?.role === 'company' ? companyNav : adminNav;

  const displayName = user?.role === 'student'
    ? `${user.studentProfile?.firstName || ''} ${user.studentProfile?.lastName || ''}`.trim()
    : user?.role === 'company'
      ? user.companyProfile?.companyName
      : 'Admin';

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 glass border-r border-white/5 flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold font-display gradient-text">InternHub</span>
        </Link>
      </div>

      {/* User info */}
      <div className="px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center">
            <span className="text-sm font-bold text-primary-300">
              {(displayName || 'U').charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{displayName || user?.email}</p>
            <p className="text-xs text-surface-200 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-primary-500/15 text-primary-400 border border-primary-500/20'
                  : 'text-surface-200 hover:text-white hover:bg-white/5'
                }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/5">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-surface-200 hover:text-red-400 hover:bg-red-500/10 transition-all w-full cursor-pointer"
        >
          <LogOut className="w-5 h-5" /> Log Out
        </button>
      </div>
    </aside>
  );
}
