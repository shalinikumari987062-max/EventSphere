import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide full name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide campus email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Please provide password'],
      minlength: 6
    },
    role: {
      type: String,
      enum: ['student', 'club_head', 'admin'],
      default: 'student'
    },
    studentId: {
      type: String,
      default: function () {
        return `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      }
    },
    department: {
      type: String,
      default: 'Computer Science & Engineering'
    },
    year: {
      type: String,
      default: '1st Year'
    },
    phone: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
    },
    bio: {
      type: String,
      default: 'Campus explorer and event attendee.'
    },
    clubHeadOf: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Club'
      }
    ],
    joinedClubs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Club'
      }
    ],
    bookmarkedEvents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event'
      }
    ]
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret.password;
        return ret;
      }
    }
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
