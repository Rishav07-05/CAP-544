import mongoose from 'mongoose';

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const studentProjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [100, 'Project title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [500, 'Project description cannot exceed 500 characters'],
    },
    skills: {
      type: [String],
      default: [],
    },
    projectUrl: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: isValidHttpUrl,
        message: 'Project URL must start with http:// or https://',
      },
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: isValidHttpUrl,
        message: 'GitHub URL must start with http:// or https://',
      },
    },
  },
  {
    timestamps: true,
  }
);

const StudentProject = mongoose.model('StudentProject', studentProjectSchema);
export default StudentProject;
