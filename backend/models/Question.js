import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      maxlength: [500, 'Question cannot exceed 500 characters'],
    },
    reply: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Reply cannot exceed 1000 characters'],
    },
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    repliedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

questionSchema.index({ post: 1, createdAt: -1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
