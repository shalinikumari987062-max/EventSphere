import express from 'express';
import Event from '../models/Event.js';
import Club from '../models/Club.js';
import Registration from '../models/Registration.js';
import Notification from '../models/Notification.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { detectEventClash } from '../utils/clashDetector.js';

const router = express.Router();

// @route   GET /api/events
// @desc    Get all events with optional search, category, and sorting
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search, category, cost, sort, status } = req.query;
    const filter = {};

    const andConditions = [];

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      andConditions.push({
        $or: [
          { title: searchRegex },
          { venue: searchRegex },
          { clubName: searchRegex },
          { shortDescription: searchRegex },
          { tags: searchRegex }
        ]
      });
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (cost === 'free') {
      andConditions.push({ $or: [{ price: 0 }, { isFree: true }] });
    } else if (cost === 'paid') {
      filter.price = { $gt: 0 };
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    if (status) {
      filter.status = status;
    }

    let query = Event.find(filter);

    // Sorting
    if (sort === 'date-desc') {
      query = query.sort({ date: -1 });
    } else if (sort === 'popularity') {
      query = query.sort({ registeredCount: -1 });
    } else if (sort === 'seats') {
      // Handled in sort or default
      query = query.sort({ date: 1 });
    } else {
      // Default: date-asc
      query = query.sort({ date: 1 });
    }

    const events = await query.exec();

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/events/:id
// @desc    Get single event by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/events
// @desc    Create a new event with venue & date/time clash detection
// @access  Private (Admin or Club Head)
router.post('/', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const {
      title,
      category,
      clubId,
      clubName,
      date,
      endDate,
      time,
      venue,
      locationType,
      capacity,
      price,
      banner,
      shortDescription,
      description,
      tags,
      prizes,
      schedule,
      rules,
      coordinators
    } = req.body;

    if (!title || !date || !time || !venue) {
      return res.status(400).json({
        success: false,
        message: 'Please provide event title, date, time window, and venue'
      });
    }

    // --- VENUE & TIME CLASH DETECTION ---
    const clashCheck = await detectEventClash({
      venue,
      date,
      time,
      endDate
    });

    if (clashCheck.hasClash) {
      return res.status(409).json({
        success: false,
        clash: true,
        message: clashCheck.message,
        clashingEvent: clashCheck.clashingEvent
      });
    }

    // Resolve club name if only clubId was provided
    let finalClubName = clubName;
    if (!finalClubName && clubId) {
      const club = await Club.findById(clubId);
      if (club) finalClubName = club.name;
    }

    const parsedPrice = Number(price) || 0;

    const newEvent = await Event.create({
      title,
      category: category || 'Technical',
      clubId: clubId || null,
      clubName: finalClubName || 'Campus Directorate',
      date,
      endDate: endDate || date,
      time,
      venue,
      locationType: locationType || 'In-person',
      capacity: Number(capacity) || 200,
      registeredCount: 0,
      price: parsedPrice,
      isFree: parsedPrice === 0,
      banner: banner || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200',
      shortDescription: shortDescription || '',
      description: description || '',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t) => t.trim()) : []),
      prizes: prizes || [],
      schedule: schedule || [],
      rules: rules || [],
      coordinators: coordinators || [],
      createdBy: req.user._id
    });

    // Create a broadcast notification about the new event
    await Notification.create({
      recipient: null, // Broadcast to all students
      title: 'New Event Announced! 🚀',
      message: `${newEvent.title} has been scheduled for ${newEvent.date} at ${newEvent.venue}. Registrations are open!`,
      type: 'announcement',
      link: `/events/${newEvent._id}`,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      event: newEvent
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/events/:id
// @desc    Update an existing event with venue clash detection
// @access  Private (Admin or Club Head)
router.put('/:id', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Permission check for club_head: can only edit events for their club
    if (req.user.role === 'club_head') {
      if (
        event.clubId &&
        !req.user.clubHeadOf?.some((id) => id.toString() === event.clubId.toString())
      ) {
        return res.status(403).json({
          success: false,
          message: 'You are only authorized to edit events for your own society'
        });
      }
    }

    const { venue, date, time, endDate, price } = req.body;

    // Check clash if venue or date/time was changed
    if (venue || date || time) {
      const clashCheck = await detectEventClash({
        venue: venue || event.venue,
        date: date || event.date,
        time: time || event.time,
        endDate: endDate || event.endDate,
        excludeEventId: event._id
      });

      if (clashCheck.hasClash) {
        return res.status(409).json({
          success: false,
          clash: true,
          message: clashCheck.message,
          clashingEvent: clashCheck.clashingEvent
        });
      }
    }

    const updates = { ...req.body };
    if (price !== undefined) {
      const numPrice = Number(price);
      updates.price = numPrice;
      updates.isFree = numPrice === 0;
    }

    if (updates.tags && !Array.isArray(updates.tags)) {
      updates.tags = updates.tags.split(',').map((t) => t.trim());
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      event: updatedEvent
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event and remove all registrations
// @access  Private (Admin or Club Head)
router.delete('/:id', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Delete associated registrations
    await Registration.deleteMany({ eventId: event._id });

    await event.deleteOne();

    res.json({
      success: true,
      message: 'Event and associated registrations successfully removed'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
