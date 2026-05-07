import { Response, Request } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { User } from '../models/User';
import { Internship } from '../models/Internship';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ user: user.toJSON() });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to get profile', error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const updates = req.body;

    if (user.role === 'student' && updates.studentProfile) {
      const existing = user.studentProfile ? JSON.parse(JSON.stringify(user.studentProfile)) : {};
      user.studentProfile = { ...existing, ...updates.studentProfile } as any;
    } else if (user.role === 'company' && updates.companyProfile) {
      const existing = user.companyProfile ? JSON.parse(JSON.stringify(user.companyProfile)) : {};
      user.companyProfile = { ...existing, ...updates.companyProfile } as any;
    }

    await user.save();
    res.json({ message: 'Profile updated', user: user.toJSON() });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ user });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to get user', error: error.message });
  }
};

export const uploadResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user || user.role !== 'student') {
      res.status(400).json({ message: 'Only students can upload resumes' });
      return;
    }

    const { resumeUrl, resumeText } = req.body;

    if (!user.studentProfile) {
      res.status(400).json({ message: 'Student profile not found' });
      return;
    }

    user.studentProfile.resumeUrl = resumeUrl || user.studentProfile.resumeUrl;
    user.studentProfile.resumeText = resumeText || user.studentProfile.resumeText;

    await user.save();
    res.json({ message: 'Resume uploaded successfully', user: user.toJSON() });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to upload resume', error: error.message });
  }
};

export const toggleSaveInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const { internshipId } = req.body;
    
    // Initialize array if undefined
    if (!user.savedInternships) user.savedInternships = [];

    const index = user.savedInternships.indexOf(internshipId);
    let isSaved = false;

    if (index === -1) {
      user.savedInternships.push(internshipId);
      isSaved = true;
    } else {
      user.savedInternships.splice(index, 1);
    }

    await user.save();
    res.json({ message: isSaved ? 'Internship saved' : 'Internship removed from saved', isSaved });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to toggle save state', error: error.message });
  }
};

export const getCompanyProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const companyId = req.params.id;
    const company = await User.findOne({ _id: companyId, role: 'company' }).select('-password -savedInternships -refreshToken');
    
    if (!company) {
      res.status(404).json({ message: 'Company not found' });
      return;
    }

    const activeInternships = await Internship.find({ company: companyId, status: 'approved' }).sort('-createdAt');

    res.json({
      company: {
        _id: company._id,
        email: company.email,
        profile: company.companyProfile
      },
      internships: activeInternships
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch company profile', error: error.message });
  }
};

export const getResumeReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user || !user.studentProfile) {
      res.status(404).json({ message: 'User or profile not found' });
      return;
    }

    const { resumeText, skills } = user.studentProfile;
    
    // Simulated AI Processing Delay to make it feel real
    await new Promise(resolve => setTimeout(resolve, 2000));

    if (!resumeText || resumeText.length < 50) {
      res.json({
        score: 30,
        tips: [
          'Your resume is too short or missing entirely.',
          'Please upload a detailed resume or paste your resume text to get meaningful AI feedback.',
          'Make sure to include your education, projects, and work experience.'
        ]
      });
      return;
    }

    const tips = [];
    let score = 70;

    // Simulated "AI" analysis based on actual data
    if (!resumeText.toLowerCase().includes('project')) {
      tips.push('Add a dedicated "Projects" section to showcase your practical experience. Companies love seeing what you\'ve built.');
      score -= 10;
    }
    
    if (skills && skills.length > 0) {
      const missingSkills = skills.filter(skill => !resumeText.toLowerCase().includes(skill.toLowerCase()));
      if (missingSkills.length > 0) {
        tips.push(`Your profile lists skills like ${missingSkills.slice(0, 3).join(', ')}, but they aren't clearly mentioned in your resume text. Ensure your resume highlights them!`);
        score -= 5;
      } else {
        tips.push('Great job matching your profile skills with your resume content!');
        score += 10;
      }
    }

    if (!resumeText.match(/\d/)) {
      tips.push('Your resume lacks quantifiable metrics. Try to include numbers (e.g., "Increased efficiency by 20%" or "Led a team of 5").');
    } else {
      score += 10;
      tips.push('Excellent use of numbers and metrics to quantify your achievements.');
    }

    if (resumeText.length > 3000) {
      tips.push('Your resume might be too long. Try to condense it to one or two pages focused on the most relevant experiences.');
      score -= 5;
    }

    res.json({
      score: Math.min(score, 100),
      tips
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to generate resume review', error: error.message });
  }
};
