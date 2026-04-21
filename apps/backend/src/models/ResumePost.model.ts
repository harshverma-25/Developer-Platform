import mongoose, { Document, Schema } from 'mongoose';

interface IComment {
  user: mongoose.Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface IResumePostDocument extends Document {
  user: mongoose.Types.ObjectId;
  pdfUrl: string;
  pdfPublicId: string;
  caption?: string;
  atsScore?: number;
  aiFeedback?: string;
  aiKeywords?: string[];
  aiIssues?: string[];
  extractedText?: string;
  likes: mongoose.Types.ObjectId[];
  upvotes: mongoose.Types.ObjectId[];
  comments: IComment[];
  createdAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: [1000, 'Comment too long'] },
  },
  { timestamps: true }
);

const resumePostSchema = new Schema<IResumePostDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    pdfUrl: {
      type: String,
      required: [true, 'PDF URL is required'],
    },
    pdfPublicId: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      maxlength: [500, 'Caption cannot exceed 500 characters'],
      default: '',
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    aiFeedback: {
      type: String,
    },
    aiKeywords: {
      type: [String],
      default: [],
    },
    aiIssues: {
      type: [String],
      default: [],
    },
    extractedText: {
      type: String,
      select: false, // Don't return by default
    },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    upvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],
  },
  {
    timestamps: true,
  }
);

// Index for feed sorting
resumePostSchema.index({ createdAt: -1 });
resumePostSchema.index({ upvotes: -1 });

export const ResumePost = mongoose.model<IResumePostDocument>('ResumePost', resumePostSchema);
