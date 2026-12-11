import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import transactionRoutes from './transactionRoutes.js';
import statsRoutes from './statsRoutes.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Finance API работает', docs: 'См. README.md' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/transactions', transactionRoutes);
router.use('/stats', statsRoutes);

export default router;
