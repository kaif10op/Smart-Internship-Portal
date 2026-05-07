import { Response } from 'express';
import { Application } from '../models/Application';
import { Internship } from '../models/Internship';
import { User } from '../models/User';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth.middleware';
import { calculateMatchScore } from '../services/recommendation.service';
import { scoreResume } from '../services/resume.service';
import { notifyApplicationSubmitted, notifyApplicationStatusChanged } from '../services/notification.service';

export const applyForInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { internshipId, coverLetter } = req.body;

    // Check if internship exists and is approved
    const internship = await Internship.findById(internshipId).populate('company', 'email companyProfile.companyName');
    if (!internship || internship.status !== 'approved') {
      res.status(404).json({ message: 'Internship not found or not available' });
      return;
    }

    // Check deadline
    if (internship.deadline && new Date(internship.deadline) < new Date()) {
      res.status(400).json({ message: 'Application deadline has passed' });
      return;
    }

    // Check for existing application
    const existingApp = await Application.findOne({
      student: req.user?._id,
      internship: internshipId,
    });
    if (existingApp) {
      res.status(409).json({ message: 'You have already applied for this internship' });
      return;
    }

    // Calculate AI scores
    const studentSkills = req.user?.studentProfile?.skills || [];
    const matchScore = calculateMatchScore(studentSkills, internship.skills);

    const resumeText = req.user?.studentProfile?.resumeText || '';
    const resumeAnalysis = scoreResume(resumeText, internship.skills);

    // Create application
    const application = await Application.create({
      student: req.user?._id,
      internship: internshipId,
      coverLetter,
      resumeUrl: req.user?.studentProfile?.resumeUrl || '',
      matchScore,
      resumeScore: resumeAnalysis.totalScore,
    });

    // Update internship applications count
    internship.applicationsCount += 1;
    await internship.save();

    // Send notification to company
    const companyUser = internship.company as any;
    const studentName = `${req.user?.studentProfile?.firstName || ''} ${req.user?.studentProfile?.lastName || ''}`.trim() || req.user?.email || '';
    await notifyApplicationSubmitted(companyUser.email, studentName, internship.title);
    
    // In-app notification
    await Notification.create({
      recipient: companyUser._id,
      title: 'New Application',
      message: `${studentName} applied for ${internship.title}`,
      type: 'new_application',
      link: `/company/applicants?internship=${internshipId}`
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
      scores: { matchScore, resumeScore: resumeAnalysis.totalScore, suggestions: resumeAnalysis.suggestions },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to apply', error: error.message });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const applications = await Application.find({ student: req.user?._id })
      .populate({
        path: 'internship',
        populate: { path: 'company', select: 'companyProfile.companyName companyProfile.logo' },
      })
      .sort('-appliedAt');

    res.json({ applications });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch applications', error: error.message });
  }
};

export const getApplicantsForInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Verify the internship belongs to the company
    const internship = await Internship.findOne({
      _id: req.params.internshipId,
      company: req.user?._id,
    });

    if (!internship) {
      res.status(404).json({ message: 'Internship not found or unauthorized' });
      return;
    }

    const { skills, status, sort = '-matchScore' } = req.query;
    const query: any = { internship: req.params.internshipId };

    if (status) query.status = status;

    let applications = await Application.find(query)
      .populate('student', 'email studentProfile')
      .sort(sort as string);

    // Filter by skills if specified
    if (skills) {
      const filterSkills = (skills as string).split(',').map((s) => s.trim().toLowerCase());
      applications = applications.filter((app: any) => {
        const studentSkills = (app.student?.studentProfile?.skills || []).map((s: string) => s.toLowerCase());
        return filterSkills.some((fs) => studentSkills.includes(fs));
      });
    }

    res.json({ applications, internship });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch applicants', error: error.message });
  }
};

export const updateApplicationStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, companyNotes, interviewDate, interviewLink } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('internship')
      .populate('student', 'email studentProfile');

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    // Verify company owns the internship
    const internship = application.internship as any;
    if (internship.company.toString() !== req.user?._id?.toString()) {
      res.status(403).json({ message: 'Unauthorized' });
      return;
    }

    application.status = status;
    if (companyNotes) application.companyNotes = companyNotes;
    if (interviewDate) application.interviewDate = interviewDate;
    if (interviewLink) application.interviewLink = interviewLink;
    await application.save();

    // Send notification to student
    const student = application.student as any;
    await notifyApplicationStatusChanged(student.email, internship.title, status);
    
    // In-app notification
    let message = `Your application for ${internship.title} is now ${status}`;
    if (status === 'interview_scheduled' && interviewDate) {
      message = `An interview has been scheduled for your application to ${internship.title} on ${new Date(interviewDate).toLocaleString()}`;
    }

    await Notification.create({
      recipient: student._id,
      title: status === 'interview_scheduled' ? 'Interview Scheduled' : 'Application Status Updated',
      message,
      type: 'application_status',
      link: '/student/applications'
    });

    res.json({ message: 'Application status updated', application });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('student', 'email studentProfile')
      .populate({
        path: 'internship',
        populate: { path: 'company', select: 'companyProfile' },
      });

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    res.json({ application });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to get application', error: error.message });
  }
};
