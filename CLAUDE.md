# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Task Management API built with Node.js, Express, and MongoDB. This is a RESTful API for managing tasks with support for attachments, search, pagination, and sorting.

## Commands

```bash
# Start the server (production)
npm start

# Development with auto-reload (nodemon is installed but no dev script)
npx nodemon src/app.js

# Install dependencies
npm install
```

## Architecture

### MVC Pattern Structure

**Entry Point**: [src/app.js](src/app.js)
- Initializes Express app
- Connects to MongoDB on startup
- Configures middleware (CORS, JSON parsing, request logging)
- Mounts task routes at `/api/tasks`
- Includes welcome endpoint at `/` with API documentation
- Health check at `/health`
- Global error handler and 404 handler
- Graceful shutdown on SIGINT

**Routes**: [src/routes/task.js](src/routes/task.js)
- Simple route-to-controller mapping
- All task routes prefixed with `/api/tasks`

**Controllers**: [src/controllers/task.js](src/controllers/task.js)
- Business logic and validation
- Four main operations: createTask, getAllTasks, updateTask, deleteTask
- Extensive inline validation for all fields

**Models**: [src/models/Task.js](src/models/Task.js)
- Mongoose schema with validation constraints
- Uses `timestamps: true` for automatic createdAt/updatedAt
- Includes `isActive` field for soft deletes

**Database**: [src/config/database.js](src/config/database.js)
- MongoDB connection using Mongoose
- Connection event listeners for error and disconnect
- Exits process on connection failure

### Key Patterns

**Soft Deletes**
- Tasks are never truly deleted from the database
- DELETE operation sets `isActive: false`
- GET operations filter by `isActive: true` by default

**Flexible GET Endpoint**
- Single endpoint `/api/tasks` handles both:
  - List all tasks (with pagination, search, sorting)
  - Get single task by ID (via `?id={taskId}` query param)

**Attachment System**
- Tasks support attachments with types: image, link, file, document, none
- Attachment URLs must start with `http://` or `https://`
- Structure: `{ type, url, filename }`

**Validation Strategy**
- Double validation: both in controller and Mongoose schema
- Controller validates early for better error messages
- Schema validation as final safeguard

**Response Format**
- All responses include `success` boolean
- Success responses: `{ success, data, message }`
- Error responses: `{ success, message, error }`
- Pagination responses include `pagination` object

## API Endpoints

### Task Operations
- `POST /api/tasks` - Create new task
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks?id={taskId}` - Get single task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Soft delete task

### Query Parameters (GET /api/tasks)
- `id` - Get specific task by ID
- `search` - Search in title and description (case-insensitive)
- `sortBy` - Field to sort by (default: createdAt)
- `sortOrder` - asc or desc (default: desc)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

### Utility Endpoints
- `GET /` - API documentation and available endpoints
- `GET /health` - Health check with database status

## Environment Variables

Required `.env` file:
```
MONGO_URI=mongodb://127.0.0.1:27017/task_management_db
PORT=5001
```

## Task Schema

```javascript
{
  title: String (required, 3-200 chars),
  description: String (optional, max 1000 chars),
  dueDate: Date (optional),
  attachment: {
    type: 'image' | 'link' | 'file' | 'document' | 'none',
    url: String (must start with http:// or https://),
    filename: String
  },
  isActive: Boolean (default: true),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## Error Handling

- Invalid task ID format returns 400
- Task not found returns 404
- Validation errors return 400 with descriptive message
- Server errors return 500
- Stack traces only shown in development mode
