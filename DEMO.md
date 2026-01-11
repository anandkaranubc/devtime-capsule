# DevTime Capsule - Demo Script

This guide will help you demonstrate DevTime Capsule effectively.

## 🎯 Demo Flow (5-10 minutes)

### 1. Introduction (30 seconds)

"DevTime Capsule solves a problem every developer faces: **Why was this code written this way?**

Git tells you WHAT changed, but not:

- The reasoning
- The alternatives you considered
- The constraints at the time

DevTime Capsule captures that missing context using Backboard.io's AI and memory system."

---

### 2. Show the Dashboard (1 minute)

1. **Open the app**: http://localhost:3000

2. **Point out key features:**

   - Clean, modern UI
   - Project selector (multi-project support)
   - Navigation sidebar
   - Stats at a glance

3. **Create a project** (if none exists):
   - Click project selector
   - "New Project"
   - Name: "Demo Project"
   - Description: "Showcasing DevTime Capsule"

---

### 3. Store a Decision Capsule (2 minutes)

**Navigate to "Store Decision"**

**Use this example:**

**File Name:** `auth.middleware.ts`

**Code:**

```typescript
export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    // Using JWT instead of sessions for stateless auth
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};
```

**Explanation:**

```
We chose JWT tokens for authentication instead of sessions because:

1. Stateless authentication - allows horizontal scaling across multiple servers
2. No database lookup on every request - better performance
3. Tokens can be verified independently

Alternatives we considered:
- Session-based auth: Required sticky sessions or shared session store
- OAuth only: Too complex for our MVP timeline
- API keys: Less secure, no expiration

Constraints:
- 48-hour deadline for MVP
- Need to support mobile app in the future
- Team familiar with JWT

This is a permanent architectural decision, confidence: high
```

**Tags:** `authentication, architecture, performance`

**Decision Type:** Architecture

**Click "Save Decision Capsule"**

**What happens behind the scenes:**

- AI extracts structured reasoning
- Stores in Backboard.io memory
- Ready for future queries

---

### 4. Query the System (2 minutes)

**Navigate to "Query Code"**

**Ask these questions sequentially:**

**Question 1:**

```
Why did we use JWT instead of sessions for authentication?
```

**Expected Answer:**
The system will retrieve the decision capsule and explain the reasoning, mentioning horizontal scaling, performance, and the 48-hour constraint.

**Question 2:**

```
Can we safely refactor the auth middleware to use sessions now?
```

**Expected Answer:**
The system will warn that this was an architectural decision made for specific reasons (horizontal scaling), and you should review whether those constraints still apply.

**Question 3:**

```
What alternatives did we consider for authentication?
```

**Expected Answer:**
Lists session-based auth, OAuth, and API keys, with reasons why they were rejected.

---

### 5. Show Decision Details (1 minute)

1. Go back to **Dashboard**
2. Click on the auth middleware capsule
3. **Point out:**
   - Original code preserved
   - Your explanation
   - **AI-extracted reasoning:**
     - Problem context
     - Chosen approach
     - Rejected alternatives
     - Constraints
     - Confidence level
   - Tags and metadata

---

### 6. Demonstrate the Value Proposition (1 minute)

**The "Time Travel" Scenario:**

"Imagine it's 6 months from now. A new developer joins the team and asks:

**'Why are we using JWT? Sessions would be simpler.'**

Without DevTime Capsule:

- ❌ Check git blame... get a commit hash
- ❌ Read the commit message: 'Add auth'
- ❌ Ask on Slack... nobody remembers
- ❌ Assume it's arbitrary and refactor

With DevTime Capsule:

- ✅ Query: 'Why JWT instead of sessions?'
- ✅ Get instant, contextual answer with reasoning
- ✅ Understand the tradeoffs and constraints
- ✅ Make informed decisions"

---

### 7. Highlight Backboard.io Integration (1 minute)

**Explain the technology:**

"DevTime Capsule is powered by Backboard.io, which provides:

1. **Stateful Memory**

   - Long-term memory for architectural decisions
   - Episodic memory for temporary hacks
   - Survives model changes

2. **RAG (Retrieval Augmented Generation)**

   - BM25 + semantic search
   - Finds relevant decisions automatically
   - Grounds answers in your actual code context

3. **Model Routing**

   - Uses GPT-4 for complex reasoning extraction
   - Uses GPT-3.5 for simple queries
   - Optimizes cost and quality

4. **No Fine-Tuning Required**
   - You're training the memory, not the model
   - Works immediately
   - Improves over time as you add more capsules"

---

### 8. Show Additional Features (Optional, 1 minute)

**Project Settings:**

- Project information
- Statistics (tags, decision types)
- Delete project

**Search:**

- Search capsules by file name, tags, or content
- Filter by decision type

**Tags:**

- Categorize decisions
- Quick filtering
- Popular tags view

---

