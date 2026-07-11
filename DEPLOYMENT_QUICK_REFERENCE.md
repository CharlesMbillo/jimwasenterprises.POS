# Deployment Quick Reference

Quick commands and links for deploying the Jimwas Enterprises POS to production.

## Before Deployment

### 1. Prepare Your Code
```bash
# macOS/Linux
./deploy.sh

# Windows
deploy.bat
```

### 2. Verify Everything
- [ ] TypeScript types check: `npm run typecheck`
- [ ] ESLint passes: `npm run lint`
- [ ] Build succeeds: `npm run build`
- [ ] All features tested locally: `npm run dev`

## Deploy to Vercel

### Option A: Via GitHub (Recommended - Automatic)
1. Push your code to GitHub main branch
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the GitHub repository
4. Add environment variables (see below)
5. Click "Deploy"

### Option B: Via Vercel CLI (Manual)
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

## Environment Variables

Set these in Vercel > Settings > Environment Variables (Production):

| Variable | Value | Source |
|----------|-------|--------|
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` | Supabase > Settings > API |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGc...` | Supabase > Settings > API |

## Post-Deployment

### 1. Verify Production
- [ ] URL loads without errors
- [ ] Login works
- [ ] Transactions process
- [ ] Data persists
- [ ] Payment methods work

### 2. Monitor
- Go to Vercel Project > Analytics
- Check Core Web Vitals
- Set up error alerts

### 3. Troubleshoot

| Issue | Solution |
|-------|----------|
| "Cannot find module" | Run `npm ci` locally, commit changes |
| Database errors | Verify env vars in Production, not Preview |
| Slow loading | Check Analytics for bottlenecks |
| Blank page | Check browser console for errors |
| 404 errors | Verify `vercel.json` rewrites configuration |

## Rollback (If Issues)

1. Go to Vercel > Deployments
2. Find last working deployment
3. Click "..." > "Promote to Production"
4. Verify rollback successful

## Important Links

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Vercel Project Settings**: https://vercel.com/dashboard/[project-name]/settings
- **Supabase Dashboard**: https://app.supabase.com
- **GitHub Repository**: https://github.com/CharlesMbillo/jimwasenterprises-POS

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **React Docs**: https://react.dev

## Deployment Checklist

```bash
# Run locally before deploying
npm ci                  # Clean install
npm run typecheck       # Check types
npm run lint            # Check code quality
npm run build           # Build for production
npm run preview         # Test production build
git push origin main    # Push to GitHub
```

Then monitor the Vercel deployment progress from the Deployments tab.

---

**Last Updated**: July 11, 2024
