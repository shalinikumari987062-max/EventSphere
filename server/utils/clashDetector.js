import Event from '../models/Event.js';

/**
 * Helper to convert time strings like "10:00 AM", "04:30 PM", "14:00" to minutes from midnight
 */
function parseTimeToMinutes(timeStr) {
  if (!timeStr) return null;
  const cleaned = timeStr.trim().toUpperCase();

  // Match formats like "10:30 AM", "09:00 PM", "10:00", "14:30"
  const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridian = match[3];

  if (meridian === 'PM' && hours < 12) hours += 12;
  if (meridian === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Helper to parse a time range string like "09:00 AM - 05:00 PM" into [startMinutes, endMinutes]
 */
function parseTimeRange(timeRangeStr) {
  if (!timeRangeStr) return null;
  const parts = timeRangeStr.split('-').map((p) => p.trim());
  if (parts.length !== 2) return null;

  const start = parseTimeToMinutes(parts[0]);
  const end = parseTimeToMinutes(parts[1]);

  if (start !== null && end !== null) {
    return [start, end];
  }
  return null;
}

/**
 * Checks if two time windows [start1, end1] and [start2, end2] overlap
 */
function isTimeOverlapping(range1, range2) {
  if (!range1 || !range2) {
    // If exact time parsing fails, assume clash on same date & venue for safety
    return true;
  }
  const [start1, end1] = range1;
  const [start2, end2] = range2;
  // Overlap condition: start1 < end2 && start2 < end1
  return start1 < end2 && start2 < end1;
}

/**
 * Detects if a proposed event clashes with any existing event at the same venue and date/time.
 *
 * @param {Object} eventData - { venue, date, time, endDate, excludeEventId }
 * @returns {Promise<{ hasClash: boolean, clashingEvent?: Object, message?: string }>}
 */
export async function detectEventClash({ venue, date, time, endDate, excludeEventId = null }) {
  if (!venue || !date) {
    return { hasClash: false };
  }

  // Find other events that are active at the same venue on the same date
  const query = {
    venue: new RegExp(`^${venue.trim()}$`, 'i'),
    status: { $ne: 'Cancelled' },
    $or: [
      { date: date },
      { endDate: { $exists: true, $gte: date } }
    ]
  };

  if (excludeEventId) {
    query._id = { $ne: excludeEventId };
  }

  const existingEvents = await Event.find(query);

  if (!existingEvents || existingEvents.length === 0) {
    return { hasClash: false };
  }

  const targetRange = parseTimeRange(time);

  for (const existing of existingEvents) {
    // Check if dates overlap
    const existingDate = existing.date;
    const sameDate = existingDate === date;

    if (sameDate) {
      const existingRange = parseTimeRange(existing.time);

      if (isTimeOverlapping(targetRange, existingRange)) {
        return {
          hasClash: true,
          clashingEvent: {
            id: existing._id.toString(),
            title: existing.title,
            venue: existing.venue,
            date: existing.date,
            time: existing.time,
            clubName: existing.clubName
          },
          message: `Venue clash detected: "${venue}" is already booked for "${existing.title}" (${existing.time}) on ${existing.date}.`
        };
      }
    }
  }

  return { hasClash: false };
}
