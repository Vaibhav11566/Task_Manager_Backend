# Task Management API

A RESTful API built with Node.js, Express, and MongoDB for managing tasks with support for attachments, search, pagination, and sorting.

## Features

- ✅ Create, Read, Update, Delete (CRUD) operations for tasks
- 🔍 Search tasks by title and description
- 📄 Pagination support
- 🔄 Sorting by any field
- 📎 Attachment support (images, links, files, documents)
- 🗑️ Soft delete functionality
- ⚡ Fast and efficient MongoDB queries
- 🛡️ Input validation and error handling
- 📊 Health check endpoint

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Environment Management**: dotenv
- **CORS**: Enabled for cross-origin requests

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or remote connection)
- npm or yarn

### Steps

1. Clone the repository
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
# Create .env file in root directory
cp .env.example .env
```

4. Configure environment variables in `.env`
```env
MONGO_URI=mongodb://127.0.0.1:27017/task_management_db
PORT=5001
```

5. Start MongoDB
```bash
# Make sure MongoDB is running on your system
mongod
```

6. Start the server
```bash
# Production
npm start

# Development (with auto-reload)
npx nodemon src/app.js
```

The server will start on `http://localhost:5001`

## API Endpoints

### Base URL
```
http://localhost:5001
```

### Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API documentation |
| GET | `/health` | Health check |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks?id={taskId}` | Get single task by ID |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task (soft delete) |

---

## API Documentation

### 1. Get API Info

Get API documentation and available endpoints.

**Endpoint**: `GET /`

**Response** (200 OK):
```json
{
  "message": "🚀 Task Management API is Running",
  "version": "1.0.0",
  "timestamp": "2024-01-31T10:30:00.000Z",
  "endpoints": {
    "tasks": {
      "create": "POST /api/tasks",
      "getAll": "GET /api/tasks",
      "getSingle": "GET /api/tasks?id={taskId}",
      "update": "PUT /api/tasks/:id",
      "delete": "DELETE /api/tasks/:id"
    },
    "filters": {
      "search": "GET /api/tasks?search={query}",
      "pagination": "GET /api/tasks?page={number}&limit={number}",
      "sorting": "GET /api/tasks?sortBy={field}&sortOrder={asc|desc}"
    }
  },
  "allowedFields": {
    "createAndUpdate": ["title", "description", "dueDate", "attachment"],
    "attachment": {
      "type": ["image", "link", "file", "document", "none"],
      "url": "Must start with http:// or https://"
    }
  }
}
```

---

### 2. Health Check

Check API and database connection status.

**Endpoint**: `GET /health`

**Response** (200 OK):
```json
{
  "status": "OK",
  "timestamp": "2024-01-31T10:30:00.000Z",
  "database": "Connected ✅",
  "uptime": 12345.67
}
```

---

### 3. Create Task

Create a new task.

**Endpoint**: `POST /api/tasks`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive README and API documentation",
  "dueDate": "2024-02-15T00:00:00.000Z",
  "attachment": {
    "type": "link",
    "url": "https://example.com/docs",
    "filename": "documentation.pdf"
  }
}
```

**Field Validations**:
- `title` (required): 3-200 characters
- `description` (optional): Max 1000 characters
- `dueDate` (optional): Valid date string
- `attachment` (optional):
  - `type`: One of `image`, `link`, `file`, `document`, `none`
  - `url`: Must start with `http://` or `https://`
  - `filename`: Optional string

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "65b9c1234567890abcdef123",
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API documentation",
    "dueDate": "2024-02-15T00:00:00.000Z",
    "attachment": {
      "type": "link",
      "url": "https://example.com/docs",
      "filename": "documentation.pdf"
    },
    "isActive": true,
    "createdAt": "2024-01-31T10:30:00.000Z",
    "updatedAt": "2024-01-31T10:30:00.000Z"
  }
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Title is required"
}
```

---

### 4. Get All Tasks

Retrieve all tasks with optional filtering, pagination, and sorting.

**Endpoint**: `GET /api/tasks`

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `search` | string | - | Search in title and description |
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 10 | Number of items per page |
| `sortBy` | string | createdAt | Field to sort by |
| `sortOrder` | string | desc | Sort order: `asc` or `desc` |

**Example Requests**:

```bash
# Get all tasks (default pagination)
GET /api/tasks

# Search tasks
GET /api/tasks?search=documentation

# Pagination
GET /api/tasks?page=2&limit=20

# Sorting
GET /api/tasks?sortBy=title&sortOrder=asc

