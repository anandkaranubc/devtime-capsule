# DevTime Capsule - Deployment Guide

This guide covers deploying DevTime Capsule to production.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Post-Deployment](#post-deployment)

---

## Prerequisites

- Backboard.io API key
- Database (PostgreSQL, MongoDB, or Supabase)
- Hosting accounts:
  - Backend: Railway, Render, or AWS
  - Frontend: Vercel or Netlify

---

## Environment Setup

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Server
NODE_ENV=production
PORT=3001

# Backboard.io
BACKBOARD_API_KEY=your_production_api_key
BACKBOARD_API_URL=https://api.backboard.io/v1

# Database (choose one)
DATABASE_URL=postgresql://user:password@host:5432/dbname
# or
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname

# CORS (update with your frontend URL)
FRONTEND_URL=https://your-app.vercel.app

# Optional: Authentication
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRATION=7d
```

### Frontend Environment Variables

Create a `.env.production` file in the `frontend/` directory:

```env
VITE_API_URL=https://your-backend-api.railway.app/api
```

---

## Database Setup

### Option 1: PostgreSQL (Recommended)

**Install the PostgreSQL client:**

```bash
cd backend
npm install pg
```

**Create tables:**

```sql
-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Capsules table
CREATE TABLE capsules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  code TEXT NOT NULL,
  explanation TEXT NOT NULL,
  reasoning JSONB,
  tags TEXT[],
  decision_type VARCHAR(50),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_capsules_project_id ON capsules(project_id);
CREATE INDEX idx_capsules_timestamp ON capsules(timestamp DESC);
CREATE INDEX idx_capsules_tags ON capsules USING GIN(tags);
```

**Update `backend/src/services/storage.js`:**

Replace the in-memory storage with PostgreSQL queries using `pg` library.

### Option 2: Supabase (Easiest)

1. Create a Supabase project at https://supabase.com
2. Run the SQL above in Supabase SQL Editor
3. Get your connection string from Settings → Database
4. Update `DATABASE_URL` in `.env`

### Option 3: MongoDB

**Install MongoDB client:**

```bash
cd backend
npm install mongodb
```

**Update `backend/src/services/storage.js`:**

Replace with MongoDB operations using the `mongodb` library.

---

## Backend Deployment

### Option 1: Railway (Recommended)

1. **Install Railway CLI:**

   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway:**

   ```bash
   railway login
   ```

3. **Initialize project:**

   ```bash
   cd backend
   railway init
   ```

4. **Add environment variables:**

   ```bash
   railway variables set BACKBOARD_API_KEY=your_key
   railway variables set DATABASE_URL=your_db_url
   railway variables set NODE_ENV=production
   ```

5. **Deploy:**

   ```bash
   railway up
   ```

6. **Get your deployed URL:**
   ```bash
   railway domain
   ```

### Option 2: Render

1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
   - **Environment:** Add all env variables from `.env`
5. Click "Create Web Service"

### Option 3: AWS EC2

1. Launch an EC2 instance (t2.micro for testing)
2. SSH into the instance
3. Install Node.js and PostgreSQL
4. Clone your repository
5. Set up environment variables
6. Use PM2 for process management:
   ```bash
   npm install -g pm2
   cd backend
   pm2 start src/index.js --name devtime-capsule
   pm2 startup
   pm2 save
   ```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI:**

   ```bash
   npm install -g vercel
   ```

2. **Deploy from frontend directory:**

   ```bash
   cd frontend
   vercel
   ```

3. **Add environment variable:**

   - Go to Vercel dashboard → Your Project → Settings → Environment Variables
   - Add: `VITE_API_URL` = `https://your-backend-url.railway.app/api`

4. **Redeploy:**
   ```bash
   vercel --prod
   ```

### Option 2: Netlify

1. **Install Netlify CLI:**

   ```bash
   npm install -g netlify-cli
   ```

2. **Build the frontend:**

   ```bash
   cd frontend
   npm run build
   ```

3. **Deploy:**

   ```bash
   netlify deploy --prod --dir=dist
   ```

4. **Add environment variables:**
   - Netlify dashboard → Site Settings → Environment Variables
   - Add: `VITE_API_URL`

### Option 3: Static Hosting (Cloudflare Pages, GitHub Pages)

1. **Build:**

   ```bash
   cd frontend
   npm run build
   ```

2. **Upload `dist/` folder** to your static host

---

## Post-Deployment

### 1. Test the Deployment

```bash
# Test backend health
curl https://your-backend-url.railway.app/api/health

# Test frontend
# Open https://your-frontend-url.vercel.app in browser
```

### 2. Set Up Monitoring

**Backend Monitoring:**

- Add Sentry for error tracking:

  ```bash
  npm install @sentry/node
  ```

- Add logging:
  ```bash
  npm install winston
  ```

**Frontend Monitoring:**

- Add Sentry for frontend:
  ```bash
  npm install @sentry/react
  ```

### 3. Configure CORS

Update `backend/src/index.js`:

```javascript
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
```

### 4. Add Rate Limiting

```bash
cd backend
npm install express-rate-limit
```

```javascript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

app.use("/api/", limiter);
```

### 5. Enable HTTPS

Both Railway and Vercel automatically provide HTTPS. For custom domains:

1. Add custom domain in hosting dashboard
2. Update DNS records (CNAME or A record)
3. SSL certificates are auto-generated

### 6. Set Up CI/CD

**GitHub Actions Example (`.github/workflows/deploy.yml`):**

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: "18"

      - name: Deploy to Railway
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
        run: |
          npm install -g @railway/cli
          cd backend && railway up

      - name: Deploy to Vercel
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
        run: |
          npm install -g vercel
          cd frontend && vercel --prod --token=$VERCEL_TOKEN
```

---

## Scaling Considerations

### Backend Scaling

1. **Horizontal Scaling:**

   - Deploy multiple instances behind a load balancer
   - Use Railway autoscaling or AWS ECS

2. **Caching:**

   - Add Redis for frequently accessed data

   ```bash
   npm install redis
   ```

3. **Database Optimization:**
   - Add indexes (see Database Setup)
   - Use connection pooling
   - Consider read replicas for heavy read loads

### Frontend Scaling

- Vercel and Netlify handle this automatically
- They use CDN for global distribution

---

## Cost Estimation

**Free Tier Limits:**

| Service      | Free Tier                     |
| ------------ | ----------------------------- |
| Railway      | $5 credit/month               |
| Vercel       | Unlimited hobby projects      |
| Supabase     | 500MB database, 2GB bandwidth |
| Backboard.io | Check their pricing           |

**Estimated Monthly Cost (Paid):**

- Backend: $5-10 (Railway/Render)
- Database: $0-15 (Supabase/Railway)
- Frontend: $0 (Vercel free tier)
- Total: $5-25/month

---

## Troubleshooting

### Backend won't start

- Check environment variables are set correctly
- Check database connection string
- Check logs: `railway logs` or check Render dashboard

### Frontend can't connect to backend

- Verify `VITE_API_URL` is correct
- Check CORS settings on backend
- Verify backend is running: test `/api/health`

### Database connection errors

- Verify `DATABASE_URL` format
- Check database is accessible from hosting service
- Check firewall/security group settings

### Backboard.io API errors

- Verify API key is correct
- Check API usage limits
- Review Backboard.io status page

---

## Security Checklist

- [ ] Environment variables are secure and not committed
- [ ] HTTPS is enabled
- [ ] CORS is properly configured
- [ ] Rate limiting is enabled
- [ ] Database credentials are rotated regularly
- [ ] Backboard.io API key is kept secret
- [ ] Input validation is implemented
- [ ] SQL injection protection is in place
- [ ] Authentication is added (for production)

---

## Maintenance

### Regular Tasks

1. **Update dependencies monthly:**

   ```bash
   npm outdated
   npm update
   ```

2. **Monitor logs:**

   - Check for errors
   - Monitor API usage
   - Track performance metrics

3. **Database maintenance:**

   - Vacuum/optimize tables
   - Review slow queries
   - Check disk usage

4. **Backup:**
   - Set up automated database backups
   - Test restore procedures

---

## Support & Resources

- **Railway Docs:** https://docs.railway.app
- **Vercel Docs:** https://vercel.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **Backboard.io Docs:** https://backboard.io/docs

---

**Your DevTime Capsule is now live! 🚀**

Remember to update your README.md with the live demo link!
