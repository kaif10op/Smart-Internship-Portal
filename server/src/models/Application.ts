import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  student: mongoose.Types.ObjectId;
  internship: mongoose.Types.ObjectId;
  coverLetter: string;
  resumeUrl: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'interview_scheduled' | 'accepted' | 'rejected';
  matchScore: number;
  resumeScore: number;
  companyNotes: string;
  interviewDate?: Date;
  interviewLink?: string;
  appliedAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    internship: { type: Schema.Types.ObjectId, ref: 'Internship', required: true },
    coverLetter: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'interview_scheduled', 'accepted', 'rejected'],
      default: 'pending',
    },
    matchScore: { type: Number, default: 0, min: 0, max: 100 },
    resumeScore: { type: Number, default: 0, min: 0, max: 100 },
    companyNotes: { type: String, default: '' },
    interviewDate: { type: Date },
    interviewLink: { type: String },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate applications
ApplicationSchema.index({ student: 1, internship: 1 }, { unique: true });
ApplicationSchema.index({ internship: 1, status: 1 });

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema);
