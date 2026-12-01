import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    status: {
      type: String,
      enum: ['registered', 'cancelled'],
      default: 'registered',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

registrationSchema.index({ user: 1, post: 1 }, { unique: true });
registrationSchema.index({ post: 1, status: 1 });

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
