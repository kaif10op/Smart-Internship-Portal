import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IProject {
  title: string;
  description: string;
  techStack: string[];
  link: string;
}

export interface IStudentProfile {
  firstName: string;
  lastName: string;
  avatar: string;
  phone: string;
  university: string;
  degree: string;
  graduationYear: number;
  skills: string[];
  bio: string;
  resumeUrl: string;
  resumeText: string;
  projects: IProject[];
  socialLinks: {
    linkedin: string;
    github: string;
    portfolio: string;
  };
}

export interface ICompanyProfile {
  companyName: string;
  logo: string;
  website: string;
  industry: string;
  size: '1-10' | '11-50' | '51-200' | '201-500' | '500+';
  description: string;
  location: string;
  foundedYear: number;
}

export interface IUser extends Document {
  email: string;
  password: string;
  role: 'student' | 'company' | 'admin';
  isActive: boolean;
  refreshToken?: string;
  studentProfile?: IStudentProfile;
  companyProfile?: ICompanyProfile;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const ProjectSchema = new Schema<IProject>({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  techStack: [{ type: String }],
  link: { type: String, default: '' },
});

const StudentProfileSchema = new Schema<IStudentProfile>({
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  avatar: { type: String, default: '' },
  phone: { type: String, default: '' },
  university: { type: String, default: '' },
  degree: { type: String, default: '' },
  graduationYear: { type: Number, default: 0 },
  skills: [{ type: String }],
  bio: { type: String, default: '' },
  resumeUrl: { type: String, default: '' },
  resumeText: { type: String, default: '' },
  projects: [ProjectSchema],
  socialLinks: {
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    portfolio: { type: String, default: '' },
  },
});

const CompanyProfileSchema = new Schema<ICompanyProfile>({
  companyName: { type: String, default: '' },
  logo: { type: String, default: '' },
  website: { type: String, default: '' },
  industry: { type: String, default: '' },
  size: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'], default: '1-10' },
  description: { type: String, default: '' },
  location: { type: String, default: '' },
  foundedYear: { type: Number, default: 0 },
});

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['student', 'company', 'admin'], required: true },
    savedInternships: [{ type: Schema.Types.ObjectId, ref: 'Internship' }],
    isActive: { type: Boolean, default: true },
    refreshToken: { type: String },
    studentProfile: { type: StudentProfileSchema },
    companyProfile: { type: CompanyProfileSchema },
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Don't return password in JSON
UserSchema.set('toJSON', {
  transform: (_doc: any, ret: any) => {
    delete ret.password;
    delete ret.refreshToken;
    return ret;
  },
});

export const User = mongoose.model<IUser>('User', UserSchema);
