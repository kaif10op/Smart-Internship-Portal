'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, File, CheckCircle } from 'lucide-react';
import api from '@/lib/api';

interface FileUploadProps {
  label: string;
  accept: string;
  value?: string;
  onChange: (url: string) => void;
  className?: string;
}

export default function FileUpload({ label, accept, value, onChange, className = '' }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File must be smaller than 5MB');
      return;
    }

    setError('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Prefix with API base URL if it returns a relative path
      const url = data.url.startsWith('http') ? data.url : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${data.url}`;
      onChange(url);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm font-medium text-surface-200 mb-1.5">{label}</label>
      
      {error && <p className="text-sm text-red-400 mb-2">{error}</p>}

      {!value && !uploading && (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="w-full px-4 py-8 bg-surface-800/30 border-2 border-dashed border-surface-700/50 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-surface-800/50 hover:border-primary-500/50 transition-all group"
        >
          <div className="w-10 h-10 rounded-full bg-surface-700/50 flex items-center justify-center mb-3 group-hover:bg-primary-500/20 group-hover:text-primary-400 transition-colors">
            <Upload className="w-5 h-5 text-surface-200 group-hover:text-primary-400" />
          </div>
          <p className="text-sm font-medium text-white mb-1">Click to upload file</p>
          <p className="text-xs text-surface-400">PDF, JPG, PNG up to 5MB</p>
        </div>
      )}

      {uploading && (
        <div className="w-full px-4 py-6 bg-surface-800/30 border border-surface-700/50 rounded-xl flex flex-col items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mb-2" />
          <p className="text-sm text-surface-200">Uploading...</p>
        </div>
      )}

      {value && !uploading && (
        <div className="w-full px-4 py-3 bg-surface-800/50 border border-primary-500/30 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0">
              {value.endsWith('.pdf') ? <File className="w-4 h-4 text-primary-400" /> : <CheckCircle className="w-4 h-4 text-emerald-400" />}
            </div>
            <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary-400 hover:underline truncate">
              {value.split('/').pop()}
            </a>
          </div>
          <button 
            type="button" 
            onClick={() => onChange('')}
            className="p-1.5 hover:bg-red-500/10 text-surface-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
