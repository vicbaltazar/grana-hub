import { Router } from 'express';
import { TransactionController } from '../controllers/transaction.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const controller = new TransactionController();

router.use(authMiddleware);

router.get('/summary', (req, res) => controller.summary(req, res));
router.get('/metadata', (req, res) => controller.metadata(req, res));
router.get('/', (req, res) => controller.list(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.delete('/:id', (req, res) => controller.delete(req, res));
router.patch('/:id/status', (req, res) => controller.toggleStatus(req, res));
router.put('/:id', (req, res) => controller.update(req, res));

export default router;