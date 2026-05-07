import { Request, Response } from 'express';
import { Internship } from '../models/Internship';
import { AuthRequest } from '../middleware/auth.middleware';
import { getRecommendations } from '../services/recommendation.service';

export const createInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const internship = await Internship.create({
      ...req.body,
      company: req.user?._id,
      status: 'pending',
    });

    res.status(201).json({ message: 'Internship created (pending approval)', internship });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create internship', error: error.message });
  }
};

export const getInternships = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      search, skills, type, location, page = '1', limit = '12', sort = '-createdAt',
    } = req.query;

    const query: any = { status: 'approved' };

    // Text search
    if (search) {
      query.$text = { $search: search as string };
    }

    // Filter by skills
    if (skills) {
      const skillsArray = (skills as string).split(',').map((s) => s.trim());
      query.skills = { $in: skillsArray };
    }

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [internships, total] = await Promise.all([
      Internship.find(query)
        .populate('company', 'companyProfile.companyName companyProfile.logo companyProfile.industry')
        .sort(sort as string)
        .skip(skip)
        .limit(limitNum),
      Internship.countDocuments(query),
    ]);

    res.json({
      internships,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch internships', error: error.message });
  }
};

export const getInternshipById = async (req: Request, res: Response): Promise<void> => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('company', 'companyProfile email');

    if (!internship) {
      res.status(404).json({ message: 'Internship not found' });
      return;
    }

    res.json({ internship });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch internship', error: error.message });
  }
};

export const updateInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const internship = await Internship.findOne({
      _id: req.params.id,
      company: req.user?._id,
    });

    if (!internship) {
      res.status(404).json({ message: 'Internship not found or unauthorized' });
      return;
    }

    Object.assign(internship, req.body);
    await internship.save();

    res.json({ message: 'Internship updated', internship });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update internship', error: error.message });
  }
};

export const deleteInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const internship = await Internship.findOneAndDelete({
      _id: req.params.id,
      company: req.user?._id,
    });

    if (!internship) {
      res.status(404).json({ message: 'Internship not found or unauthorized' });
      return;
    }

    res.json({ message: 'Internship deleted' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete internship', error: error.message });
  }
};

export const getRecommendedInternships = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'student') {
      res.status(403).json({ message: 'Only students can get recommendations' });
      return;
    }

    const internships = await Internship.find({ status: 'approved', deadline: { $gte: new Date() } })
      .populate('company', 'companyProfile.companyName companyProfile.logo companyProfile.industry');

    const recommendations = getRecommendations(req.user, internships as any, 10);

    res.json({
      recommendations: recommendations.map((r) => ({
        ...r.internship.toJSON(),
        matchScore: r.matchScore,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to get recommendations', error: error.message });
  }
};

export const getCompanyInternships = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const internships = await Internship.find({ company: req.user?._id }).sort('-createdAt');
    res.json({ internships });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch internships', error: error.message });
  }
};
