import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../middleware/asyncHandler';
import {
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
  idParamSchema,
} from './users.schema';
import * as controller from './users.controller';

const router = Router();

// Every user route requires a valid JWT.
router.use(requireAuth);

router.post('/', validate(createUserSchema), asyncHandler(controller.create));
router.get('/', validate(listUsersQuerySchema, 'query'), asyncHandler(controller.list));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(controller.getOne));
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateUserSchema),
  asyncHandler(controller.update),
);
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(controller.remove));

export default router;
