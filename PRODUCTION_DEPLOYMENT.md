# Production Deployment Guide - Jimwas Enterprises POS

This guide walks you through deploying the Jimwas Enterprises POS application to Vercel for production use.

## Prerequisites

- GitHub account with the jimwasenterprises-POS repository
- Vercel account (free or paid)
- Supabase project with configured database
- Domain name (optional but recommended)

## Step 1: Prepare Supabase Credentials

1. Go to your Supabase project settings: https://app.supabase.com
2. Navigate to **Project Settings > API**
3. Copy the following:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** → `VITE_SUPABASE_ANON_KEY`
4. Keep these values safe - you'll need them for Vercel

## Step 2: Deploy to Vercel

### Option A: Using Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Click **Add New... > Project**
3. Select **Import Git Repository**
4. Search for and select `jimwasenterprises-POS`
5. Click **Import**

### Configuration Settings

When prompted on the **Import Project** page:

- **Framework Preset**: Vite (auto-detected)
- **Build Command**: `npm run build` (auto-filled)
- **Output Directory**: `dist` (auto-filled)
- **Install Command**: `npm ci` (auto-filled)

### Step 3: Add Environment Variables

After clicking **Deploy**, you'll be redirected to project settings:

1. Go to **Settings > Environment Variables**
2. Add the following variables:

   | Key | Value | Type |
   |-----|-------|------|
   | `VITE_SUPABASE_URL` | Your Supabase project URL | Plaintext |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key | Plaintext |

3. Select **Production** for all variables
4. Click **Save**

### Step 4: Trigger Deployment

1. Go to the **Deployments** tab
2. You should see a deployment in progress
3. Wait for it to complete (typically 2-5 minutes)
4. Once complete, click the generated URL to test the application

## Step 5: Custom Domain (Optional)

1. Go to **Settings > Domains**
2. Click **Add**
3. Enter your domain name
4. Follow the DNS configuration instructions for your domain provider
5. Update your domain's nameservers or add CNAME records as instructed

## Step 6: Verify Production Setup

### Security Checklist

- [ ] Environment variables are set for Production
- [ ] Supabase project has Row-Level Security (RLS) enabled on all tables
- [ ] Supabase project firewall is configured (if using paid tier)
- [ ] Vercel project is set to Production deployment
- [ ] SSL certificate is active (automatic with Vercel)

### Functionality Tests

After deployment, test the following:

1. **Authentication**: Login with your credentials
2. **POS Operations**: Create transactions, add products, manage customers
3. **Data Sync**: Verify data persists after page refresh
4. **Offline Detection**: Check network error handling
5. **Mobile Responsiveness**: Test on mobile device

## Monitoring & Maintenance

### View Logs

1. Go to **Deployments** tab
2. Click on a deployment
3. Check **Functions** and **Web Analytics** tabs
4. View real-time logs in **Live** tab

### Enable Analytics

Vercel automatically tracks Core Web Vitals:

1. Go to **Analytics** tab
2. Monitor LCP, CLS, and INP metrics
3. Set up alerts for performance degradation

### Automatic Deployments

Each push to the main branch automatically triggers a new deployment:

1. Go to **Settings > Git**
2. Verify **Vercel for GitHub** is connected
3. Check **Automatic Deployments** is enabled

## Troubleshooting

### Build Fails

**Error**: `npm ERR! missing script: "build"`
- **Solution**: Ensure `package.json` has a build script

**Error**: `Module not found`
- **Solution**: Run `npm install` locally and verify all dependencies are in `package.json`

### Environment Variables Not Working

**Symptoms**: App loads but shows database errors
- **Solution**:
  1. Verify variables are added to Production environment
  2. Check variable names exactly match (case-sensitive)
  3. Redeploy after adding variables: **Deployments > ... > Redeploy**

### Supabase Connection Errors

**Error**: `Failed to connect to Supabase`
- **Solution**:
  1. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
  2. Check Supabase project is active and not paused
  3. Ensure Supabase CORS settings allow your domain
  4. Check browser console for exact error message

### Performance Issues

**Symptoms**: App loads slowly in production
- **Solutions**:
  1. Check **Analytics > Web Vitals** for bottlenecks
  2. Enable **Vercel Analytics** for detailed insights
  3. Optimize images in `public/` folder
  4. Use Lighthouse DevTools to profile

## Rollback

If deployment has issues:

1. Go to **Deployments** tab
2. Find the last stable deployment
3. Click **... > Promote to Production**
4. Verify the rollback was successful

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Vite Documentation**: https://vitejs.dev/
- **Supabase Documentation**: https://supabase.com/docs
- **React Documentation**: https://react.dev

## Next Steps

After successful deployment:

1. Set up error tracking with Sentry (optional)
2. Configure custom domain with email
3. Set up backup strategy for Supabase database
4. Plan monitoring and alerting
5. Document access credentials securely
