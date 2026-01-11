# Backend API Documentation

## Overview

The DevTime Capsule backend provides a REST API for managing code decision capsules and querying them using AI-powered natural language processing via Backboard.io.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Currently, no authentication is required for local development. For production, implement JWT or OAuth.

## Backboard.io Integration

### Configuration

The backend integrates with Backboard.io using the following environment variables:

```env
BACKBOARD_API_KEY=your_api_key_here
BACKBOARD_API_URL=https://api.backboard.io/v1
```

### Features Used

1. **Memory Storage** - Long-term and episodic memory
2. **RAG (BM25)** - Hybrid search for relevant context
3. **Model Routing** - Cost-optimized AI responses
4. **Reasoning Extraction** - Structured data from natural language

## API Endpoints

### Health Check

#### `GET /api/health`

Check if the API is running.

**Response:**

```json
{
  "status": "ok",
  "message": "DevTime Capsule API is running",
  "timestamp": "2024-01-11T12:00:00.000Z"
}
```

---

### Capsules

#### `POST /api/capsules`

Create a new decision capsule.

**Request Body:**

```json
{
  "projectId": "project-uuid",
  "fileName": "auth.middleware.ts",
  "code": "export const authMiddleware = async (req, res, next) => {...}",
  "explanation": "Used stateless JWT auth for horizontal scaling...",
  "tags": ["performance", "security"],
  "decisionType": "architecture"
}
```

**Response:**

```json
{
  "success": true,
  "capsule": {
    "id": "capsule-uuid",
    "projectId": "project-uuid",
    "fileName": "auth.middleware.ts",
    "code": "...",
    "explanation": "...",
    "reasoning": {
      "problemContext": "Needed stateless auth for scaling",
      "constraints": ["48h deadline", "horizontal scaling"],
      "chosenApproach": "JWT tokens",
      "rejectedAlternatives": ["sessions", "OAuth"],
      "confidenceLevel": "medium",
      "tags": ["performance", "security"]
    },
    "timestamp": "2024-01-11T12:00:00.000Z"
  }
}
```

**AI Processing:**
The system uses Backboard.io to:

1. Extract structured reasoning from the explanation
2. Store in long-term memory
3. Enable future RAG-based queries

#### `GET /api/capsules/:projectId`

Get all capsules for a project.

**Query Parameters:**

- `search` (optional) - Search term for filtering

**Response:**

```json
{
  "success": true,
  "capsules": [...],
  "count": 5
}
```

#### `GET /api/capsules/detail/:id`

Get a specific capsule by ID.

**Response:**

```json
{
  "success": true,
  "capsule": {...}
}
```

#### `DELETE /api/capsules/:id`

Delete a capsule.

**Response:**

```json
{
  "success": true,
  "message": "Capsule deleted successfully"
}
```

---

### Queries

#### `POST /api/query`

Ask a question about code decisions.

**Request Body:**

```json
{
  "projectId": "project-uuid",
  "question": "Why did we use polling instead of webhooks?",
  "codeContext": "// Optional code snippet for context"
}
```

**Response:**

```json
{
  "success": true,
  "answer": "Based on the stored decision, polling was chosen because...",
  "relevantCapsules": [
    {
      "id": "capsule-uuid",
      "fileName": "api.service.ts",
      "timestamp": "2024-01-11T12:00:00.000Z",
      "relevanceScore": 15
    }
  ],
  "capsulesFound": 1
}
```

**How It Works:**

1. **Local Search**: Find relevant capsules using keyword matching
2. **Build Context**: Create prompt with top 3 relevant capsules
3. **AI Generation**: Use Backboard.io to generate contextual answer
4. **Return**: Answer with source references

#### `POST /api/query/suggest-refactor`

Check if code is safe to refactor.

**Request Body:**

```json
{
  "projectId": "project-uuid",
  "fileName": "auth.middleware.ts",
  "proposedChange": "Switch to OAuth"
}
```

**Response:**

```json
{
  "success": true,
  "safe": "maybe",
  "message": "⚠️ Original constraints: 48h deadline. Check if these still apply.",
  "relatedDecisions": [...]
}
```

**Safety Levels:**

- `yes` - Safe to refactor (temporary/low confidence)
- `maybe` - Review constraints first
- `unknown` - No decision history

---

### Projects

#### `POST /api/projects`

Create a new project.

**Request Body:**

