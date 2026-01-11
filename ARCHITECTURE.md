# DevTime Capsule - System Architecture

This document visualizes how DevTime Capsule works.

## 🎯 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                          │
│                     (React Frontend)                         │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard   │  │ Store        │  │ Query        │      │
│  │              │  │ Decision     │  │ Code         │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API                               │
│                  (Node.js + Express)                         │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Capsule     │  │  Query       │  │  Project     │      │
│  │  Routes      │  │  Routes      │  │  Routes      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         ▼                  ▼                  ▼              │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Backboard.io Service Layer               │      │
│  │  • Memory Storage    • RAG Retrieval             │      │
│  │  • Model Routing     • Reasoning Extraction      │      │
│  └──────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ API Calls
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backboard.io Platform                     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Long-term    │  │ RAG Engine   │  │ Model        │      │
│  │ Memory       │  │ (BM25 +      │  │ Router       │      │
│  │              │  │  Semantic)   │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                           │                                  │
│                           ▼                                  │
│                  ┌──────────────┐                           │
│                  │  GPT-4 /     │                           │
│                  │  GPT-3.5     │                           │
│                  └──────────────┘                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 📥 Decision Capture Flow

```
Developer
    │
    │ 1. Writes code + explanation
    ▼
┌────────────────────────────────┐
│  Frontend: StoreCapsule.jsx    │
│  • File name                   │
│  • Code                        │
│  • Explanation                 │
│  • Tags                        │
└────────────────────────────────┘
    │
    │ 2. POST /api/capsules
    ▼
┌────────────────────────────────┐
│  Backend: capsule.js           │
│  • Validate input              │
│  • Generate unique ID          │
└────────────────────────────────┘
    │
    │ 3. Extract reasoning
    ▼
┌────────────────────────────────┐
│  Backboard Service             │
│  extractReasoning()            │
│  • Uses GPT-4                  │
│  • Structured extraction       │
└────────────────────────────────┘
    │
    │ Prompt to GPT-4:
    │ "Extract: problem, constraints,
    │  approach, alternatives"
    ▼
┌────────────────────────────────┐
│  AI Response                   │
│  {                             │
│    problemContext: "...",      │
│    constraints: [...],         │
│    chosenApproach: "...",      │
│    rejectedAlternatives: [...],│
│    confidenceLevel: "high"     │
│  }                             │
└────────────────────────────────┘
    │
    │ 4. Store in memory
    ▼
┌────────────────────────────────┐
│  Backboard.io Memory           │
│  storeDecisionCapsule()        │
│  • Type: long-term             │
│  • Project-scoped              │
│  • Tagged for retrieval        │
└────────────────────────────────┘
    │
    │ 5. Save locally
    ▼
┌────────────────────────────────┐
│  Local Storage                 │
│  (In-memory / PostgreSQL)      │
│  • Capsule stored              │
│  • ID assigned                 │
└────────────────────────────────┘
    │
    │ 6. Success response
    ▼
Developer sees stored capsule
```

---

## 🔍 Query & Retrieval Flow

```
Developer
    │
    │ 1. Asks question
    │    "Why did we use JWT?"
    ▼
┌────────────────────────────────┐
│  Frontend: QueryCode.jsx       │
│  • Question input              │
│  • Optional code context       │
└────────────────────────────────┘
    │
    │ 2. POST /api/query
    ▼
┌────────────────────────────────┐
│  Backend: query.js             │
│  • Parse question              │
│  • Get project capsules        │
└────────────────────────────────┘
    │
    │ 3. Local relevance scoring
    ▼
┌────────────────────────────────┐
│  Scoring Algorithm             │
│  • File name match: +10        │
│  • Tag match: +5               │
│  • Content keywords: +1 each   │
│  • Code context: +15           │
└────────────────────────────────┘
    │
    │ Top 3 relevant capsules
    ▼
┌────────────────────────────────┐
│  Build Context Prompt          │
│  "Project Context:             │
│   Decision 1: [file, why...]   │
│   Decision 2: [file, why...]   │
│                                │
│   Question: [user question]"   │
└────────────────────────────────┘
    │
    │ 4. Query with RAG
    ▼
┌────────────────────────────────┐
│  Backboard.io RAG              │
│  queryWithRAG()                │
│  • Hybrid search               │
│  • BM25 + semantic             │
│  • Memory retrieval            │
└────────────────────────────────┘
    │
    │ 5. Generate response
    ▼
┌────────────────────────────────┐
│  Model Router                  │
│  • Complexity: medium          │
│  • Model: GPT-4                │
└────────────────────────────────┘
    │
    │ 6. Contextual answer
    ▼
┌────────────────────────────────┐
│  AI Response                   │
│  "Based on the stored          │
│   decision, JWT was chosen     │
│   for horizontal scaling..."   │
└────────────────────────────────┘
    │
    │ 7. Return with sources
    ▼
┌────────────────────────────────┐
│  Frontend Display              │
│  • Answer text                 │
│  • Relevant capsules (3)       │
│  • Relevance scores            │
│  • Click to view details       │
└────────────────────────────────┘
```

---

## 🧠 Backboard.io Feature Usage

### 1. Memory Storage

```
Capsule → Backboard.io API
{
  type: "long_term",
  content: JSON.stringify(capsule),
  metadata: {
    projectId,
    fileName,
    timestamp,
    tags: [],
    decisionType
  }
}

Stored as:
┌─────────────────────────┐
│  Long-term Memory       │
│  • Persists forever     │
│  • Survives model swap  │
│  • Project-scoped       │
└─────────────────────────┘
```

### 2. RAG (Retrieval Augmented Generation)

