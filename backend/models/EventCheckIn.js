import mongoose from 'mongoose';

const eventCheckInSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    checkedInAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

eventCheckInSchema.index({ post: 1, user: 1 }, { unique: true });

const EventCheckIn = mongoose.model('EventCheckIn', eventCheckInSchema);
export default EventCheckIn;
