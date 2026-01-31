const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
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
    timestamps: true // 👈 THIS replaces createdAt & updatedAt safely
});

module.exports = mongoose.model('Task', taskSchema);
