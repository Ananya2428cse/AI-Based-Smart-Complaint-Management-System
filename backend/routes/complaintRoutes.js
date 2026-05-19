import express from 'express';
import {
  addComplaint,
  getAllComplaints,
  updateComplaintStatus,
  searchComplaintsByLocation,
  deleteComplaint,
} from '../controllers/complaintController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Define /search BEFORE /:id to avoid matching conflict (even if we don't have GET /:id right now)
router.get('/search', searchComplaintsByLocation);

router.route('/')
  .post(addComplaint) // Users can submit without login, or they can submit logged in. Let's make it open so anybody can register a complaint!
  .get(getAllComplaints);

router.route('/:id')
  .put(updateComplaintStatus)
  .delete(deleteComplaint);

export default router;
