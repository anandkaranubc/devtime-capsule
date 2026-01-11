# 🧠 DevTime Capsule - Code That Remembers Why

> An AI-powered system that captures and preserves the reasoning, tradeoffs, and intent behind code decisions using Backboard.io's stateful AI and RAG capabilities.

![DevTime Capsule](https://img.shields.io/badge/Powered%20by-Backboard.io-6366f1)
![License](https://img.shields.io/badge/license-MIT-green)

**👉 New here? Start with [START_HERE.md](START_HERE.md) for a quick overview!**

## 🎯 The Problem

Every developer has experienced this:

- "Why did we do it this way?"
- "Why didn't we use X?"
- "Is this a hack or intentional?"
- "Can I safely change this?"

Git history tells you **what changed**, but not:

- The reasoning
- The rejected alternatives
- The constraints at the time

**DevTime Capsule captures that missing layer of context.**

## ✨ What It Does

DevTime Capsule allows developers to:

1. **Attach reasoning to code** - Store design decisions, tradeoffs, constraints, and assumptions
2. **Persist that reasoning across time** - Even if models change or teammates leave
3. **Query code like a human** - Ask natural questions and get contextual answers

### Example Interaction

**Day 1:**

```
Developer: "I used polling here because webhooks weren't available yet. Store this."
```

**Day 30:**

```
Developer: "Can we switch to webhooks now?"
AI: "Yes. The original constraint was availability, not design preference."
```

## 🏗️ Architecture

DevTime Capsule uses Backboard.io's powerful features:

- **Stateful API**: Project-level continuity
- **Memory System**:
  - Long-term memory for architectural decisions
  - Episodic memory for PR-specific reasoning
- **RAG (BM25)**: Grounds answers in code and stored decisions
- **Model Routing**: Optimal cost/quality balance
- **Model Portability**: Memory survives model changes

### System Flow

```
Developer → Code + Explanation
         → AI extracts structured reasoning
         → Backboard Memory + RAG
         → Stored as Decision Capsule
         → Queryable later via natural language
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backboard.io API key ([Get one here](https://backboard.io))

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd devtime-capsule
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure backend**

   ```bash
   cd backend
   cp .env.example .env
   ```

4. **Edit `.env` with your Backboard API key**

   ```env
   PORT=3001
   BACKBOARD_API_KEY=your_api_key_here
   BACKBOARD_API_URL=https://api.backboard.io/v1
   NODE_ENV=development
   ```

5. **Start the application**

   ```bash
   # From the root directory
   npm run dev
   ```

   This starts both:

   - Backend API on http://localhost:3001
   - Frontend on http://localhost:3000

6. **Open your browser**
   ```
   http://localhost:3000
   ```

## 📖 Usage Guide

### 1. Create a Project

- Click the project selector in the sidebar
- Click "New Project"
- Enter your project name and description

### 2. Store a Decision Capsule

Navigate to **Store Decision** and provide:

- **File Name**: The file this decision relates to
- **Code**: The actual code you're documenting
- **Explanation**: Why you made this decision
  - What problem does it solve?
  - What alternatives did you consider?
  - What constraints influenced your choice?
- **Tags**: Keywords for categorization (e.g., `performance`, `temporary`, `security`)
- **Decision Type**: Architecture, Performance, Security, etc.

The AI will automatically extract structured reasoning including:

- Problem context
- Constraints
- Chosen approach
- Rejected alternatives
- Confidence level

### 3. Query Your Code

Navigate to **Query Code** and ask questions:

- "Why did we use polling instead of webhooks?"
- "Is it safe to refactor the auth middleware?"
- "What were the alternatives we considered?"
- "Why is this function async?"

The system:

1. Searches relevant decision capsules (RAG)
2. Retrieves contextual information
3. Generates a natural language answer
4. Shows which decisions informed the answer

### 4. View Decision Details

Click on any capsule to see:

- Original code
- Your explanation
- Extracted reasoning structure
- Tags and metadata
- When it was created

## 🎨 Features

### Core Features

- ✅ **Smart Decision Capture** - AI extracts structured reasoning from natural language
- ✅ **Natural Language Queries** - Ask questions in plain English
- ✅ **RAG-Powered Search** - Finds relevant decisions using hybrid search
- ✅ **Project Organization** - Manage multiple projects
- ✅ **Tagging System** - Categorize and filter decisions
- ✅ **Decision Types** - Architecture, Performance, Security, Hacks, etc.
- ✅ **Confidence Tracking** - Know how certain you were about decisions

### Backboard.io Integration

- **Memory Orchestration**: Long-term and episodic memory storage
- **Model Routing**: Uses optimal models based on complexity
- **RAG System**: BM25 + semantic search for context retrieval
- **Stateful Sessions**: Project-level state management

## 🛠️ Technology Stack

### Backend

- **Node.js + Express** - REST API
- **Backboard.io SDK** - AI and memory management
- **In-memory storage** - (Demo - replace with DB for production)

### Frontend

- **React 18** - UI framework
- **React Router** - Navigation
- **Vite** - Build tool and dev server
- **Custom CSS** - Beautiful dark theme

## 📂 Project Structure

```
devtime-capsule/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express server
│   │   ├── services/
│   │   │   ├── backboard.js      # Backboard.io integration
│   │   │   └── storage.js        # Data storage (in-memory)
│   │   └── routes/
│   │       ├── capsule.js        # Capsule CRUD
│   │       ├── query.js          # Query endpoints
│   │       └── project.js        # Project management
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx        # App layout
│   │   │   ├── ProjectSelector.jsx
│   │   │   └── CodeEditor.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx     # Main dashboard
│   │   │   ├── StoreCapsule.jsx  # Create capsules
│   │   │   ├── QueryCode.jsx     # Query interface
│   │   │   ├── CapsuleDetail.jsx # View capsule
│   │   │   └── ProjectSettings.jsx
│   │   ├── services/
│   │   │   └── api.js            # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── package.json                   # Workspace root
└── README.md
```

## 🔑 API Endpoints

### Capsules

- `POST /api/capsules` - Create a new decision capsule
- `GET /api/capsules/:projectId` - Get all capsules for a project
- `GET /api/capsules/detail/:id` - Get specific capsule
- `DELETE /api/capsules/:id` - Delete a capsule

### Queries

- `POST /api/query` - Ask a question about code decisions
- `POST /api/query/suggest-refactor` - Check if refactor is safe

### Projects

- `POST /api/projects` - Create a new project
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get specific project
- `GET /api/projects/:id/stats` - Get project statistics
- `DELETE /api/projects/:id` - Delete a project

### Health

- `GET /api/health` - API health check

## 🎓 How Memory Works

This is **not fine-tuning**. You're training the memory, not the model.

### Memory Types

**Long-term memory**

- Architectural decisions
- Design patterns
- Style conventions

**Episodic memory**

- One-off hacks
- Temporary constraints
- Experimental code

**Working memory**

- Current task context

Every stored explanation improves future answers. Memory accumulates over time, and retrieval quality improves as context grows.

## 🚢 Production Deployment

For production use, you should:

1. **Replace in-memory storage** with a database:

   - PostgreSQL for structured data
   - MongoDB for flexible schemas
   - Redis for caching

2. **Add authentication**:

   - JWT tokens
   - OAuth integration
   - User management

3. **Environment configuration**:

   - Proper environment variables
   - Secret management
   - API key rotation

4. **Monitoring**:

   - Error tracking (Sentry)
   - Performance monitoring
   - Usage analytics

5. **Deploy**:
   - Backend: Railway, Render, AWS
   - Frontend: Vercel, Netlify
   - Database: Supabase, PlanetScale

## 🤝 Contributing

This is a hackathon project built for the Backboard.io challenge. Feel free to fork and extend!

## 📄 License

MIT License - feel free to use this project however you'd like.

## 🙏 Acknowledgments

- **Backboard.io** - For the amazing stateful AI platform
- Built for the Backboard.io Hackathon Challenge
- Inspired by the universal developer pain of lost context

## 🔗 Links

- [Backboard.io](https://backboard.io)
- [Demo Video](#) _(Add your demo video)_
- [Live Demo](#) _(Add your deployed link)_

---

**DevTime Capsule** - Because future you deserves to know why.
