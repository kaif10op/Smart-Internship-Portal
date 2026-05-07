import { Request, Response } from 'express';
import { User } from '../models/User';
import { Internship } from '../models/Internship';
import { Application } from '../models/Application';
import { AuthRequest } from '../middleware/auth.middleware';
import { notifyInternshipApproval } from '../services/notification.service';

export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, search, page = '1', limit = '20' } = req.query;
    const query: any = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { 'studentProfile.firstName': { $regex: search, $options: 'i' } },
        { 'studentProfile.lastName': { $regex: search, $options: 'i' } },
        { 'companyProfile.companyName': { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const [users, total] = await Promise.all([
      User.find(query).select('-password -refreshToken').sort('-createdAt').skip((pageNum - 1) * limitNum).limit(limitNum),
      User.countDocuments(query),
    ]);

    res.json({
      users,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

export const toggleUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user: user.toJSON() });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to toggle user status', error: error.message });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Clean up related data
    await Internship.deleteMany({ company: user._id });
    await Application.deleteMany({ student: user._id });

    res.json({ message: 'User and related data deleted' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
};

export const getAllInternships = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const query: any = {};

    if (status) query.status = status;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const [internships, total] = await Promise.all([
      Internship.find(query)
        .populate('company', 'companyProfile.companyName companyProfile.logo email')
        .sort('-createdAt')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Internship.countDocuments(query),
    ]);

    res.json({
      internships,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch internships', error: error.message });
  }
};

export const approveInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { approved } = req.body;
    const internship = await Internship.findById(req.params.id).populate('company', 'email companyProfile.companyName');

    if (!internship) {
      res.status(404).json({ message: 'Internship not found' });
      return;
    }

    internship.status = approved ? 'approved' : 'rejected';
    await internship.save();

    // Notify the company
    const company = internship.company as any;
    await notifyInternshipApproval(company.email, internship.title, approved);

    res.json({ message: `Internship ${approved ? 'approved' : 'rejected'}`, internship });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update internship status', error: error.message });
  }
};

export const getReports = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalStudents,
      totalCompanies,
      totalInternships,
      totalApplications,
      pendingInternships,
      applicationsByStatus,
      recentApplications,
      topSkills,
      monthlyApplications,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'company' }),
      Internship.countDocuments(),
      Application.countDocuments(),
      Internship.countDocuments({ status: 'pending' }),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.find().sort('-appliedAt').limit(10).populate('student', 'studentProfile.firstName studentProfile.lastName email').populate('internship', 'title'),
      Internship.aggregate([
        { $match: { status: 'approved' } },
        { $unwind: '$skills' },
        { $group: { _id: '$skills', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Application.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$appliedAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
    ]);

    res.json({
      overview: {
        totalStudents,
        totalCompanies,
        totalInternships,
        totalApplications,
        pendingInternships,
      },
      applicationsByStatus,
      recentApplications,
      topSkills,
      monthlyApplications,
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to generate reports', error: error.message });
  }
};
