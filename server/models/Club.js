import mongoose from 'mongoose';

const clubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide club name'],
      trim: true
    },
    shortName: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: true,
      default: 'Club'
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    lead: {
      type: String,
      default: 'Student Coordinator',
      trim: true
    },
    leadEmail: {
      type: String,
      default: '',
      trim: true
    },
    leadUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    memberCount: {
      type: Number,
      default: 1
    },
    established: {
      type: String,
      default: () => `${new Date().getFullYear()}`
    },
    logo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=300'
    },
    banner: {
      type: String,
      default: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200'
    },
    tagline: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    meetingSchedule: {
      type: String,
      default: 'Wednesdays at 5:00 PM'
    },
    facultyAdvisor: {
      type: String,
      default: 'Campus Affairs Directorate',
      trim: true
    },
    website: {
      type: String,
      default: '',
      trim: true
    },
    socials: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      instagram: { type: String, default: '' },
      discord: { type: String, default: '' },
      twitter: { type: String, default: '' }
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    qrCode: {
      type: String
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

// Enforce case-insensitive uniqueness on name
clubSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.model('Club', clubSchema);
