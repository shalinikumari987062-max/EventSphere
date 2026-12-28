import express from 'express';
import Club from '../models/Club.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/clubs
// @desc    Get all clubs with optional search & category
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search, category, includeInactive, status } = req.query;
    const filter = {};

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortName: regex },
        { lead: regex },
        { tagline: regex },
        { description: regex }
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    } else if (includeInactive !== 'true' && req.user?.role !== 'admin') {
      // By default public students see active clubs
      filter.status = { $ne: 'inactive' };
    }

    const clubs = await Club.find(filter).sort({ createdAt: -1, memberCount: -1 });

    // If user is logged in, attach joined flag
    let clubsWithJoined = clubs.map((c) => {
      const json = c.toJSON();
      if (req.user) {
        json.joined = req.user.joinedClubs?.some(
          (clubId) => clubId.toString() === c._id.toString()
        );
      } else {
        json.joined = false;
      }
      return json;
    });

    res.json({
      success: true,
      count: clubsWithJoined.length,
      clubs: clubsWithJoined
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/clubs/:id
// @desc    Get single club details with its upcoming events
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    // Get events hosted by this club
    const hostedEvents = await Event.find({
      $or: [{ clubId: club._id }, { clubName: club.name }]
    }).sort({ date: 1 });

    const json = club.toJSON();
    if (req.user) {
      json.joined = req.user.joinedClubs?.some(
        (clubId) => clubId.toString() === club._id.toString()
      );
    }

    res.json({
      success: true,
      club: json,
      events: hostedEvents
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/clubs
// @desc    Create new club or society
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const {
      name,
      shortName,
      category,
      lead,
      clubHead,
      studentCoordinator,
      leadEmail,
      contactEmail,
      contactDetails,
      contact,
      website,
      leadUserId,
      memberCount,
      established,
      logo,
      banner,
      tagline,
      description,
      meetingSchedule,
      facultyAdvisor,
      facultyCoordinator,
      status,
      socials
    } = req.body;

    const clubName = name?.trim();
    if (!clubName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a Club or Society Name'
      });
    }

    // Check if club/society name already exists (case-insensitive)
    const escapedName = clubName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await Club.findOne({ name: { $regex: new RegExp(`^${escapedName}$`, 'i') } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A club or society named "${clubName}" already exists. Please choose a unique name.`
      });
    }

    const clubLead = (lead || studentCoordinator || clubHead)?.trim() || 'Student Coordinator';
    const clubEmail = (leadEmail || contactEmail || contactDetails || contact)?.trim() || '';
    const clubFaculty = (facultyCoordinator || facultyAdvisor)?.trim() || 'Campus Affairs Directorate';
    const clubCategory = category?.trim() || 'Club';
    const clubStatus = status === 'inactive' ? 'inactive' : 'active';
    const clubDesc = description?.trim() || tagline?.trim() || '';
    const clubWebsite = (website || socials?.website)?.trim() || '';

    const club = await Club.create({
      name: clubName,
      shortName: shortName?.trim() || clubName,
      category: clubCategory,
      status: clubStatus,
      lead: clubLead,
      leadEmail: clubEmail,
      leadUserId: leadUserId || null,
      memberCount: Number(memberCount) || 1,
      established: established || `${new Date().getFullYear()}`,
      logo: logo?.trim() || 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=300',
      banner: banner?.trim() || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200',
      tagline: tagline || clubDesc,
      description: clubDesc,
      meetingSchedule: meetingSchedule || 'Wednesdays at 5:00 PM',
      facultyAdvisor: clubFaculty,
      website: clubWebsite,
      socials: {
        ...(socials || {}),
        website: clubWebsite
      },
      qrCode: `eventsphere://club/${encodeURIComponent(clubName.toLowerCase().replace(/\s+/g, '-'))}`
    });

    res.status(201).json({
      success: true,
      message: `${club.category} "${club.name}" created successfully.`,
      club
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/clubs/:id/status
// @desc    Change Active/Inactive status of a club
// @access  Private (Admin only)
router.put('/:id/status', protect, authorize('admin'), async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ success: false, message: 'Club not found' });
    }
    const newStatus = req.body.status || (club.status === 'active' ? 'inactive' : 'active');
    club.status = newStatus;
    await club.save();
    res.json({
      success: true,
      message: `Club status updated to ${newStatus}.`,
      status: club.status,
      club
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/clubs/:id
// @desc    Update club details
// @access  Private (Admin or Club Head)
router.put('/:id', protect, authorize('admin', 'club_head'), async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    // If club_head, verify they are lead of this club
    if (req.user.role === 'club_head') {
      const isLead =
        club.leadUserId?.toString() === req.user._id.toString() ||
        req.user.clubHeadOf?.some((id) => id.toString() === club._id.toString());
      if (!isLead) {
        return res.status(403).json({
          success: false,
          message: 'You are only authorized to edit your assigned club'
        });
      }
    }

    const updateData = { ...req.body };
    if (updateData.studentCoordinator) updateData.lead = updateData.studentCoordinator;
    if (updateData.clubHead) updateData.lead = updateData.clubHead;
    if (updateData.contactDetails) updateData.leadEmail = updateData.contactDetails;
    if (updateData.contactEmail) updateData.leadEmail = updateData.contactEmail;
    if (updateData.facultyCoordinator) updateData.facultyAdvisor = updateData.facultyCoordinator;
    if (updateData.name && !updateData.shortName) updateData.shortName = updateData.name;

    if (updateData.name) {
      const escapedName = updateData.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const existing = await Club.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: new RegExp(`^${escapedName}$`, 'i') }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A club or society named "${updateData.name.trim()}" already exists. Please choose a unique name.`
        });
      }
    }

    const updatedClub = await Club.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: `"${updatedClub.name}" updated successfully.`,
      club: updatedClub
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/clubs/:id
// @desc    Delete a club
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    await club.deleteOne();

    res.json({
      success: true,
      message: 'Club successfully deleted'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/clubs/:id/join
// @desc    Join a campus club (prevents duplicate membership)
// @access  Private (Authenticated students)
router.post('/:id/join', protect, async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    const user = await User.findById(req.user._id);
    const userIdStr = user._id.toString();
    const clubIdStr = club._id.toString();

    const isMember =
      user.joinedClubs?.some((cId) => cId.toString() === clubIdStr) ||
      club.members?.some((mId) => mId.toString() === userIdStr);

    if (isMember) {
      return res.status(400).json({
        success: false,
        message: `You are already an enrolled member of ${club.name}. Duplicate membership is prevented.`,
        alreadyMember: true,
        joined: true,
        memberCount: club.memberCount
      });
    }

    // Save membership
    user.joinedClubs = user.joinedClubs || [];
    user.joinedClubs.push(club._id);

    club.members = club.members || [];
    club.members.push(user._id);
    club.memberCount = (club.memberCount || 0) + 1;

    await user.save();
    await club.save();

    res.json({
      success: true,
      message: `Successfully joined ${club.name}! Welcome to the club community.`,
      joined: true,
      memberCount: club.memberCount
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/clubs/:id/leave
// @desc    Leave a campus club
// @access  Private (Authenticated students)
router.post('/:id/leave', protect, async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    const user = await User.findById(req.user._id);
    const userIdStr = user._id.toString();
    const clubIdStr = club._id.toString();

    user.joinedClubs = (user.joinedClubs || []).filter(
      (cId) => cId.toString() !== clubIdStr
    );
    club.members = (club.members || []).filter(
      (mId) => mId.toString() !== userIdStr
    );
    club.memberCount = Math.max(0, (club.memberCount || 1) - 1);

    await user.save();
    await club.save();

    res.json({
      success: true,
      message: `You have left ${club.name}.`,
      joined: false,
      memberCount: club.memberCount
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/clubs/:id/toggle-join
// @desc    Join or leave a campus club
// @access  Private (Any authenticated student)
router.post('/:id/toggle-join', protect, async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    const user = await User.findById(req.user._id);

    const isMember = user.joinedClubs.some(
      (cId) => cId.toString() === club._id.toString()
    );

    let joinedNow = false;

    if (isMember) {
      // Leave club
      user.joinedClubs = user.joinedClubs.filter(
        (cId) => cId.toString() !== club._id.toString()
      );
      club.members = club.members.filter(
        (mId) => mId.toString() !== user._id.toString()
      );
      club.memberCount = Math.max(0, club.memberCount - 1);
      joinedNow = false;
    } else {
      // Join club
      user.joinedClubs.push(club._id);
      club.members.push(user._id);
      club.memberCount = (club.memberCount || 0) + 1;
      joinedNow = true;
    }

    await user.save();
    await club.save();

    res.json({
      success: true,
      joined: joinedNow,
      memberCount: club.memberCount,
      message: joinedNow ? `Successfully joined ${club.name}!` : `You have left ${club.name}.`
    });
  } catch (error) {
    next(error);
  }
});

export default router;
