import { Router } from 'express';
import * as c from '../controllers/userController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', c.getAll);
router.get('/:id', c.getById);
router.patch('/:id/role', c.changeRole);
router.delete('/:id', c.remove);

export default router;
