import { analyzeComplaintContent } from '../utils/aiHelper.js';

/**
 * @desc    Analyze a raw complaint text (for preview before submit)
 * @route   POST /api/ai/analyze
 * @access  Public
 */
export const analyzeComplaint = async (req, res, next) => {
  const { title, description, category, location } = req.body;

  try {
    if (!title || !description) {
      res.status(400);
      throw new Error('Title and description are required for AI analysis');
    }

    const aiResults = await analyzeComplaintContent(
      title,
      description,
      category || 'General',
      location || 'Unknown'
    );

    res.json({
      success: true,
      data: aiResults,
    });
  } catch (error) {
    next(error);
  }
};
