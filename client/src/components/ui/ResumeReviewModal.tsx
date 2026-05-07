'use client';

import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import { Bot, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/api';

interface ResumeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeReviewModal({ isOpen, onClose }: ResumeReviewModalProps) {
  const [loading, setLoading] = useState(true);
  const [reviewData, setReviewData] = useState<{ score: number; tips: string[] } | null>(null);
  const [displayedTips, setDisplayedTips] = useState<string[]>([]);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const fetchReview = async () => {
    setLoading(true);
    setReviewData(null);
    setDisplayedTips([]);
    setCurrentTipIndex(0);

    try {
      const { data } = await api.get('/users/resume-review');
      setReviewData(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to get resume review', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchReview();
    }
  }, [isOpen]);

  useEffect(() => {
    if (reviewData && currentTipIndex < reviewData.tips.length) {
      const timer = setTimeout(() => {
        setDisplayedTips(prev => [...prev, reviewData.tips[currentTipIndex]]);
        setCurrentTipIndex(prev => prev + 1);
      }, 1500); // 1.5 second delay between each tip showing up
      return () => clearTimeout(timer);
    }
  }, [reviewData, currentTipIndex]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Resume Review" size="lg">
      <div className="relative overflow-hidden rounded-2xl glass p-6 border border-primary-500/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px] -z-10" />
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-display font-semibold text-white">InternHub AI Analyst</h3>
            <p className="text-sm text-surface-200">Analyzing your profile and resume data...</p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-surface-700 rounded-full"></div>
              <div className="w-16 h-16 border-4 border-primary-500 rounded-full absolute top-0 left-0 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-primary-400 font-medium animate-pulse">Scanning documents...</p>
          </div>
        ) : reviewData ? (
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-surface-800/50 rounded-xl p-4 flex items-center justify-between border border-surface-700/50"
            >
              <span className="text-surface-200 font-medium">Overall Resume Score</span>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${reviewData.score > 70 ? 'text-emerald-400' : reviewData.score > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                  {reviewData.score}/100
                </span>
              </div>
            </motion.div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-surface-200 mb-4">AI Feedback & Suggestions</h4>
              <AnimatePresence>
                {displayedTips.map((tip, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-primary-500/5 border border-primary-500/10"
                  >
                    {tip.includes('Great') || tip.includes('Excellent') ? (
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm text-surface-50 leading-relaxed">{tip}</p>
                  </motion.div>
                ))}
              </AnimatePresence>

              {currentTipIndex < reviewData.tips.length && (
                <div className="flex items-center gap-2 text-sm text-surface-400 p-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  Analyzing context...
                </div>
              )}
            </div>

            {currentTipIndex === reviewData.tips.length && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-4 flex justify-end gap-3">
                <Button variant="outline" onClick={fetchReview}>
                  <RefreshCw className="w-4 h-4 mr-2" /> Re-Scan
                </Button>
                <Button onClick={onClose}>Done</Button>
              </motion.div>
            )}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
