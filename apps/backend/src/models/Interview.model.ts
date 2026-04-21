import mongoose, { Document, Schema } from 'mongoose';

interface IApplicant {
  user: mongoose.Types.ObjectId;
  resumeUrl: string;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: Date;
}

export interface IInterviewDocument extends Document {
  title: string;
  description?: string;
  interviewer: mongoose.Types.ObjectId;
  time: Date;
  duration: number;
  maxStudents: number;
  applicants: IApplicant[];
  status: 'upcoming' | 'live' | 'completed';
  livekitRoom?: string;
  createdAt: Date;
}

const applicantSchema = new Schema<IApplicant>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
  },
  appliedAt: { type: Date, default: Date.now },
});

const interviewSchema = new Schema<IInterviewDocument>(
  {
    title: {
      type: String,
      required: [true, 'Interview title is required'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    interviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    time: {
      type: Date,
      required: [true, 'Interview time is required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [15, 'Minimum duration is 15 minutes'],
      max: [180, 'Maximum duration is 180 minutes'],
    },
    maxStudents: {
      type: Number,
      required: true,
      min: [1, 'At least 1 student allowed'],
      max: [10, 'Maximum 10 students'],
      default: 1,
    },
    applicants: [applicantSchema],
    status: {
      type: String,
      enum: ['upcoming', 'live', 'completed'],
      default: 'upcoming',
    },
    livekitRoom: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ time: 1 });
interviewSchema.index({ status: 1 });

export const Interview = mongoose.model<IInterviewDocument>('Interview', interviewSchema);
