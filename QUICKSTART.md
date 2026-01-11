# Quick Start Guide

Get DevTime Capsule running in 5 minutes!

## Step 1: Get a Backboard.io API Key

1. Visit [Backboard.io](https://backboard.io) and sign up
2. Create a new API key from your dashboard
3. Copy the API key - you'll need it in Step 3

## Step 2: Install Dependencies

```bash
# From the project root
npm install
```

This installs dependencies for both frontend and backend.

## Step 3: Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and add your Backboard.io API key:

```env
PORT=3001
BACKBOARD_API_KEY=your_actual_api_key_here
BACKBOARD_API_URL=https://api.backboard.io/v1
NODE_ENV=development
```

## Step 4: Start the Application

From the project root:

```bash
npm run dev
```

This starts:

- **Backend** on http://localhost:3001
- **Frontend** on http://localhost:3000

## Step 5: Create Your First Project

1. Open http://localhost:3000 in your browser
2. Click the project selector in the sidebar
3. Click "New Project"
4. Name it anything you like (e.g., "My First Project")
5. Click "Create Project"

## Step 6: Store Your First Decision

1. Navigate to **Store Decision** in the sidebar
2. Fill in:
   - **File Name**: `example.js`
   - **Code**: Any code snippet
   - **Explanation**: Why you wrote it that way
   - **Tags**: `example, test`
3. Click "Save Decision Capsule"

## Step 7: Query Your Code

1. Navigate to **Query Code**
2. Ask: "Why did I write example.js this way?"
3. Get an AI-powered answer based on your stored decision!

## Troubleshooting

### Backend won't start

- ✅ Check that you've set `BACKBOARD_API_KEY` in `backend/.env`
- ✅ Make sure port 3001 is not in use
- ✅ Run `cd backend && npm install` again

### Frontend won't start

- ✅ Make sure port 3000 is not in use
- ✅ Run `cd frontend && npm install` again

### "API Error" in the frontend

- ✅ Ensure the backend is running on port 3001
- ✅ Check browser console for detailed errors
- ✅ Verify `BACKBOARD_API_KEY` is correct

### Backboard.io API errors

- ✅ Verify your API key is valid
- ✅ Check you haven't exceeded API limits
- ✅ Test the API key with: `curl -H "Authorization: Bearer YOUR_KEY" https://api.backboard.io/v1/health`

## Next Steps

- Read [README.md](README.md) for detailed features
- Check [DEMO.md](DEMO.md) for demonstration tips
- Review [API.md](backend/API.md) for API documentation
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment

## Need Help?

Create an issue on GitHub or check existing issues for solutions.

---

**You're ready to go! 🚀**

Start storing your code decisions and never forget "why" again.
