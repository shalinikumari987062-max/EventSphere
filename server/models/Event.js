import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide event title'],
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ['Technical', 'Cultural', 'Sports', 'Gaming', 'Business', 'Workshop', 'Literary'],
      default: 'Technical'
    },
    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Club'
    },
    clubName: {
      type: String,
      required: true
    },
    date: {
      type: String,
      required: [true, 'Please provide event date (YYYY-MM-DD)']
    },
    endDate: {
      type: String
    },
    time: {
      type: String,
      required: [true, 'Please provide event time window (e.g. 09:00 AM - 05:00 PM)']
    },
    venue: {
      type: String,
      required: [true, 'Please provide venue location'],
      trim: true
    },
    locationType: {
      type: String,
      enum: ['In-person', 'Virtual / Online', 'Hybrid'],
      default: 'In-person'
    },
    capacity: {
      type: Number,
      required: [true, 'Please provide max capacity'],
      min: 1,
      default: 200
    },
    registeredCount: {
      type: Number,
      default: 0
    },
    price: {
      type: Number,
      default: 0
    },
    isFree: {
      type: Boolean,
      default: true
    },
    banner: {
      type: String,
      default: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200'
    },
    shortDescription: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    tags: [
      {
        type: String
      }
    ],
    prizes: [
      {
        rank: String,
        reward: String,
        icon: String
      }
    ],
    schedule: [
      {
        time: String,
        item: String
      }
    ],
    rules: [
      {
        type: String
      }
    ],
    coordinators: [
      {
        name: String,
        phone: String,
        email: String
      }
    ],
    featured: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Upcoming'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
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

// Helpful compound index for fast clash detection queries
eventSchema.index({ venue: 1, date: 1 });

export default mongoose.model('Event', eventSchema);
