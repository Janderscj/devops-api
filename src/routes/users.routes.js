import express from 'express';
import {
  fetchAllUsers,
  fetchUserById,
  updateUser,
  deleteUserController,
} from '#controllers/users.controller.js';

const router = express.Router();

router.get('/', fetchAllUsers);
router.get('/:id', fetchUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUserController);

export default router;
