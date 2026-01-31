const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task');

// @route   POST /api/tasks
// @desc    Create a new task
router.post('/', taskController.createTask);

// @route   GET /api/tasks
// @desc    Get all tasks (also supports id parameter for single task)
router.get('/', taskController.getAllTasks);

// @route   PUT /api/tasks/:id
// @desc    Update task
router.put('/:id', taskController.updateTask);

// @route   DELETE /api/tasks/:id
// @desc    Delete task (soft delete)
router.delete('/:id', taskController.deleteTask);

module.exports = router;