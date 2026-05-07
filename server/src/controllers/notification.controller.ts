import { Request, Response } from 'express';
import Notification from '../models/Notification';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const notifications = await Notification.find({ recipient: req.user?._id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(notifications);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch notifications', error: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (id === 'all') {
      await Notification.updateMany({ recipient: req.user?._id, isRead: false }, { isRead: true });
    } else {
      await Notification.findOneAndUpdate({ _id: id, recipient: req.user?._id }, { isRead: true });
    }
    
    res.json({ message: 'Marked as read' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update notification', error: error.message });
  }
};
