import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true
    },
    eventTitle: {
      type: String,
      required: true
    },
    eventDate: {
      type: String
    },
    eventTime: {
      type: String
    },
    eventVenue: {
      type: String
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    studentRollNo: {
      type: String,
      required: true
    },
    studentName: {
      type: String,
      required: true
    },
    studentEmail: {
      type: String,
      required: true,
      lowercase: true
    },
    department: {
      type: String,
      default: 'General'
    },
    year: {
      type: String,
      default: '1st Year'
    },
    phone: {
      type: String,
      default: ''
    },
    registrationDate: {
      type: Date,
      default: Date.now
    },
    ticketType: {
      type: String,
      default: 'Standard Pass'
    },
    teamName: {
      type: String,
      default: null
    },
    teamMembers: [
      {
        type: String
      }
    ],
    checkedIn: {
      type: Boolean,
      default: false
    },
    checkedInAt: {
      type: Date,
      default: null
    },
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    qrPayload: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        return ret;
      }
    }
  }
);

// Prevent duplicate registrations for the same user and event
registrationSchema.index({ eventId: 1, studentEmail: 1 }, { unique: true });

export default mongoose.model('Registration', registrationSchema);