```json
{
  "name": "My Project",
  "description": "Project description"
}
```

**Response:**

```json
{
  "success": true,
  "project": {
    "id": "project-uuid",
    "name": "My Project",
    "description": "...",
    "createdAt": "2024-01-11T12:00:00.000Z",
    "updatedAt": "2024-01-11T12:00:00.000Z",
    "capsules": []
  }
}
```

#### `GET /api/projects`

Get all projects.

**Response:**

```json
{
  "success": true,
  "projects": [...]
}
```

#### `GET /api/projects/:id`

Get a specific project.

**Response:**

```json
{
  "success": true,
  "project": {...}
}
```

#### `GET /api/projects/:id/stats`

Get project statistics.

**Response:**

```json
{
  "success": true,
  "stats": {
    "totalCapsules": 10,
    "tagCounts": {
      "performance": 5,
      "security": 3,
      "temporary": 2
    },
    "decisionTypes": {
      "architecture": 4,
      "performance": 3,
      "hack": 3
    },
    "recentCapsules": [...]
  }
}
```

#### `DELETE /api/projects/:id`

Delete a project and all its capsules.

**Response:**

```json
{
  "success": true,
  "message": "Project and all associated capsules deleted successfully"
}
```

---

## Backboard.io Service Methods

### `extractReasoning(code, explanation, fileName)`

Extracts structured reasoning from natural language using AI.

**Returns:**

```javascript
{
  problemContext: "What problem this solves",
  constraints: ["time", "performance"],
  chosenApproach: "The solution implemented",
  rejectedAlternatives: ["option1", "option2"],
  confidenceLevel: "high|medium|low",
  tags: ["tag1", "tag2"]
}
```

### `storeDecisionCapsule(projectId, capsule)`

Stores a capsule in Backboard's long-term memory.

### `queryWithRAG(projectId, query, codeContext)`

Queries using RAG (BM25 + semantic search).

### `generateResponse(prompt, complexity)`

Generates AI response with model routing:

- `low` → GPT-3.5 Turbo
- `medium` → GPT-4
- `high` → GPT-4 Turbo

---

## Error Handling

All endpoints return errors in this format:

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

**Common HTTP Status Codes:**

- `200` - Success
- `201` - Created
- `400` - Bad Request (missing fields)
- `404` - Not Found
- `500` - Internal Server Error

---

## Storage

Currently uses in-memory storage for demo purposes. For production:

### Recommended Database Schema

**Projects Table:**

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**Capsules Table:**

```sql
CREATE TABLE capsules (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  file_name VARCHAR(255),
  code TEXT,
  explanation TEXT,
  reasoning JSONB,
  tags TEXT[],
  decision_type VARCHAR(50),
  timestamp TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## Development

### Running the Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Backboard API key
npm run dev
```

### Testing Endpoints

Using curl:

```bash
# Health check
curl http://localhost:3001/api/health

# Create capsule
curl -X POST http://localhost:3001/api/capsules \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "test-project",
    "fileName": "test.ts",
    "code": "const x = 1;",
    "explanation": "Testing"
  }'

# Query
curl -X POST http://localhost:3001/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "test-project",
    "question": "Why did we do this?"
  }'
```

---

## Performance Considerations

1. **Caching**: Implement Redis for frequently accessed data
2. **Rate Limiting**: Add rate limiting for API endpoints
3. **Pagination**: Add pagination for large result sets
4. **Indexing**: Use database indexes for search queries
5. **Connection Pooling**: Use database connection pooling

---

## Security Best Practices

1. **API Keys**: Never commit API keys to version control
2. **Input Validation**: Validate all user inputs
3. **Sanitization**: Sanitize code and text inputs
4. **Rate Limiting**: Implement rate limiting per IP/user
5. **HTTPS**: Always use HTTPS in production
6. **CORS**: Configure CORS appropriately
7. **Authentication**: Add JWT or OAuth for production

---

## Monitoring

Recommended monitoring setup:

1. **Application Logs**: Use Winston or Bunyan
2. **Error Tracking**: Sentry integration
3. **Performance**: New Relic or DataDog
4. **Uptime**: UptimeRobot or Pingdom

---

## Support

For issues with:

- **Backend API**: Check logs and error messages
- **Backboard.io**: Check API key and network connectivity
- **Storage**: Verify data integrity

---

Built with ❤️ for the Backboard.io Hackathon Challenge
