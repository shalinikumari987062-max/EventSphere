import express from 'express';
import Event from '../models/Event.js';
import Club from '../models/Club.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { runSeed } from '../scripts/seed.js';

const router = express.Router();

// @route   GET /api/admin/stats
// @desc    Get administrative metrics
// @access  Private (Admin or Club Head)
router.get('/stats', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const totalEvents = await Event.countDocuments({ status: { $ne: 'Cancelled' } });
    const totalClubs = await Club.countDocuments();
    const totalRegistrations = await Registration.countDocuments();
    const checkedInCount = await Registration.countDocuments({ checkedIn: true });
    const totalUsers = await User.countDocuments();

    const allEvents = await Event.find({ status: { $ne: 'Cancelled' } }, 'capacity registeredCount');
    const totalCapacity = allEvents.reduce((acc, ev) => acc + (ev.capacity || 0), 0);
    const capacityRate = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;
    const checkInRate = totalRegistrations > 0 ? Math.round((checkedInCount / totalRegistrations) * 100) : 0;

    res.json({
      success: true,
      stats: {
        totalEvents,
        totalClubs,
        totalRegistrations,
        checkedInCount,
        checkInRate,
        totalCapacity,
        capacityRate,
        totalUsers
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/admin/reset-data
// @desc    Re-seed database with default realistic mock data
// @access  Private (Admin only)
router.post('/reset-data', protect, authorize('admin'), async (req, res, next) => {
  try {
    await runSeed();
    res.json({
      success: true,
      message: 'Database successfully re-seeded with realistic demo data'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
