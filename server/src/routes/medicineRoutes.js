import { Router } from 'express';
import {
  createMedicine,
  deleteMedicine,
  getMedicineById,
  getMedicines,
  markMedicineTaken,
  updateMedicine,
} from '../controllers/medicineController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', createMedicine);
router.get('/', getMedicines);
router.get('/:id', getMedicineById);
router.put('/:id', updateMedicine);
router.delete('/:id', deleteMedicine);
router.patch('/:id/taken', markMedicineTaken);

export default router;
