import express from 'express';
import {
  fetchAllUsers,
  fetchUserById,
  updateUser,
  deleteUserController,
} from '#controllers/users.controller.js';
import { authenticate, requireRole, requireSelfOrAdmin } from '#middleware/auth.middleware.js';

const router = express.Router();

// Every users route needs a valid JWT
router.use(authenticate);

router.get('/', requireRole('admin'), fetchAllUsers);
router.get('/:id', requireSelfOrAdmin, fetchUserById);
router.put('/:id', requireSelfOrAdmin, updateUser);
router.delete('/:id', requireRole('admin'), deleteUserController);

export default router;