# Combined filters
GET /api/tasks?search=project&page=1&limit=5&sortBy=dueDate&sortOrder=desc
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "_id": "65b9c1234567890abcdef123",
      "title": "Complete project documentation",
      "description": "Write comprehensive README and API documentation",
      "dueDate": "2024-02-15T00:00:00.000Z",
      "attachment": {
        "type": "link",
        "url": "https://example.com/docs",
        "filename": "documentation.pdf"
      },
      "isActive": true,
      "createdAt": "2024-01-31T10:30:00.000Z",
      "updatedAt": "2024-01-31T10:30:00.000Z"
    },
    {
      "_id": "65b9c1234567890abcdef124",
      "title": "Review pull requests",
      "description": "Review and merge pending PRs",
      "dueDate": null,
      "attachment": null,
      "isActive": true,
      "createdAt": "2024-01-30T15:20:00.000Z",
      "updatedAt": "2024-01-30T15:20:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10
  }
}
```

---

### 5. Get Single Task

Retrieve a specific task by ID.

**Endpoint**: `GET /api/tasks?id={taskId}`

**Example Request**:
```bash
GET /api/tasks?id=65b9c1234567890abcdef123
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "65b9c1234567890abcdef123",
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API documentation",
    "dueDate": "2024-02-15T00:00:00.000Z",
    "attachment": {
      "type": "link",
      "url": "https://example.com/docs",
      "filename": "documentation.pdf"
    },
    "isActive": true,
    "createdAt": "2024-01-31T10:30:00.000Z",
    "updatedAt": "2024-01-31T10:30:00.000Z"
  },
  "message": "Task retrieved successfully"
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Invalid task ID format"
}
```

---

### 6. Update Task

Update an existing task. You can update any combination of fields.

**Endpoint**: `PUT /api/tasks/:id`

**Headers**:
```
Content-Type: application/json
```

**Request Body** (all fields optional):
```json
{
  "title": "Updated task title",
  "description": "Updated description",
  "dueDate": "2024-03-01T00:00:00.000Z",
  "attachment": {
    "type": "image",
    "url": "https://example.com/image.png",
    "filename": "screenshot.png"
  }
}
```

**Special Cases**:

1. **Clear attachment** (set to null):
```json
{
  "attachment": null
}
```

2. **Clear due date**:
```json
{
  "dueDate": null
}
```

3. **Update only title**:
```json
{
  "title": "New title only"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "_id": "65b9c1234567890abcdef123",
    "title": "Updated task title",
    "description": "Updated description",
    "dueDate": "2024-03-01T00:00:00.000Z",
    "attachment": {
      "type": "image",
      "url": "https://example.com/image.png",
      "filename": "screenshot.png"
    },
    "isActive": true,
    "createdAt": "2024-01-31T10:30:00.000Z",
    "updatedAt": "2024-01-31T11:45:00.000Z"
  }
}
```

**Error Responses**:

404 Not Found:
```json
{
  "success": false,
  "message": "Task not found"
}
```

400 Bad Request:
```json
{
  "success": false,
  "message": "Title must be a string with at least 3 characters"
}
```

---

### 7. Delete Task

Soft delete a task (sets `isActive` to false).

**Endpoint**: `DELETE /api/tasks/:id`

**Example Request**:
```bash
DELETE /api/tasks/65b9c1234567890abcdef123
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

**Error Response** (404 Not Found):
```json
{
  "success": false,
  "message": "Task not found"
}
```

---

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (only in development mode)"
}
```

### Common HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or validation error
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Task Schema

```javascript
{
  title: {
    type: String,
    required: true,
    minLength: 3,
    maxLength: 200
  },
  description: {
    type: String,
    maxLength: 1000
  },
  dueDate: {
    type: Date
  },
  attachment: {
    type: {
      type: String,
      enum: ['image', 'link', 'file', 'document', 'none']
    },
    url: String,
    filename: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: Date,  // Auto-generated
  updatedAt: Date   // Auto-generated
}
```

---

## Example Usage with cURL

### Create a Task
```bash
curl -X POST http://localhost:5001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "This is a test task",
    "dueDate": "2024-02-15T00:00:00.000Z"
  }'
```

### Get All Tasks
```bash
curl http://localhost:5001/api/tasks
```

### Get Single Task
```bash
curl http://localhost:5001/api/tasks?id=YOUR_TASK_ID
```

### Update Task
```bash
curl -X PUT http://localhost:5001/api/tasks/YOUR_TASK_ID \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Task Title"
  }'
```

### Delete Task
```bash
curl -X DELETE http://localhost:5001/api/tasks/YOUR_TASK_ID
```

### Search Tasks
```bash
curl "http://localhost:5001/api/tasks?search=documentation&page=1&limit=5"
```

---

## Project Structure

```
backend/
├── src/
│   ├── app.js                 # Application entry point
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   └── Task.js            # Task schema/model
│   ├── controllers/
│   │   └── task.js            # Task business logic
│   └── routes/
│       └── task.js            # Task routes
├── .env                       # Environment variables
├── .gitignore                 # Git ignore rules
├── package.json               # Dependencies
├── CLAUDE.md                  # AI assistant guidance
└── README.md                  # This file
```

---

## Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection
MONGO_URI=mongodb://127.0.0.1:27017/task_management_db

# Server Port
PORT=5001

# Node Environment (optional)
NODE_ENV=development
```

---

## Development

### Running in Development Mode
```bash
npx nodemon src/app.js
```

### Testing the API
You can test the API using:
- cURL (command line)
- Postman
- Insomnia
- Thunder Client (VS Code extension)
- Any HTTP client

---

## Features in Detail

### Soft Delete
Tasks are never permanently deleted. The DELETE endpoint sets `isActive: false`, allowing data recovery if needed.

### Flexible Query
The GET endpoint supports both listing all tasks and fetching a single task by ID using query parameters.

### Attachment System
Tasks can have various attachment types:
- **image**: Image files
- **link**: Web links
- **file**: Generic files
- **document**: Document files
- **none**: No attachment

### Search Functionality
Search queries are case-insensitive and match against both title and description fields.

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the ISC License.

---

## Support

For issues and questions, please open an issue in the GitHub repository.

---

## Acknowledgments

- Built with Express.js and MongoDB
- Follows RESTful API best practices
- Implements MVC architecture pattern
