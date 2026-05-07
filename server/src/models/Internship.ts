import mongoose, { Schema, Document } from 'mongoose';

export interface IInternship extends Document {
  company: mongoose.Types.ObjectId;
  title: string;
  description: string;
  requirements: string[];
  skills: string[];
  type: 'full-time' | 'part-time' | 'remote' | 'hybrid';
  duration: string;
  stipend: {
    min: number;
    max: number;
    currency: string;
  };
  location: string;
  openings: number;
  deadline: Date;
  status: 'pending' | 'approved' | 'rejected' | 'closed';
  applicationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const InternshipSchema = new Schema<IInternship>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    skills: [{ type: String }],
    type: { type: String, enum: ['full-time', 'part-time', 'remote', 'hybrid'], default: 'full-time' },
    duration: { type: String, default: '' },
    stipend: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    location: { type: String, default: '' },
    openings: { type: Number, default: 1 },
    deadline: { type: Date },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'closed'], default: 'pending' },
    applicationsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Indexes for search and filtering
InternshipSchema.index({ title: 'text', description: 'text' });
InternshipSchema.index({ skills: 1 });
InternshipSchema.index({ status: 1 });
InternshipSchema.index({ company: 1 });
InternshipSchema.index({ deadline: 1 });

export const Internship = mongoose.model<IInternship>('Internship', InternshipSchema);
