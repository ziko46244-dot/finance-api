import { Router } from 'express';
import * as c from '../controllers/statsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/balance', c.balance);
router.get('/by-category', c.byCategory);

export default router;
