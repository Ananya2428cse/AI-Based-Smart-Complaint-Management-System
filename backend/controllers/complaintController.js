import Complaint from '../models/Complaint.js';
import { analyzeComplaintContent } from '../utils/aiHelper.js';

/**
 * @desc    Add a new complaint (triggers AI analysis)
 * @route   POST /api/complaints
 * @access  Public (or Protected)
 */
export const addComplaint = async (req, res, next) => {
  const { name, email, title, description, category, location } = req.body;

  try {
    // Basic pre-validation check to match Q3 test cases precisely
    if (!title) {
      res.status(400);
      throw new Error('Title is required');
    }

    // Trigger AI helper for categorization, priority, auto-response, and summary
    const aiResults = await analyzeComplaintContent(title, description, category, location);

    // Combine request data and AI results
    const complaint = new Complaint({
      name,
      email,
      title,
      description,
      category,
      location,
      priority: aiResults.priority,
      suggestedDepartment: aiResults.suggestedDepartment,
      complaintSummary: aiResults.complaintSummary,
      aiAutoResponse: aiResults.aiAutoResponse,
    });

    const savedComplaint = await complaint.save();
    res.status(201).json({
      success: true,
      message: 'Complaint stored successfully',
      data: savedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaints, optional filter by category
 * @route   GET /api/complaints
 * @access  Public
 */
export const getAllComplaints = async (req, res, next) => {
  const { category } = req.query;

  try {
    const filter = {};
    if (category) {
      filter.category = category;
    }

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status
 * @route   PUT /api/complaints/:id
 * @access  Public (or Protected)
 */
export const updateComplaintStatus = async (req, res, next) => {
  const { status } = req.body;
  const { id } = req.params;

  try {
    if (!['Pending', 'In Progress', 'Resolved'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status value. Must be Pending, In Progress, or Resolved');
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    complaint.status = status;
    const updatedComplaint = await complaint.save();

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: updatedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search complaints by location
 * @route   GET /api/complaints/search
 * @access  Public
 */
export const searchComplaintsByLocation = async (req, res, next) => {
  const { location } = req.query;

  try {
    if (!location) {
      res.status(400);
      throw new Error('Location query parameter is required');
    }

    // Case-insensitive regex match for location
    const complaints = await Complaint.find({
      location: { $regex: location, $options: 'i' },
    });

    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a complaint
 * @route   DELETE /api/complaints/:id
 * @access  Public (or Protected)
 */
export const deleteComplaint = async (req, res, next) => {
  const { id } = req.params;

  try {
    const complaint = await Complaint.findById(id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    await complaint.deleteOne();
    res.json({
      success: true,
      message: 'Complaint removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
