import { handleAsyncErrors } from '#middleware/error.handler.js';
import logger from '#config/logger.js';
import {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} from '#services/users.service.js';

// Controller for handling user-related requests

// Fetch all users
export const fetchAllUsers = handleAsyncErrors(async (req, res) => {
  logger.info('Fetching all users');
  const allUsers = await getAllUsers();
  res.status(200).json({
    message: 'Fetched all users',
    users: allUsers,
    count: allUsers.length,
  });
});

// Fetch user by ID
export const fetchUserById = handleAsyncErrors(async (req, res) => {
  const { id } = req.params;
  const user = await getUserById(id);
  res.status(200).json({
    message: 'Fetched user by ID',
    user,
  });
});

// Update user by ID
export const updateUser = handleAsyncErrors(async (req, res) => {
  const { id } = req.params;
  const { name, email, role } = req.body;
  // Only admins can change roles; a user editing their own record can't promote themselves
  const data = req.user.role === 'admin' ? { name, email, role } : { name, email };
  const updatedUser = await updateUserById(id, data);
  res.status(200).json({
    message: 'Updated user by ID',
    user: updatedUser,
  });
});

// Delete user by ID
export const deleteUserController = handleAsyncErrors(async (req, res) => {
  const deletedUser = await deleteUserById(req.params.id);
  logger.info(`Deleted User: "${deletedUser.name}" by user ${req.user.id}`);
  res.status(200).json({
    message: 'Deleted user by ID',
    deletedUser,
  });
});
