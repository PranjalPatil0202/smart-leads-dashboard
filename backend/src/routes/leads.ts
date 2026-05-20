import { Router, RequestHandler } from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  exportLeads,
} from '../controllers/leadController';
import {
  createLeadValidation,
  updateLeadValidation,
  leadIdValidation,
} from '../validations/lead';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate as RequestHandler);

router.get('/export', exportLeads as unknown as RequestHandler);
router.get('/', getLeads as unknown as RequestHandler);
router.post('/', createLeadValidation, validate, createLead as unknown as RequestHandler);
router.get('/:id', leadIdValidation, validate, getLeadById as unknown as RequestHandler);
router.put('/:id', updateLeadValidation, validate, updateLead as unknown as RequestHandler);
router.delete(
  '/:id',
  authorize('admin', 'sales') as RequestHandler,
  leadIdValidation,
  validate,
  deleteLead as unknown as RequestHandler
);

export default router;
