import express from 'express';
import { check } from 'express-validator';
import {
  getLeads,
  createLead,
  getLead,
  updateLead,
  deleteLead,
  exportLeadsCsv,
} from '../controllers/leadController';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';

const router = express.Router();

router.use(protect); // All lead routes require authentication

router.get('/export/csv', authorize(['admin']), exportLeadsCsv);

router
  .route('/')
  .get(getLeads)
  .post(
    [
      check('name', 'Name is required').not().isEmpty(),
      check('email', 'Please include a valid email').isEmail(),
      check('source', 'Source is required').isIn(['Website', 'Instagram', 'Referral']),
      check('status', 'Invalid status').optional().isIn(['New', 'Contacted', 'Qualified', 'Lost']),
    ],
    validateRequest,
    createLead
  );

router
  .route('/:id')
  .get(getLead)
  .put(
    [
      check('email', 'Please include a valid email').optional().isEmail(),
      check('source', 'Invalid source').optional().isIn(['Website', 'Instagram', 'Referral']),
      check('status', 'Invalid status').optional().isIn(['New', 'Contacted', 'Qualified', 'Lost']),
    ],
    validateRequest,
    updateLead
  )
  .delete(deleteLead);

export default router;
