'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = '', hover = false, onClick }: CardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['7deg', '-7deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-7deg', '7deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: hover ? rotateX : 0,
        rotateY: hover ? rotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      className={`glass rounded-2xl p-6 relative ${
        hover ? 'hover:border-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/10 cursor-pointer transition-colors duration-300' : ''
      } ${className}`}
      onClick={onClick}
    >
      <div style={{ transform: hover ? 'translateZ(20px)' : 'none', transition: 'transform 0.1s' }}>
        {children}
      </div>
    </motion.div>
  );
}

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
}

export function StatsCard({ title, value, icon, change, color = 'primary' }: StatsCardProps) {
  const colors = {
    primary: 'from-primary-500/20 to-primary-600/10 border-primary-500/20',
    accent: 'from-accent-500/20 to-accent-600/10 border-accent-500/20',
    success: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20',
    warning: 'from-amber-500/20 to-amber-600/10 border-amber-500/20',
    danger: 'from-red-500/20 to-red-600/10 border-red-500/20',
  };

  const iconColors = {
    primary: 'text-primary-400 bg-primary-500/20',
    accent: 'text-accent-400 bg-accent-500/20',
    success: 'text-emerald-400 bg-emerald-500/20',
    warning: 'text-amber-400 bg-amber-500/20',
    danger: 'text-red-400 bg-red-500/20',
  };

  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['7deg', '-7deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-7deg', '7deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <motion.div 
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      className={`rounded-2xl border bg-gradient-to-br p-6 ${colors[color]} transition-colors duration-300 hover:shadow-xl relative`}
    >
      <div style={{ transform: 'translateZ(30px)' }}>
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl ${iconColors[color]}`}>
            {icon}
          </div>
          {change && (
            <span className={`text-sm font-medium ${change.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}`}>
              {change}
            </span>
          )}
        </div>
        <h3 className="text-3xl font-bold font-display text-white mb-1">{value}</h3>
        <p className="text-sm text-surface-200">{title}</p>
      </div>
    </motion.div>
  );
}
