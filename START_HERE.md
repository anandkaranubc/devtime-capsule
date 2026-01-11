# DevTime Capsule - Start Here! 🚀

Welcome to **DevTime Capsule** - The AI system that remembers WHY your code was written the way it was.

## ⚡ Quick Start (5 minutes)

### 1. Get Backboard.io API Key

Visit [backboard.io](https://backboard.io) and create an account to get your API key.

### 2. Install & Configure

```bash
# Install dependencies
npm install

# Set up backend environment
cd backend
cp .env.example .env
# Edit .env and add your BACKBOARD_API_KEY
```

### 3. Run It!

```bash
# From project root
npm run dev
```

Open http://localhost:3000 and start capturing code decisions! 🎉

## 📚 Full Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Detailed setup guide
- **[README.md](README.md)** - Complete project overview
- **[DEMO.md](DEMO.md)** - How to demo this effectively
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Everything you need to know

## 🏗️ What's Inside

```
devtime-capsule/
├── backend/          # Node.js API with Backboard.io
├── frontend/         # React UI
└── docs/            # Comprehensive guides
```

## 🎯 The Idea

**Problem:** Developers lose context. "Why did we do it this way?"

**Solution:** Store reasoning with AI. Query it later in natural language.

**Magic:** Backboard.io's stateful memory + RAG makes it all work.

## ✨ Key Features

- 🧠 AI extracts reasoning from your explanations
- 💬 Query in natural language
- 🔍 RAG finds relevant decisions
- 📊 Project analytics
- 🎨 Beautiful dark UI

## 🛠️ Tech Stack

- **Backend:** Node.js + Express + Backboard.io
- **Frontend:** React + Vite
- **AI:** GPT-4 (via Backboard.io)

## 🤝 Need Help?

Check [QUICKSTART.md](QUICKSTART.md) for troubleshooting or create an issue.

## 📄 License

MIT - Use it however you want!

---

**Built for the Backboard.io Hackathon Challenge** 🏆

_Code that remembers why._
