const mongoose = require('mongoose');
const Task = require('../models/Task');

// 1. CREATE TASK
const createTask = async (req, res) => {
    try {
        const { title, description, dueDate, attachment } = req.body;
        
        // Validate required fields
        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Title is required'
            });
        }
        
        if (title.length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Title must be at least 3 characters long'
            });
        }
        
        if (title.length > 200) {
            return res.status(400).json({
                success: false,
                message: 'Title cannot exceed 200 characters'
            });
        }
        
        if (description && description.length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'Description cannot exceed 1000 characters'
            });
        }
        
        // Validate due date if provided
        if (dueDate) {
            const date = new Date(dueDate);
            if (isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid due date format'
                });
            }
        }
        
        // Validate attachment if provided
        if (attachment) {
            if (attachment.url && !attachment.url.match(/^https?:\/\//)) {
                return res.status(400).json({
                    success: false,
                    message: 'Attachment URL must start with http:// or https://'
                });
            }
            
            if (attachment.type && !['image', 'link', 'file', 'document', 'none'].includes(attachment.type)) {
                return res.status(400).json({
                    success: false,
                    message: 'Attachment type must be one of: image, link, file, document, none'
                });
            }
        }
        
        const taskData = { title, description, dueDate, attachment };
        const task = new Task(taskData);
        await task.save();
        
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating task',
            error: error.message
        });
    }
};

// 2. GET ALL TASKS (with optional ID filter for single task)
const getAllTasks = async (req, res) => {
    try {
        // Extract query parameters
        const {
            id,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            page = 1,
            limit = 10,
            search
        } = req.query;
        
        // Build filter object
        const filter = { isActive: true };
        
        // Filter by ID (if provided - for single task retrieval)
        if (id) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid task ID format'
                });
            }
            filter._id = new mongoose.Types.ObjectId(id);
        }
        
        // Search in title and description
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        
        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        // Execute query with pagination
        const tasks = await Task.find(filter)
            .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
            .skip(skip)
            .limit(parseInt(limit));
        
        // Get total count for pagination info
        const totalTasks = await Task.countDocuments(filter);
        const totalPages = Math.ceil(totalTasks / parseInt(limit));
        
        // If searching by ID and found, return single task response
        if (id && tasks.length > 0) {
            return res.json({
                success: true,
                data: tasks[0],
                message: 'Task retrieved successfully'
            });
        }
        
        res.json({
            success: true,
            data: tasks,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                // totalTasks,
                // totalPages,
                // hasNextPage: page < totalPages,
                // hasPrevPage: page > 1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tasks',
            error: error.message
        });
    }
};

// 3. UPDATE TASK
const updateTask = async (req, res) => {
    try {
        const taskId = req.params.id;
        
        // Validate task ID
        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID format'
            });
        }
        
        // Extract allowed fields
        const { title, description, dueDate, attachment } = req.body;
        
        // Check if task exists
        const existingTask = await Task.findById(taskId);
        
        if (!existingTask) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        // Prepare update data object
        const updateData = {};
        
        // Update title if provided
        if (title !== undefined) {
            if (typeof title !== 'string' || title.trim().length < 3) {
                return res.status(400).json({
                    success: false,
                    message: 'Title must be a string with at least 3 characters'
                });
            }
            if (title.length > 200) {
                return res.status(400).json({
                    success: false,
                    message: 'Title cannot exceed 200 characters'
                });
            }
            updateData.title = title.trim();
        }
        
        // Update description if provided
        if (description !== undefined) {
            if (description && description.length > 1000) {
                return res.status(400).json({
                    success: false,
                    message: 'Description cannot exceed 1000 characters'
                });
            }
            updateData.description = typeof description === 'string' ? description.trim() : description;
        }
        
        // Update due date if provided
        if (dueDate !== undefined) {
            if (dueDate) {
                const date = new Date(dueDate);
                if (isNaN(date.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid due date format'
                    });
                }
                updateData.dueDate = date;
            } else {
                updateData.dueDate = null;
            }
        }
        
        // Update attachment if provided - FIXED CONDITION
        if (attachment !== undefined) {
            // Check if attachment should be cleared (null, empty string, or empty object)
            if (attachment === null || attachment === '' || 
                (typeof attachment === 'object' && 
                 Object.keys(attachment).length === 0 && 
                 !Array.isArray(attachment))) {
                updateData.attachment = null;
            } else if (typeof attachment === 'object') {
                const allowedTypes = ['image', 'link', 'file', 'document', 'none'];
                
                // Validate attachment type
                if (attachment.type && !allowedTypes.includes(attachment.type)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Attachment type must be one of: image, link, file, document, none'
                    });
                }
                
                // Validate URL if provided
                if (attachment.url && !attachment.url.match(/^https?:\/\//)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Attachment URL must start with http:// or https://'
                    });
                }
                
                updateData.attachment = {
                    type: attachment.type || 'none',
                    url: attachment.url || '',
                    filename: attachment.filename || ''
                };
            } else {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid attachment format. Must be an object or null'
                });
            }
        }
        
        // Perform the update
        const task = await Task.findByIdAndUpdate(
            taskId,
            updateData,
            { new: true, runValidators: true }
        );
        
        res.json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating task',
            error: error.message
        });
    }
};

// 4. DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const taskId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID format'
            });
        }
        
        const task = await Task.findByIdAndUpdate(
            taskId,
            { isActive: false },
            { new: true }
        );
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting task',
            error: error.message
        });
    }
};

// Export only 4 operations
module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask
};