```
Query → Backboard.io RAG
{
  query: "Why JWT?",
  projectId,
  useRAG: true,
  searchType: "hybrid",    // BM25 + semantic
  includeMemory: true,
  maxResults: 5
}

Returns:
┌─────────────────────────┐
│  Relevant Memories      │
│  • Ranked by relevance  │
│  • With context         │
│  • With scores          │
└─────────────────────────┘
```

### 3. Model Routing

```
Task: Extract reasoning
Complexity: high
Model chosen: GPT-4
Cost: $$

Task: Simple query
Complexity: low
Model chosen: GPT-3.5
Cost: $

Automatic optimization:
Cost ⚖️ Quality
```

### 4. Reasoning Extraction

```
Input: Natural language
"We used JWT because we needed
 stateless auth for scaling..."

Output: Structured data
{
  problemContext: "...",
  constraints: [...],
  chosenApproach: "...",
  rejectedAlternatives: [...],
  confidenceLevel: "high",
  tags: [...]
}

AI parses and structures
```

---

## 💾 Data Flow

### Write Path (Store Decision)

```
User Input → Validation → AI Extraction → Backboard Memory → Local Storage → Success
    │           │              │                │                  │
    │           │              │                │                  │
  Form       API           GPT-4         Long-term            PostgreSQL
  Fields    Checks        Prompt          Memory              (future)
```

### Read Path (Query)

```
User Question → Local Search → Build Context → RAG Query → AI Response → Display
     │              │               │              │            │
     │              │               │              │            │
  Natural      Keyword         Top 3         BM25 +        GPT-4
  Language    Matching        Capsules      Semantic      Answer
```

---

## 🔄 State Management

```
┌─────────────────────────────────────────────────────────┐
│                    Application State                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend (React)                                        │
│  ├─ Current Project (localStorage)                      │
│  ├─ Capsules (loaded from API)                          │
│  ├─ Query Results (temporary)                           │
│  └─ UI State (loading, errors)                          │
│                                                          │
│  Backend (Node.js)                                       │
│  ├─ In-Memory Storage (demo)                            │
│  │   ├─ Projects Map                                    │
│  │   └─ Capsules Map                                    │
│  └─ Session State (future)                              │
│                                                          │
│  Backboard.io                                            │
│  ├─ Long-term Memory (persistent)                       │
│  ├─ Episodic Memory (temporary)                         │
│  └─ Working Memory (current session)                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 UI Component Hierarchy

```
App.jsx
 │
 ├─ Layout.jsx
 │   ├─ Sidebar
 │   │   ├─ Logo
 │   │   ├─ ProjectSelector.jsx
 │   │   │   └─ Project Dropdown
 │   │   └─ Navigation
 │   │       ├─ Dashboard
 │   │       ├─ Store Decision
 │   │       ├─ Query Code
 │   │       └─ Settings
 │   │
 │   └─ Main Content
 │       └─ Routes
 │           ├─ Dashboard.jsx
 │           │   ├─ Stats Grid
 │           │   ├─ Tag Cloud
 │           │   └─ Recent Capsules
 │           │
 │           ├─ StoreCapsule.jsx
 │           │   ├─ Form Fields
 │           │   ├─ CodeEditor.jsx
 │           │   └─ Submit Button
 │           │
 │           ├─ QueryCode.jsx
 │           │   ├─ Question Input
 │           │   ├─ Answer Display
 │           │   └─ Source References
 │           │
 │           ├─ CapsuleDetail.jsx
 │           │   ├─ Code Display
 │           │   ├─ Reasoning Cards
 │           │   └─ Tags
 │           │
 │           └─ ProjectSettings.jsx
 │               ├─ Project Info
 │               └─ Danger Zone
```

---

## 🔐 Security Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  1. API Key Security                                     │
│     ├─ Stored in .env (never committed)                 │
│     ├─ Server-side only                                 │
│     └─ Rotated regularly                                │
│                                                          │
│  2. Input Validation                                     │
│     ├─ Required fields checked                          │
│     ├─ Data types validated                             │
│     └─ Sanitization (future)                            │
│                                                          │
│  3. CORS                                                 │
│     ├─ Configured for frontend URL                      │
│     └─ Credentials allowed                              │
│                                                          │
│  4. Rate Limiting (future)                              │
│     ├─ Per IP address                                   │
│     └─ Per API endpoint                                 │
│                                                          │
│  5. Authentication (future)                             │
│     ├─ JWT tokens                                       │
│     ├─ User management                                  │
│     └─ Protected routes                                 │
│                                                          │
│  6. HTTPS                                               │
│     └─ Automatic on Railway/Vercel                      │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Performance Characteristics

### Response Times

```
Operation                    Time        Bottleneck
───────────────────────────────────────────────────────
Store Capsule               3-5s         GPT-4 extraction
Query (simple)              1-2s         GPT-3.5 response
Query (complex)             2-4s         GPT-4 response
Load Dashboard              <500ms       Database query
Search Capsules             <100ms       In-memory search
```

### Optimization Strategies

```
┌─────────────────────────────────────────────────────────┐
│                    Optimizations                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Current (Demo)                                          │
│  ├─ In-memory storage (fast reads)                      │
│  ├─ Client-side caching                                 │
│  └─ Model routing (cost optimization)                   │
│                                                          │
│  Future (Production)                                     │
│  ├─ PostgreSQL with indexes                             │
│  ├─ Redis caching layer                                 │
│  ├─ CDN for static assets                               │
│  ├─ Lazy loading components                             │
│  └─ Query result caching                                │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

This visual guide should help you understand and explain the system architecture!
