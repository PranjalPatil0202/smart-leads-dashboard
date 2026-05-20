import { Router, RequestHandler } from 'express';
import { register, login, getMe } from '../controllers/authController';
import { registerValidation, loginValidation } from '../validations/auth';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { AuthenticatedRequest } from '../types';

const router = Router();

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.get('/me', authenticate as RequestHandler, getMe as unknown as RequestHandler<Record<string, never>, unknown, unknown, Record<string, string>, Record<string, unknown> & { user?: AuthenticatedRequest['user'] }>);

export default router;
