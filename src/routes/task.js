import express from 'express';
import { createTask, getAllTasks, updateTask, deleteTask } from '../controllers/task.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All task routes are protected with JWT authentication
// User must include: Authorization: Bearer <token>

// @route   POST /api/tasks
// @desc    Create a new task (Protected)
// @access  Private
router.post('/', protect, createTask);

// @route   GET /api/tasks
// @desc    Get all tasks for logged-in user (Protected)
// @access  Private
router.get('/', protect, getAllTasks);

// @route   PUT /api/tasks/:id
// @desc    Update task (Protected - Owner only)
// @access  Private
router.put('/:id', protect, updateTask);

// @route   DELETE /api/tasks/:id
// @desc    Delete task (Protected - Owner only)
// @access  Private
router.delete('/:id', protect, deleteTask);

export default router;
