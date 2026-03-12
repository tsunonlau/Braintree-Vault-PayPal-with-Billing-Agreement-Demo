# Deployment Guide - Render.com

This guide provides step-by-step instructions for deploying the Braintree PayPal Vault Test application to Render.com.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Pre-Deployment Setup](#pre-deployment-setup)
3. [Upload to GitHub](#upload-to-github)
4. [Deploy to Render](#deploy-to-render)
5. [Verify Deployment](#verify-deployment)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- GitHub account
- Render.com account (free)
- Braintree sandbox credentials (Merchant ID, Public Key, Private Key)
- PayPal Developer credentials (Client ID, Client Secret)
- Node.js 18+ (for local testing)

---

## Pre-Deployment Setup

### 1. Verify Configuration Files

The project includes the following configuration files:

- **config.js** - Uses environment variables for security
- **render.yaml** - Render deployment configuration
- **.env.example** - Environment variable template
- **.gitignore** - Prevents committing sensitive data

### 2. Test Locally

Before deploying, test the application locally:

```bash
# Copy environment variables template
cp .env.example .env

# Edit .env with your actual credentials
nano .env

# Install dependencies
npm install

# Start the server
npm start

# Open http://localhost:3000 in your browser
```

### 3. Rotate Your Credentials

**IMPORTANT:** The credentials in `config.js` and README.md are exposed in the repository history. You should rotate them:

1. Log in to your Braintree sandbox account
2. Generate new API keys
3. Log in to your PayPal Developer account
4. Create a new sandbox app with fresh credentials
5. Update your local `.env` file with new credentials

---

## Upload to GitHub

### 1. Initialize Git Repository (if not already done)

```bash
cd /Users/tslau/Desktop/BillingAgreementTest
git init
```

### 2. Add Files to Git

```bash
# Add all files
git add .

# Review what will be committed
git status

# Commit the changes
git commit -m "Initial commit: Braintree PayPal vault test application

- Move credentials to environment variables
- Add Render deployment configuration
- Update .gitignore for sensitive files
- Add deployment documentation"
```

### 3. Create GitHub Repository

1. Go to [github.com](https://github.com)
2. Click "New Repository"
3. Name it: `billing-agreement-test`
4. Description: "Test Braintree vaulted PayPal billing agreement with PayPal Orders V2 API"
5. Choose "Public" or "Private" (Private recommended for security)
6. Do NOT initialize with README (we already have one)
7. Click "Create repository"

### 4. Push to GitHub

```bash
# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/billing-agreement-test.git

# Verify remote
git remote -v

# Push to GitHub
git branch -M main
git push -u origin main
```

You should see:
```
Enumerating objects: XX, done.
Counting objects: 100% (XX/XX), done.
...
To https://github.com/YOUR_USERNAME/billing-agreement-test.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

---

## Deploy to Render

### 1. Sign Up / Log In to Render

Go to [render.com](https://render.com) and sign in (or sign up if new).

### 2. Connect GitHub Account

1. Click your profile icon (top right) → "Account"
2. Click "Connected Services"
3. Click "Connect" next to GitHub
4. Authorize Render to access your GitHub account
5. Select your repository permissions

### 3. Create a New Web Service

1. Click "New +" button (top right)
2. Select "Web Service"
3. Find and select your `billing-agreement-test` repository
4. Click "Connect"

### 4. Configure Deployment Settings

**Basic Settings:**
- **Name**: `braintree-paypal-test`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Plan**: `Free` (or Starter if you need more resources)

**Advanced Settings:**
- **Auto-Deploy**: Enable (auto-deploys on git push)
- **Health Check Path**: `/`

### 5. Add Environment Variables

Before clicking "Create Web Service", you must add environment variables. Click "Add Environment Variable" for each:

```
BRAINTREE_MERCHANT_ID = your_braintree_merchant_id
BRAINTREE_PUBLIC_KEY = your_braintree_public_key
BRAINTREE_PRIVATE_KEY = your_braintree_private_key
BRAINTREE_ENV = sandbox
PAYPAL_CLIENT_ID = your_paypal_client_id
PAYPAL_CLIENT_SECRET = your_paypal_client_secret
PAYPAL_ENV = sandbox
PAYPAL_API_BASE = https://api-m.sandbox.paypal.com
NODE_ENV = production
```

**IMPORTANT**: Do NOT include a `PORT` variable. Render automatically assigns the port.

### 6. Deploy

Click "Create Web Service" and wait for deployment to complete.

You'll see:
```
Build started...
Building...
Build succeeded
Deploying...
Your service is live at: https://braintree-paypal-test.onrender.com
```

---

## Verify Deployment

### 1. Check Service Health

After deployment completes, test the service:

```bash
# Replace with your actual Render URL
RENDER_URL="https://braintree-paypal-test.onrender.com"

# Check if service is running
curl $RENDER_URL

# Check Braintree configuration
curl $RENDER_URL/api/braintree/check-config

# Check if static files load
curl $RENDER_URL/index.html | head -20
```

### 2. Test in Browser

1. Open https://braintree-paypal-test.onrender.com in your browser
2. You should see the application with the PayPal button
3. Click "Check Braintree Configuration" button
4. Verify the configuration is correct

### 3. Full Integration Test

1. Click "Check Braintree Configuration" - should show success
2. Click the PayPal button to vault a payment method
3. Log in with a PayPal sandbox account
4. Verify the billing agreement ID is extracted
5. Click "Test PayPal Orders V2 API" to test the integration

---

## Updating Deployment

### Automatic Deployment (Recommended)

When `Auto-Deploy` is enabled:
1. Make code changes locally
2. Commit changes: `git commit -m "Your message"`
3. Push to GitHub: `git push origin main`
4. Render automatically rebuilds and deploys

### Manual Deployment

If you need to manually trigger a deployment:

1. Go to your Render service dashboard
2. Click "Deployments" tab
3. Click "Deploy latest" button

### Updating Environment Variables

1. Go to your Render service dashboard
2. Click "Environment" tab
3. Edit the variable
4. Render will automatically restart the service

---

## Troubleshooting

### Service Won't Start

**Error**: "Build failed" or "Deployment failed"

**Solutions**:
1. Check build logs in Render dashboard
2. Verify `package.json` is correct
3. Verify all dependencies are in `package.json`
4. Check for syntax errors: `npm install && npm start` locally

### "Cannot find module" Error

**Solution**: Run locally first:
```bash
npm install
npm start
```

If it works locally but fails on Render, clear Render's build cache:
1. Go to service dashboard
2. Click "Settings"
3. Click "Clear Build Cache"
4. Click "Deploy" to retry

### Environment Variables Not Loading

**Error**: "Cannot read property 'merchantId' of undefined"

**Solutions**:
1. Verify all environment variables are set in Render dashboard
2. Restart the service (click "Reboot Instance")
3. Check variable names match exactly (case-sensitive)
4. Verify no typos in variable names

### PayPal Button Not Appearing

**Possible Causes**:
1. Braintree SDK not loading (check browser console for errors)
2. Client token generation failed (check Braintree credentials)
3. JavaScript error on page (press F12 to open developer tools)

**Solutions**:
1. Verify Braintree credentials are correct in environment variables
2. Check browser console for errors: Press F12 → Console tab
3. Check Render logs: Go to dashboard → Logs

### "PAYPAL_INVALID_PAYMENT_OPTION" Error

**Cause**: PayPal vault is not enabled in Braintree account

**Solution**:
1. Log in to Braintree sandbox: https://sandbox.braintreegateway.com/
2. Go to Settings → Processing
3. Find PayPal section and ensure it's enabled
4. Enable "Billing Agreements" (vault)
5. Link a PayPal sandbox Business account

---

## Security Notes

⚠️ **Important Security Considerations**:

1. **Environment Variables**: Never commit `.env` files or hardcoded credentials
2. **Rotate Credentials**: Regularly rotate your API keys
3. **HTTPS**: Render provides free HTTPS (enabled by default)
4. **In-Memory Storage**: This app uses in-memory storage. Data is lost when service restarts. For production, integrate a database.
5. **Rate Limiting**: Not implemented. Add for production use.
6. **Authentication**: Not implemented. Add user authentication for production.

---

## Production Recommendations

For production deployments, consider:

1. **Database**: Migrate from in-memory to PostgreSQL/MongoDB
2. **Authentication**: Add user login/registration
3. **Error Handling**: Improve error messages and logging
4. **Input Validation**: Validate all user inputs
5. **CORS**: Add CORS configuration if needed
6. **Rate Limiting**: Add rate limiting to prevent abuse
7. **Monitoring**: Enable logs and monitoring
8. **HTTPS**: Already provided by Render
9. **Backup**: Enable automatic backups if using a database

---

## Support

For Render.com support: https://render.com/docs

For questions about this deployment: Check the project README.md

---

## Quick Reference

**Common Render Dashboard Links:**
- View Logs: Dashboard → Logs
- Restart Service: Dashboard → Reboot Instance
- Update Environment: Dashboard → Environment
- View Deployments: Dashboard → Deployments
- Edit Settings: Dashboard → Settings

**Common Commands:**
```bash
# Test locally before deploying
npm install && npm start

# Push changes to trigger auto-deploy
git add . && git commit -m "message" && git push origin main

# View Render logs
# (Use Render dashboard - no CLI command available)
```

---

Last Updated: 2026-03-12
