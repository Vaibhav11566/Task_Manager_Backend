const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const taskRoutes = require('./routes/task');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
});

// API Routes
app.use('/api/tasks', taskRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
    res.json({
        message: '🚀 Task Management API is Running',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        endpoints: {
            tasks: {
                create: 'POST /api/tasks',
                getAll: 'GET /api/tasks',
                getSingle: 'GET /api/tasks?id={taskId}',
                update: 'PUT /api/tasks/:id',
                delete: 'DELETE /api/tasks/:id'
            },
            filters: {
                search: 'GET /api/tasks?search={query}',
                pagination: 'GET /api/tasks?page={number}&limit={number}',
                sorting: 'GET /api/tasks?sortBy={field}&sortOrder={asc|desc}'
            }
        },
        allowedFields: {
            createAndUpdate: ['title', 'description', 'dueDate', 'attachment'],
            attachment: {
                type: ['image', 'link', 'file', 'document', 'none'],
                url: 'Must start with http:// or https://'
            }
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    const mongoose = require('mongoose');
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        database: mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌',
        uptime: process.uptime()
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Global Error Handler:', err);
    
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    
    res.status(statusCode).json({
        success: false,
        message,
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('👋 Server is shutting down...');
    process.exit(0);
});

// Export app for testing
module.exports = app;

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📝 API Documentation: http://localhost:${PORT}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
});

// Handle server errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use`);
        process.exit(1);
    } else {
        console.error('❌ Server error:', error);
    }
});