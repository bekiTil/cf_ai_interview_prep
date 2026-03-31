# 🚀 Deployment Checklist

Follow these steps in order to deploy your InterviewAI application.

## ✅ Pre-Deployment

- [ ] Node.js 18+ installed
- [ ] Cloudflare account created (free tier works)
- [ ] Wrangler CLI installed globally: `npm install -g wrangler`

## 📦 Step 1: Install Dependencies

### Frontend
```bash
cd frontend
npm install
```

### Worker
```bash
cd ../worker
npm install
```

## 🔧 Step 2: Deploy Worker First

```bash
cd worker

# Login to Cloudflare (first time only)
npx wrangler login

# Deploy the worker
npx wrangler deploy
```

**Expected output:**
```
✨ Compiled Worker successfully
✨ Uploaded worker cf-ai-interview-worker
✨ Published cf-ai-interview-worker (X.XX sec)
   https://cf-ai-interview-worker.YOUR-SUBDOMAIN.workers.dev
```

**📝 IMPORTANT:** Copy the Worker URL from the output!

## 🔗 Step 3: Update Frontend Configuration

Open `/frontend/src/utils/constants.ts` and update the WORKER_URL:

```typescript
export const WORKER_URL = "https://cf-ai-interview-worker.YOUR-SUBDOMAIN.workers.dev";
```

Replace `YOUR-SUBDOMAIN` with your actual subdomain from Step 2.

## 🎨 Step 4: Build Frontend

```bash
cd ../frontend
npm run build
```

**Expected output:**
```
vite v5.x.x building for production...
✓ X modules transformed.
dist/index.html                   X.XX kB
dist/assets/index-XXXXX.js        XXX.XX kB
✓ built in X.XXs
```

## 🌐 Step 5: Deploy Frontend to Cloudflare Pages

### Option A: CLI Deployment (Fastest)

```bash
npx wrangler pages deploy dist --project-name=interview-ai
```

### Option B: GitHub Integration (Recommended for continuous deployment)

1. Push your code to GitHub
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Pages**
3. Click **Create a project** → **Connect to Git**
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `frontend`
6. Click **Save and Deploy**

## ✅ Step 6: Verify Deployment

### Test Worker
```bash
curl https://cf-ai-interview-worker.YOUR-SUBDOMAIN.workers.dev/chat \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","sessionId":"test","phase":"discussion"}'
```

Should return JSON with `{ "reply": "...", "approved": false }`

### Test Frontend
1. Open your Cloudflare Pages URL: `https://interview-ai.pages.dev`
2. You should see the loading screen
3. Click "Allow" when prompted for microphone access
4. Start interview!

## 🔍 Troubleshooting

### Worker Deployment Issues

**Error: "Durable Objects not enabled"**
```bash
# Enable in Cloudflare Dashboard:
# Workers & Pages → Your Worker → Settings → Durable Objects
```

**Error: "AI binding not found"**
```bash
# Enable Workers AI in Cloudflare Dashboard:
# Workers & Pages → Your Worker → Settings → Bindings → AI
```

### Frontend Build Issues

**Error: "Module not found"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Error: "WORKER_URL not defined"**
- Make sure you updated `/frontend/src/utils/constants.ts` with your Worker URL

### Runtime Issues

**Error: "Microphone permission denied"**
- Frontend must be served over HTTPS (Cloudflare Pages handles this automatically)
- Click the lock icon in browser → Allow microphone

**Error: "Python environment not loading"**
- Check browser console for errors
- Pyodide loads from CDN - ensure CDN is accessible
- Clear browser cache and reload

**Error: "Failed to transcribe audio"**
- Verify Worker URL is correct in constants.ts
- Check browser Network tab for 404/500 errors
- Verify Worker is deployed and accessible

## 📊 Post-Deployment Checks

- [ ] Frontend loads without errors
- [ ] Loading screen shows and transitions
- [ ] Microphone permission requested
- [ ] AI asks an interview question
- [ ] Voice recording works (waveform visible)
- [ ] Transcription works
- [ ] AI responds to user input
- [ ] Approach approval works (AI says [APPROACH_APPROVED])
- [ ] Coding editor unlocks after approval
- [ ] Python code runs in browser
- [ ] Submit for feedback works
- [ ] Feedback scores displayed correctly

## 🎉 Success!

Your InterviewAI app is now live! Share the link:
- `https://interview-ai.pages.dev` (or your custom domain)

## 📈 Optional: Custom Domain

### Add Custom Domain to Pages

1. Cloudflare Dashboard → **Pages** → Your project
2. **Custom domains** → **Set up a custom domain**
3. Enter your domain (e.g., `interview.yourdomain.com`)
4. Follow DNS setup instructions

### Add Custom Domain to Worker (optional)

1. Workers & Pages → Your Worker → **Triggers**
2. **Add Custom Domain**
3. Enter domain and follow instructions

## 🔄 Future Deployments

### Update Worker
```bash
cd worker
npx wrangler deploy
```

### Update Frontend
```bash
cd frontend
npm run build
npx wrangler pages deploy dist --project-name=interview-ai
```

Or push to GitHub if using Git integration.

## 📝 Monitoring

Check logs and analytics:
- **Worker logs**: `cd worker && npx wrangler tail`
- **Pages analytics**: Cloudflare Dashboard → Pages → Your project → Analytics
- **Worker analytics**: Cloudflare Dashboard → Workers & Pages → Your worker → Metrics

---

Need help? Check the [README.md](./README.md) for detailed documentation.
