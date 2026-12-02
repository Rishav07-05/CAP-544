import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    registrationId: {
      type: String,
      required: [true, 'Registration ID is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'University email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
    },
    hostel: {
      type: String,
      required: [true, 'Hostel is required'],
      trim: true,
    },
    profileImage: {
      type: String,
      default: DEFAULT_AVATAR,
    },
    bio: {
      type: String,
      default: '',
      trim: true,
    },
    interests: {
      type: [String],
      default: ['Campus Events', 'Clubs'],
    },
    technicalSkills: {
      type: [String],
      default: [],
    },
    nonTechnicalSkills: {
      type: [String],
      default: [],
    },
    preferredCollaborationAreas: {
      type: [String],
      default: [],
    },
    preferredRoles: {
      type: [String],
      default: [],
    },
    lookingForTeammates: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    name: this.name,
    registrationId: this.registrationId || '',
    email: this.email,
    course: this.course,
    hostel: this.hostel,
    profileImage: this.profileImage,
    avatar: this.profileImage,
    bio: this.bio,
    interests: this.interests,
    technicalSkills: this.technicalSkills || [],
    nonTechnicalSkills: this.nonTechnicalSkills || [],
    preferredCollaborationAreas: this.preferredCollaborationAreas || [],
    preferredRoles: this.preferredRoles || [],
    lookingForTeammates: Boolean(this.lookingForTeammates),
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
