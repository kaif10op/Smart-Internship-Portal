export interface User {
  _id: string;
  email: string;
  role: 'student' | 'company' | 'admin';
  isActive: boolean;
  studentProfile?: StudentProfile;
  companyProfile?: CompanyProfile;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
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
  projects: Project[];
  socialLinks: {
    linkedin: string;
    github: string;
    portfolio: string;
  };
}

export interface CompanyProfile {
  companyName: string;
  logo: string;
  website: string;
  industry: string;
  size: string;
  description: string;
  location: string;
  foundedYear: number;
}

export interface Project {
  title: string;
  description: string;
  techStack: string[];
  link: string;
}

export interface Internship {
  _id: string;
  company: User | string;
  title: string;
  description: string;
  requirements: string[];
  skills: string[];
  type: 'full-time' | 'part-time' | 'remote' | 'hybrid';
  duration: string;
  stipend: { min: number; max: number; currency: string };
  location: string;
  openings: number;
  deadline: string;
  status: 'pending' | 'approved' | 'rejected' | 'closed';
  applicationsCount: number;
  matchScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  student: User | string;
  internship: Internship | string;
  coverLetter: string;
  resumeUrl: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'accepted' | 'rejected';
  matchScore: number;
  resumeScore: number;
  companyNotes: string;
  appliedAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ReportsData {
  overview: {
    totalStudents: number;
    totalCompanies: number;
    totalInternships: number;
    totalApplications: number;
    pendingInternships: number;
  };
  applicationsByStatus: Array<{ _id: string; count: number }>;
  recentApplications: Application[];
  topSkills: Array<{ _id: string; count: number }>;
  monthlyApplications: Array<{ _id: string; count: number }>;
}
