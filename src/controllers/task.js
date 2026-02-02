import mongoose from 'mongoose';
import Task from '../models/Task.js';

// ============================================
// HELPER FUNCTIONS FOR VALIDATION
// ============================================

/**
 * Validate task title
 */
const validateTitle = (title) => {
    if (!title) {
        return { isValid: false, message: 'Title is required' };
    }
    if (title.length < 3) {
        return { isValid: false, message: 'Title must be at least 3 characters long' };
    }
    if (title.length > 200) {
        return { isValid: false, message: 'Title cannot exceed 200 characters' };
    }
    return { isValid: true };
};

/**
 * Validate task description
 */
const validateDescription = (description) => {
    if (description && description.length > 1000) {
        return { isValid: false, message: 'Description cannot exceed 1000 characters' };
    }
    return { isValid: true };
};

/**
 * Validate due date
 */
const validateDueDate = (dueDate) => {
    if (dueDate) {
        const date = new Date(dueDate);
        if (isNaN(date.getTime())) {
            return { isValid: false, message: 'Invalid due date format' };
        }
    }
    return { isValid: true };
};

/**
 * Validate attachment
 */
const validateAttachment = (attachment) => {
    if (!attachment) return { isValid: true };

    const allowedTypes = ['image', 'link', 'file', 'document', 'none'];

    if (attachment.url && !attachment.url.match(/^https?:\/\//)) {
        return {
            isValid: false,
            message: 'Attachment URL must start with http:// or https://'
        };
    }

    if (attachment.type && !allowedTypes.includes(attachment.type)) {
        return {
            isValid: false,
            message: 'Attachment type must be one of: image, link, file, document, none'
        };
    }

    return { isValid: true };
};

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return { isValid: false, message: 'Invalid task ID format' };
    }
    return { isValid: true };
};

// ============================================
// CONTROLLER FUNCTIONS
// ============================================

/**
 * CREATE TASK (Protected - User-specific)
 * POST /api/tasks
 */
export const createTask = async (req, res) => {
    try {
        const { title, description, dueDate, attachment } = req.body;

        // Validate title
        const titleValidation = validateTitle(title);
        if (!titleValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: titleValidation.message
            });
        }

        // Validate description
        const descValidation = validateDescription(description);
        if (!descValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: descValidation.message
            });
        }

        // Validate due date
        const dateValidation = validateDueDate(dueDate);
        if (!dateValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: dateValidation.message
            });
        }

        // Validate attachment
        const attachmentValidation = validateAttachment(attachment);
        if (!attachmentValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: attachmentValidation.message
            });
        }

        // Create task with user reference
        const task = await Task.create({
            user: req.user._id, // 🔥 Attach logged-in user
            title,
            description,
            dueDate,
            attachment
        });

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });

    } catch (error) {
        console.error('Error in createTask:', error);
        return res.status(500).json({
            success: false,
            message: 'Error creating task',
            error: error.message
        });
    }
};

/**
 * GET ALL TASKS (Protected - User-specific only)
 * GET /api/tasks
 */
export const getAllTasks = async (req, res) => {
    try {
        const {
            id,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            page = 1,
            limit = 10,
            search
        } = req.query;

        // Build filter object - ONLY user's tasks
        const filter = {
            user: req.user._id, // 🔥 Filter by logged-in user
            isActive: true
        };

        // Filter by ID (for single task retrieval)
        if (id) {
            const idValidation = validateObjectId(id);
            if (!idValidation.isValid) {
                return res.status(400).json({
                    success: false,
                    message: idValidation.message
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

        // Execute query
        const tasks = await Task.find(filter)
            .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count
        const totalTasks = await Task.countDocuments(filter);
        const totalPages = Math.ceil(totalTasks / parseInt(limit));

        // If searching by ID, return single task
        if (id && tasks.length > 0) {
            return res.json({
                success: true,
                data: tasks[0],
                message: 'Task retrieved successfully'
            });
        }

        // Return all tasks with pagination
        return res.json({
            success: true,
            data: tasks,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                totalTasks,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        console.error('Error in getAllTasks:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching tasks',
            error: error.message
        });
    }
};

/**
 * UPDATE TASK (Protected - Owner check)
 * PUT /api/tasks/:id
 */
export const updateTask = async (req, res) => {
    try {
        const taskId = req.params.id;
        const { title, description, dueDate, attachment } = req.body;

        // Validate task ID
        const idValidation = validateObjectId(taskId);
        if (!idValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: idValidation.message
            });
        }

        // Check if task exists AND belongs to user
        const existingTask = await Task.findOne({
            _id: taskId,
            user: req.user._id // 🔥 Ensure task belongs to user
        });

        if (!existingTask) {
            return res.status(404).json({
                success: false,
                message: 'Task not found or unauthorized'
            });
        }

        // Prepare update data
        const updateData = {};

        // Validate and update title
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

        // Validate and update description
        if (description !== undefined) {
            const descValidation = validateDescription(description);
            if (!descValidation.isValid) {
                return res.status(400).json({
                    success: false,
                    message: descValidation.message
                });
            }
            updateData.description = typeof description === 'string' ? description.trim() : description;
        }

        // Validate and update due date
        if (dueDate !== undefined) {
            if (dueDate) {
                const dateValidation = validateDueDate(dueDate);
                if (!dateValidation.isValid) {
                    return res.status(400).json({
                        success: false,
                        message: dateValidation.message
                    });
                }
                updateData.dueDate = new Date(dueDate);
            } else {
                updateData.dueDate = null;
            }
        }

        // Validate and update attachment
        if (attachment !== undefined) {
            // Clear attachment if null or empty
            if (attachment === null ||
                attachment === '' ||
                (typeof attachment === 'object' &&
                 Object.keys(attachment).length === 0 &&
                 !Array.isArray(attachment))) {
                updateData.attachment = null;
            }
            // Update attachment
            else if (typeof attachment === 'object') {
                const attachmentValidation = validateAttachment(attachment);
                if (!attachmentValidation.isValid) {
                    return res.status(400).json({
                        success: false,
                        message: attachmentValidation.message
                    });
                }

                updateData.attachment = {
                    type: attachment.type || 'none',
                    url: attachment.url || '',
                    filename: attachment.filename || ''
                };
            }
            // Invalid format
            else {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid attachment format. Must be an object or null'
                });
            }
        }

        // Perform update (already verified ownership)
        const task = await Task.findByIdAndUpdate(
            taskId,
            updateData,
            { new: true, runValidators: true }
        );

        return res.json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });

    } catch (error) {
        console.error('Error in updateTask:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating task',
            error: error.message
        });
    }
};

/**
 * DELETE TASK (Protected - Soft Delete + Owner check)
 * DELETE /api/tasks/:id
 */
export const deleteTask = async (req, res) => {
    try {
        const taskId = req.params.id;

        // Validate task ID
        const idValidation = validateObjectId(taskId);
        if (!idValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: idValidation.message
            });
        }

        // Perform soft delete (only if user owns the task)
        const task = await Task.findOneAndUpdate(
            {
                _id: taskId,
                user: req.user._id // 🔥 Ensure task belongs to user
            },
            { isActive: false },
            { new: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found or unauthorized'
            });
        }

        return res.json({
            success: true,
            message: 'Task deleted successfully'
        });

    } catch (error) {
        console.error('Error in deleteTask:', error);
        return res.status(500).json({
            success: false,
            message: 'Error deleting task',
            error: error.message
        });
    }
};
