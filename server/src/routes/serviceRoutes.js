import { Router } from 'express';
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createServiceSchema } from '../validators/serviceValidator.js';

const router = Router();

router.get('/', listServices);
router.post('/', protect, authorize('admin'), validate(createServiceSchema), createService);
router.patch('/:id', protect, authorize('admin'), validate(createServiceSchema.partial()), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

export default router;
