import { Router } from 'express';
import * as c from '../controllers/categoryController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.getAll);
router.get('/:id', c.getById);

router.post('/', requireAuth, requireRole('admin'), c.create);
router.patch('/:id', requireAuth, requireRole('admin'), c.update);
router.delete('/:id', requireAuth, requireRole('admin'), c.remove);

export default router;
