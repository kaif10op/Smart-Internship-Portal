'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Button from '@/components/ui/Button';
import {
  Zap, GraduationCap, Building2, Shield, Brain, BarChart3,
  Bell, ArrowRight, Star, Users, Briefcase, TrendingUp, CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: <Brain className="w-7 h-7" />,
    title: 'AI-Powered Matching',
    description: 'Smart skill matching algorithm pairs you with the perfect internship opportunities.',
    color: 'from-primary-500 to-violet-500',
  },
  {
    icon: <BarChart3 className="w-7 h-7" />,
    title: 'Resume Scoring',
    description: 'Get AI-driven feedback on your resume with actionable improvement suggestions.',
    color: 'from-accent-500 to-blue-500',
  },
  {
    icon: <Bell className="w-7 h-7" />,
    title: 'Smart Notifications',
    description: 'Stay updated with real-time alerts on application status and new opportunities.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: <TrendingUp className="w-7 h-7" />,
    title: 'Analytics Dashboard',
    description: 'Comprehensive insights with interactive charts for informed decision-making.',
    color: 'from-emerald-500 to-teal-500',
  },
];

const stats = [
  { label: 'Students', value: '10K+', icon: <GraduationCap className="w-6 h-6" /> },
  { label: 'Companies', value: '500+', icon: <Building2 className="w-6 h-6" /> },
  { label: 'Internships', value: '2K+', icon: <Briefcase className="w-6 h-6" /> },
  { label: 'Placements', value: '95%', icon: <Star className="w-6 h-6" /> },
];

const roles = [
  {
    icon: <GraduationCap className="w-10 h-10" />,
    title: 'For Students',
    items: ['Create a stunning profile', 'AI-matched internship recommendations', 'Track all your applications', 'Get resume improvement tips'],
    color: 'primary',
    link: '/register?role=student',
  },
  {
    icon: <Building2 className="w-10 h-10" />,
    title: 'For Companies',
    items: ['Post internship opportunities', 'AI-scored candidate matching', 'Filter & shortlist applicants', 'Streamline hiring workflow'],
    color: 'accent',
    link: '/register?role=company',
  },
  {
    icon: <Shield className="w-10 h-10" />,
    title: 'For Admin',
    items: ['Comprehensive dashboard', 'Approve/reject postings', 'User management system', 'Analytics & reporting'],
    color: 'warning',
    link: '/login',
  },
];

export default function LandingPage() {
  const [keywordIndex, setKeywordIndex] = useState(0);
  const keywords = ['Internship', 'Career', 'Opportunity'];

  useEffect(() => {
    const interval = setInterval(() => {
      setKeywordIndex((prev) => (prev + 1) % keywords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [keywords.length]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[100dvh] flex flex-col justify-center pt-20 pb-20 px-4 overflow-hidden">
        {/* Animated Background effects */}
        <div className="absolute inset-0 animated-gradient opacity-20" />
        <motion.div 
          animate={{ x: [-20, 20, -20], y: [-20, 20, -20], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ x: [20, -20, 20], y: [20, -20, 20], scale: [1, 1.2, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent-500/15 rounded-full blur-[100px]" 
        />

        <div className="relative max-w-7xl mx-auto text-center z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8"
          >
            <Zap className="w-4 h-4 text-primary-400" />
            <span className="text-sm font-medium text-primary-300">AI-Powered Platform</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6"
          >
            Find Your Dream<br />
            <span className="gradient-text relative inline-block min-w-[280px]">
              {keywords[keywordIndex]}
            </span> Today
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-surface-200 max-w-2xl mx-auto mb-10"
          >
            Connect with top companies, get AI-powered recommendations, and launch your career with the smartest internship platform.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="text-base group">
                Get Started Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/internships">
              <Button variant="outline" size="lg" className="text-base">
                Browse Internships
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center glass rounded-2xl p-6 hover:border-primary-500/30 transition-all duration-300 hover:-translate-y-1">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-500/15 text-primary-400 mb-3">
                {stat.icon}
              </div>
              <p className="text-3xl font-bold font-display text-white">{stat.value}</p>
              <p className="text-sm text-surface-200 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Smart Features, <span className="gradient-text">Smarter Results</span>
            </h2>
            <p className="text-surface-200 max-w-2xl mx-auto">
              Leveraging AI and data-driven insights to revolutionize how students find internships and companies find talent.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.1 }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature) => (
              <motion.div 
                key={feature.title} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6 hover:border-primary-500/20 transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 text-white group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold font-display text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-surface-200 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Built for <span className="gradient-text">Everyone</span>
            </h2>
            <p className="text-surface-200">Whether you&apos;re a student, company, or administrator — we&apos;ve got you covered.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.15 }}
            className="grid md:grid-cols-3 gap-8"
          >
            {roles.map((role) => (
              <motion.div 
                key={role.title} 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-8 hover:border-primary-500/20 transition-all duration-300 hover:-translate-y-2 group"
              >
                <div className={`w-16 h-16 rounded-2xl bg-${role.color === 'primary' ? 'primary' : role.color === 'accent' ? 'accent' : 'amber'}-500/15 flex items-center justify-center mb-6 text-${role.color === 'primary' ? 'primary' : role.color === 'accent' ? 'accent' : 'amber'}-400 group-hover:scale-110 transition-transform`}>
                  {role.icon}
                </div>
                <h3 className="text-xl font-semibold font-display text-white mb-4">{role.title}</h3>
                <ul className="space-y-3 mb-6">
                  {role.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-surface-200">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href={role.link}>
                  <Button variant="outline" className="w-full">
                    {role.title === 'For Admin' ? 'Admin Login' : 'Sign Up'} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center glass rounded-3xl p-12 relative overflow-hidden">
          <div className="absolute inset-0 animated-gradient opacity-10" />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Ready to Launch Your <span className="gradient-text">Career?</span>
            </h2>
            <p className="text-surface-200 mb-8 max-w-xl mx-auto">
              Join thousands of students and companies already using InternHub to find the perfect match.
            </p>
            <Link href="/register">
              <Button size="lg" className="text-base">
                Create Free Account <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary-400" />
            <span className="font-display font-bold gradient-text">InternHub</span>
          </div>
          <p className="text-sm text-surface-700">© 2026 InternHub. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/internships" className="text-sm text-surface-200 hover:text-white transition-colors">Internships</Link>
            <Link href="/login" className="text-sm text-surface-200 hover:text-white transition-colors">Login</Link>
            <Link href="/register" className="text-sm text-surface-200 hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
