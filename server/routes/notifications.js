import express from 'express';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user's personal notifications and campus announcements
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [{ recipient: req.user._id }, { recipient: null }]
    })
      .sort({ createdAt: -1 })
      .limit(50);

    // Map read state for global broadcasts (readBy array)
    const mapped = notifications.map((n) => {
      const json = n.toJSON();
      if (!n.recipient) {
        // Global broadcast
        json.read = n.readBy?.some(
          (uId) => uId.toString() === req.user._id.toString()
        );
      }
      return json;
    });

    res.json({
      success: true,
      count: mapped.length,
      notifications: mapped
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark a notification as read
// @access  Private
router.put('/:id/read', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    if (notification.recipient) {
      notification.read = true;
    } else {
      // Global broadcast
      if (!notification.readBy) notification.readBy = [];
      const alreadyMarked = notification.readBy.some(
        (id) => id.toString() === req.user._id.toString()
      );
      if (!alreadyMarked) {
        notification.readBy.push(req.user._id);
      }
    }

    await notification.save();

    res.json({
      success: true,
      notification
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all user notifications as read
// @access  Private
router.put('/read-all', protect, async (req, res, next) => {
  try {
    // 1. Mark personal notifications
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );

    // 2. Mark broadcast notifications
    await Notification.updateMany(
      { recipient: null, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete a notification
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.deleteOne();

    res.json({
      success: true,
      message: 'Notification removed'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/notifications/broadcast
// @desc    Send a campus-wide alert or club announcement
// @access  Private (Admin or Club Head)
router.post('/broadcast', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const { title, message, type, link } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide announcement title and message'
      });
    }

    const notification = await Notification.create({
      recipient: null,
      title,
      message,
      type: type || 'announcement',
      link: link || null,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      notification
    });
  } catch (error) {
    next(error);
  }
});

export default router;
