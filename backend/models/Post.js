import mongoose from 'mongoose';

export const POST_CATEGORIES = [
  'Sports',
  'Hackathons',
  'Clubs',
  'Workshops',
  'Volunteering',
  'Project Teams',
  'Events',
  'Other',
];

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: POST_CATEGORIES,
        message: 'Invalid activity category',
      },
    },
    image: {
      type: String,
      default: '',
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
      trim: true,
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    hostel: {
      type: String,
      trim: true,
      default: '',
    },
    requiredParticipants: {
      type: Number,
      required: [true, 'Required participants count is required'],
      min: [1, 'At least 1 participant is required'],
      max: [500, 'Participant limit cannot exceed 500'],
    },
    registrationDeadline: {
      type: String,
      required: [true, 'Registration deadline is required'],
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'cancelled'],
      default: 'open',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ location: 1, hostel: 1 });
postSchema.index({ title: 'text', description: 'text', location: 'text', hostel: 'text' });

const Post = mongoose.model('Post', postSchema);
export default Post;
