import { Router, RequestHandler } from 'express';
import { getAnalytics } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate as RequestHandler);
router.get('/', getAnalytics as unknown as RequestHandler);

export default router;
