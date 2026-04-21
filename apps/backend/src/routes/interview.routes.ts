import { Router, Request, Response } from 'express';
import { Interview } from '../models/Interview.model';
import { protect } from '../middleware/auth.middleware';
import { body, validationResult } from 'express-validator';
import { AccessToken } from 'livekit-server-sdk';

const router = Router();

// ─── GET /api/interview ─────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const [interviews, total] = await Promise.all([
      Interview.find(filter)
        .populate('interviewer', 'name email avatar bio')
        .sort({ time: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Interview.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        data: interviews,
        total,
        page,
        limit,
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch interviews' });
  }
});

// ─── POST /api/interview/create ────────────────────────────────────────────────
router.post(
  '/create',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('time').isISO8601().withMessage('Valid date/time is required'),
    body('duration').isInt({ min: 15, max: 180 }).withMessage('Duration must be 15–180 minutes'),
    body('maxStudents').isInt({ min: 1, max: 10 }).withMessage('Max students must be 1–10'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: errors.array()[0].msg });
      return;
    }

    const { title, description, time, duration, maxStudents } = req.body;

    try {
      const interview = await Interview.create({
        title,
        description,
        interviewer: req.user!.userId,
        time: new Date(time),
        duration,
        maxStudents,
        livekitRoom: `interview-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      });

      const populated = await interview.populate('interviewer', 'name email avatar');
      res.status(201).json({ success: true, data: populated });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create interview' });
    }
  }
);

// ─── GET /api/interview/:id ────────────────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('interviewer', 'name email avatar bio')
      .populate('applicants.user', 'name email avatar');

    if (!interview) {
      res.status(404).json({ success: false, error: 'Interview not found' });
      return;
    }

    res.json({ success: true, data: interview });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch interview' });
  }
});

// ─── POST /api/interview/apply ─────────────────────────────────────────────────
router.post(
  '/apply',
  protect,
  [
    body('interviewId').notEmpty().withMessage('Interview ID is required'),
    body('resumeUrl').notEmpty().withMessage('Resume URL is required'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: errors.array()[0].msg });
      return;
    }

    const { interviewId, resumeUrl } = req.body;

    try {
      const interview = await Interview.findById(interviewId);
      if (!interview) {
        res.status(404).json({ success: false, error: 'Interview not found' });
        return;
      }

      if (interview.status !== 'upcoming') {
        res.status(400).json({ success: false, error: 'Interview is no longer accepting applications' });
        return;
      }

      if (interview.applicants.length >= interview.maxStudents) {
        res.status(400).json({ success: false, error: 'Interview is full' });
        return;
      }

      const alreadyApplied = interview.applicants.some(
        (a) => a.user.toString() === req.user!.userId
      );
      if (alreadyApplied) {
        res.status(409).json({ success: false, error: 'Already applied to this interview' });
        return;
      }

      interview.applicants.push({
        user: req.user!.userId as any,
        resumeUrl,
        status: 'pending',
        appliedAt: new Date(),
      });

      await interview.save();
      res.json({ success: true, message: 'Application submitted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to apply' });
    }
  }
);

// ─── POST /api/interview/:id/token ─────────────────────────────────────────────
// Get LiveKit access token to join the room
router.post('/:id/token', protect, async (req: Request, res: Response): Promise<void> => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      res.status(404).json({ success: false, error: 'Interview not found' });
      return;
    }

    const isInterviewer = interview.interviewer.toString() === req.user!.userId;
    const isAccepted = interview.applicants.some(
      (a) => a.user.toString() === req.user!.userId && a.status === 'accepted'
    );

    if (!isInterviewer && !isAccepted) {
      res.status(403).json({ success: false, error: 'You are not authorized to join this interview' });
      return;
    }

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY!,
      process.env.LIVEKIT_API_SECRET!,
      {
        identity: req.user!.userId,
        name: req.user!.email,
      }
    );

    at.addGrant({
      room: interview.livekitRoom!,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    res.json({ success: true, data: { token, room: interview.livekitRoom } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to generate room token' });
  }
});

export default router;
