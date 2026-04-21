import { Router, Request, Response } from 'express';
import { ResumePost } from '../models/ResumePost.model';
import { protect } from '../middleware/auth.middleware';
import { uploadResume } from '../config/cloudinary';
import { analyzeResume } from '../services/gemini.service';
import pdfParse from 'pdf-parse';
import { body, validationResult } from 'express-validator';

const router = Router();

// ─── POST /api/resume/upload ───────────────────────────────────────────────────
router.post(
  '/upload',
  protect,
  uploadResume.single('resume'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, error: 'No PDF file uploaded' });
        return;
      }

      const { caption } = req.body;
      const file = req.file as Express.Multer.File & {
        path: string;
        filename: string;
      };

      // Extract text from PDF for AI analysis
      let extractedText = '';
      let atsScore: number | undefined;
      let aiFeedback: string | undefined;
      let aiKeywords: string[] = [];
      let aiIssues: string[] = [];

      try {
        // pdf-parse needs buffer - fetch from cloudinary or use buffer
        if ((req.file as any).buffer) {
          const pdfData = await pdfParse((req.file as any).buffer);
          extractedText = pdfData.text;
        }

        if (extractedText && process.env.GEMINI_API_KEY) {
          const analysis = await analyzeResume(extractedText);
          atsScore = analysis.atsScore;
          aiFeedback = analysis.feedback;
          aiKeywords = analysis.keywords;
          aiIssues = analysis.issues;
        }
      } catch (aiError) {
        console.warn('AI analysis failed, continuing without it:', aiError);
      }

      const post = await ResumePost.create({
        user: req.user!.userId,
        pdfUrl: file.path || (file as any).secure_url,
        pdfPublicId: file.filename || (file as any).public_id,
        caption,
        extractedText,
        atsScore,
        aiFeedback,
        aiKeywords,
        aiIssues,
      });

      const populated = await post.populate('user', 'name email avatar role');

      res.status(201).json({
        success: true,
        data: populated,
        message: 'Resume uploaded and analyzed successfully',
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ success: false, error: 'Failed to upload resume' });
    }
  }
);

// ─── GET /api/resume/feed ──────────────────────────────────────────────────────
router.get('/feed', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      ResumePost.find()
        .populate('user', 'name email avatar role')
        .populate('comments.user', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ResumePost.countDocuments(),
    ]);

    res.json({
      success: true,
      data: {
        data: posts,
        total,
        page,
        limit,
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch feed' });
  }
});

// ─── GET /api/resume/:id ───────────────────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await ResumePost.findById(req.params.id)
      .populate('user', 'name email avatar role bio')
      .populate('comments.user', 'name avatar');

    if (!post) {
      res.status(404).json({ success: false, error: 'Resume post not found' });
      return;
    }

    res.json({ success: true, data: post });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch resume post' });
  }
});

// ─── POST /api/resume/:id/like ─────────────────────────────────────────────────
router.post('/:id/like', protect, async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await ResumePost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const userId = req.user!.userId;
    const likedIndex = post.likes.findIndex((id) => id.toString() === userId);

    if (likedIndex > -1) {
      post.likes.splice(likedIndex, 1); // Unlike
    } else {
      post.likes.push(userId as any);
    }

    await post.save();
    res.json({ success: true, data: { likes: post.likes.length, liked: likedIndex === -1 } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to toggle like' });
  }
});

// ─── POST /api/resume/:id/upvote ───────────────────────────────────────────────
router.post('/:id/upvote', protect, async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await ResumePost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const userId = req.user!.userId;
    const upvotedIndex = post.upvotes.findIndex((id) => id.toString() === userId);

    if (upvotedIndex > -1) {
      post.upvotes.splice(upvotedIndex, 1);
    } else {
      post.upvotes.push(userId as any);
    }

    await post.save();
    res.json({ success: true, data: { upvotes: post.upvotes.length, upvoted: upvotedIndex === -1 } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to toggle upvote' });
  }
});

// ─── POST /api/resume/:id/comment ──────────────────────────────────────────────
router.post(
  '/:id/comment',
  protect,
  [body('text').trim().notEmpty().withMessage('Comment text is required')],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: errors.array()[0].msg });
      return;
    }

    try {
      const post = await ResumePost.findById(req.params.id);
      if (!post) {
        res.status(404).json({ success: false, error: 'Post not found' });
        return;
      }

      post.comments.push({
        user: req.user!.userId as any,
        text: req.body.text,
        createdAt: new Date(),
      });

      await post.save();
      await post.populate('comments.user', 'name avatar');

      const newComment = post.comments[post.comments.length - 1];
      res.status(201).json({ success: true, data: newComment });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to add comment' });
    }
  }
);

// ─── DELETE /api/resume/:id ────────────────────────────────────────────────────
router.delete('/:id', protect, async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await ResumePost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    if (post.user.toString() !== req.user!.userId) {
      res.status(403).json({ success: false, error: 'Not authorized to delete this post' });
      return;
    }

    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete post' });
  }
});

export default router;
