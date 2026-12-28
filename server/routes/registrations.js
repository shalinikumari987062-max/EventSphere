import express from 'express';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/registrations
// @desc    Register current student for an event
// @access  Private (Students or any authenticated user)
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      eventId,
      name,
      email,
      studentId,
      department,
      year,
      phone,
      ticketType,
      teamName,
      teamMembers
    } = req.body;

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Event ID is required for registration'
      });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event does not exist'
      });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Registration is full. Maximum event capacity reached.'
      });
    }

    const attendeeEmail = (email || req.user.email).toLowerCase().trim();

    // Check if already registered
    const existingReg = await Registration.findOne({
      eventId: event._id,
      studentEmail: attendeeEmail
    });

    if (existingReg) {
      return res.status(400).json({
        success: false,
        message: 'You have already registered for this event. Your QR ticket is in your profile.',
        ticket: existingReg
      });
    }

    // Generate unique Ticket ID
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `ES-2026-${randomSuffix}`;

    const qrPayload = `eventsphere://ticket/${ticketId}/${event._id}/${encodeURIComponent(attendeeEmail)}`;

    const registration = await Registration.create({
      ticketId,
      eventId: event._id,
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventVenue: event.venue,
      studentId: req.user._id,
      studentRollNo: studentId || req.user.studentId || 'STU-2026-0001',
      studentName: name || req.user.name,
      studentEmail: attendeeEmail,
      department: department || req.user.department || 'General',
      year: year || req.user.year || '1st Year',
      phone: phone || req.user.phone || '',
      ticketType: ticketType || (event.price > 0 ? 'VIP Pass' : 'Standard Pass'),
      teamName: teamName || null,
      teamMembers: Array.isArray(teamMembers) ? teamMembers : [],
      checkedIn: false,
      qrPayload
    });

    // Increment event registeredCount
    event.registeredCount = (event.registeredCount || 0) + 1;
    await event.save();

    // Dispatch confirmation notification to student
    await Notification.create({
      recipient: req.user._id,
      title: 'Registration Confirmed! 🎟️',
      message: `You're officially registered for ${event.title}! Your verifiable QR ticket #${ticketId} is ready.`,
      type: 'success',
      link: '/profile?tab=tickets',
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      ticket: registration
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/registrations/my
// @desc    Get all registrations/tickets for currently logged-in user
// @access  Private
router.get('/my', protect, async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      $or: [
        { studentId: req.user._id },
        { studentEmail: req.user.email.toLowerCase() }
      ]
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/registrations/all
// @desc    Get all registrations across all campus events
// @access  Private (Admin or Club Head)
router.get('/all', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const { eventId, status, search } = req.query;
    const filter = {};

    if (eventId && eventId !== 'all') {
      filter.eventId = eventId;
    }

    if (status === 'checked-in') {
      filter.checkedIn = true;
    } else if (status === 'pending') {
      filter.checkedIn = false;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { studentName: regex },
        { studentEmail: regex },
        { studentRollNo: regex },
        { ticketId: regex },
        { eventTitle: regex }
      ];
    }

    const registrations = await Registration.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/registrations/event/:eventId
// @desc    Get all registered students for a specific event
// @access  Private (Admin or Club Head)
router.get('/event/:eventId', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      eventId: req.params.eventId
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/registrations/:id/checkin
// @desc    Toggle turnstile attendance check-in status
// @access  Private (Admin or Club Head)
router.put('/:id/checkin', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Ticket registration not found'
      });
    }

    const newStatus = !registration.checkedIn;
    registration.checkedIn = newStatus;
    registration.checkedInAt = newStatus ? new Date() : null;
    registration.checkedInBy = newStatus ? req.user._id : null;

    await registration.save();

    // If checked in, send attendance receipt notification
    if (newStatus) {
      await Notification.create({
        recipient: registration.studentId,
        title: 'Checked In Successfully! ✅',
        message: `Your attendance for "${registration.eventTitle}" was verified at the venue gate. Enjoy the event!`,
        type: 'success',
        link: '/profile?tab=tickets',
        createdBy: req.user._id
      });
    }

    res.json({
      success: true,
      checkedIn: registration.checkedIn,
      registration
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/registrations/verify-qr
// @desc    Scan and verify QR code ticket payload or ticket ID
// @access  Private (Admin or Club Head)
router.post('/verify-qr', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const { qrPayload, ticketId, autoCheckIn = false } = req.body;

    if (!qrPayload && !ticketId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either a QR payload or ticket ID to verify'
      });
    }

    // Try finding by exact ticketId or qrPayload
    let query = {};
    if (ticketId) {
      query.ticketId = ticketId.trim();
    } else {
      query.$or = [{ qrPayload: qrPayload.trim() }, { ticketId: qrPayload.trim() }];
    }

    const registration = await Registration.findOne(query).populate('eventId', 'title date time venue status');

    if (!registration) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: 'Invalid Ticket: No matching registration found in database'
      });
    }

    let statusUpdated = false;
    if (autoCheckIn && !registration.checkedIn) {
      registration.checkedIn = true;
      registration.checkedInAt = new Date();
      registration.checkedInBy = req.user._id;
      await registration.save();
      statusUpdated = true;
    }

    res.json({
      success: true,
      verified: true,
      alreadyCheckedIn: registration.checkedIn && !statusUpdated,
      checkedInNow: statusUpdated,
      attendee: {
        ticketId: registration.ticketId,
        studentName: registration.studentName,
        studentEmail: registration.studentEmail,
        studentRollNo: registration.studentRollNo,
        department: registration.department,
        year: registration.year,
        ticketType: registration.ticketType,
        teamName: registration.teamName,
        eventTitle: registration.eventTitle,
        eventVenue: registration.eventVenue,
        eventDate: registration.eventDate,
        checkedIn: registration.checkedIn,
        checkedInAt: registration.checkedInAt
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