## 🎬 Advanced Demo Scenarios

### Scenario 1: The Hack

**Store a temporary hack:**

**File:** `data-sync.service.ts`
**Code:** Polling implementation
**Explanation:**

```
Using polling every 5 seconds because webhooks aren't available from the API yet.
This is TEMPORARY - switch to webhooks when available.
Constraint: API limitation, not our choice.
```

**Tags:** `temporary, hack, performance`
**Type:** Hack

**Later, query:**

```
Can we remove the polling in data-sync.service.ts?
```

**Answer:** Yes! This was marked as temporary due to API limitations.

### Scenario 2: Performance Decision

**File:** `cache.config.ts`
**Explanation:**

```
Using in-memory cache instead of Redis for MVP.
Acceptable for <1000 users, but we'll need Redis for production.
Tradeoff: Simplicity vs scalability.
Confidence: medium
```

**Query:**

```
When should we migrate to Redis?
```

### Scenario 3: Security Decision

**File:** `encryption.util.ts`
**Explanation:**

```
Using AES-256 encryption for PII.
Rejected: Custom encryption (security risk), no encryption (compliance issue).
Constraint: GDPR compliance requirement.
```

---

## 💡 Talking Points

### Why This Matters

**Problem:**

- Technical debt accumulates when context is lost
- New developers waste time rediscovering why things were done
- Refactoring breaks things because constraints aren't documented

**Solution:**

- DevTime Capsule preserves the "why" alongside the code
- AI makes it queryable in natural language
- Backboard.io's memory ensures it persists forever

### Competitive Advantages

**vs. Code Comments:**

- ❌ Comments get outdated
- ❌ Don't capture rejected alternatives
- ❌ Not searchable across codebase
- ✅ DevTime Capsule: Structured, searchable, AI-powered

**vs. Wiki/Confluence:**

- ❌ Separate from code, gets outdated
- ❌ Nobody updates it
- ❌ Hard to find relevant docs
- ✅ DevTime Capsule: Stored with context, always accessible

**vs. Git Commit Messages:**

- ❌ Only capture "what changed"
- ❌ Don't explain alternatives or constraints
- ❌ Limited search
- ✅ DevTime Capsule: Captures full reasoning

### Business Value

**For Solo Developers:**

- Remember your own decisions months later
- Document "why" for future you

**For Teams:**

- Onboard new developers faster
- Preserve institutional knowledge
- Make better refactoring decisions
- Reduce "why did we do this?" questions

**For Companies:**

- Reduce technical debt
- Prevent costly rewrites based on misunderstandings
- Maintain code quality over time
- Enable confident refactoring

---

## 🎤 Sample Pitch (1 minute)

"DevTime Capsule is an AI-powered system that solves a universal developer problem: lost context.

Every developer has asked 'Why was this code written this way?' Git shows you what changed, but not the reasoning, the alternatives considered, or the constraints at the time.

DevTime Capsule captures that missing layer using Backboard.io's stateful AI. When you write code, you store the decision with reasoning. Months later, anyone can query in natural language: 'Why did we use JWT?' and get an instant, contextual answer.

It uses Backboard.io's memory system for persistence, RAG for smart retrieval, and model routing for optimal cost. You're not fine-tuning models—you're building a searchable memory of your codebase's 'why'.

This prevents technical debt, speeds up onboarding, and enables confident refactoring. Because code should remember why it exists."

---

## 📊 Metrics to Highlight

If you've been using it:

- Number of capsules stored
- Number of queries answered
- Most common tags
- Projects managed

Example:
"In this demo project, we've stored 10 decision capsules across 5 files, with 3 queries answered automatically."

---

## ❓ Anticipated Questions & Answers

**Q: How is this different from code comments?**
A: Comments describe what code does. DevTime Capsule captures why decisions were made, what alternatives were rejected, and under what constraints. Plus, it's AI-searchable across your entire codebase.

**Q: Won't developers skip this like they skip documentation?**
A: It's integrated into the development workflow. Plus, when you can query "why" months later instead of spelunking through git blame, the value becomes immediately clear.

**Q: What if the Backboard.io API is down?**
A: The system uses local storage as fallback. Backboard.io enhances with AI, but core functionality persists.

**Q: How much does it cost to run?**
A: Backboard.io charges per API call. For typical usage (storing decisions occasionally, querying when needed), costs are minimal—likely $5-20/month for a small team.

**Q: Can this work with existing codebases?**
A: Yes! Start documenting decisions going forward. You can also retroactively add capsules for critical decisions you remember.

**Q: What about security?**
A: All data is stored in your infrastructure (or Backboard.io's secure API). Never commit API keys. Add authentication for production use.

---

## 🚀 Call to Action

"Try DevTime Capsule in your next project. Store one decision. Query it later. See how much time and context you save.

The code that remembers why."

---

**Demo complete! 🎉**
