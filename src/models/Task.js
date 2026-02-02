import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required'],
        index: true // 🔥 Index for faster queries
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    dueDate: {
        type: Date
    },
    attachment: {
        type: {
            type: String,
            enum: ['image', 'link', 'file', 'document', 'none'],
            default: 'none'
        },
        url: {
            type: String,
            trim: true
        },
        filename: {
            type: String,
            trim: true
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Auto-generates createdAt & updatedAt
});

// Compound index for user + isActive (faster filtering)
taskSchema.index({ user: 1, isActive: 1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
