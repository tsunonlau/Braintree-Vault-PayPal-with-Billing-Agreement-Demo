# Render.com Deployment Checklist

Use this checklist to track your deployment progress.

---

## 📋 Pre-Deployment (Local Setup)

- [ ] **Credentials rotated**: Generated new API keys in Braintree and PayPal
  - Braintree: https://sandbox.braintreegateway.com/
  - PayPal: https://developer.paypal.com/

- [ ] **Local environment file created**: `.env` file exists with credentials
  ```bash
  ls -la | grep .env
  ```

- [ ] **Dependencies installed**: `node_modules` folder exists
  ```bash
  npm install
  ```

- [ ] **Local server tested**: App runs on http://localhost:3000
  ```bash
  npm start
  # Should see: "Server running on http://localhost:3000"
  ```

- [ ] **Configuration verified**: Click "Check Braintree Configuration" on localhost
  - Should show ✓ success
  - Merchant ID matches your credentials

- [ ] **All files updated**: Check these files were modified/created
  ```bash
  git status
  ```
  Should show:
  - config.js (modified)
  - package.json (modified)
  - .gitignore (modified)
  - .env (new)
  - .env.example (new)
  - render.yaml (new)
  - DEPLOYMENT.md (new)
  - QUICK_START.md (new)
  - SETUP_SUMMARY.md (new)
  - DEPLOY_CHECKLIST.md (new - this file)

---

## 🐙 GitHub Setup

- [ ] **GitHub account created**: https://github.com/

- [ ] **GitHub repository created**: New private/public repository created
  - Name: `billing-agreement-test` (or your choice)
  - Description: "Test Braintree vaulted PayPal billing agreement with PayPal Orders V2 API"

- [ ] **Git remote added**: Repository linked locally
  ```bash
  git remote -v
  # Should show your GitHub URL
  ```

- [ ] **Changes committed**: All files added and committed
  ```bash
  git add .
  git commit -m "Prepare for Render deployment"
  ```

- [ ] **Code pushed to GitHub**: Main branch pushed
  ```bash
  git push -u origin main
  ```
  - Check: https://github.com/YOUR_USERNAME/billing-agreement-test
  - Files should appear on GitHub

- [ ] **Sensitive files NOT in repo**: Verify .env not committed
  ```bash
  git check-ignore .env
  # Should return: .env
  ```

---

## 🚀 Render Deployment

- [ ] **Render account created**: https://render.com/

- [ ] **GitHub connected to Render**:
  1. Click profile icon → Account
  2. Click "Connected Services"
  3. Click "Connect" next to GitHub
  4. Authorize Render

- [ ] **New web service created**:
  1. Click "New +" → "Web Service"
  2. Select your GitHub repository
  3. Click "Connect"

- [ ] **Basic settings configured**:
  - [ ] Name: `braintree-paypal-test`
  - [ ] Runtime: `Node`
  - [ ] Build Command: `npm install`
  - [ ] Start Command: `npm start`
  - [ ] Plan: `Free` (or Starter)

- [ ] **All environment variables added**: 10 variables set
  - [ ] BRAINTREE_MERCHANT_ID
  - [ ] BRAINTREE_PUBLIC_KEY
  - [ ] BRAINTREE_PRIVATE_KEY
  - [ ] BRAINTREE_ENV
  - [ ] PAYPAL_CLIENT_ID
  - [ ] PAYPAL_CLIENT_SECRET
  - [ ] PAYPAL_ENV
  - [ ] PAYPAL_API_BASE
  - [ ] NODE_ENV
  - ~~PORT~~ (Do NOT set - Render assigns automatically)

- [ ] **Deployment started**: Clicked "Create Web Service"
  - Watch the build logs scroll
  - Should see: "Build succeeded"
  - Should see: "Deploying..."
  - Should see: "Your service is live at: https://..."

---

## ✅ Post-Deployment Verification

- [ ] **Service is running**: Check Render dashboard
  - Status should show: "Live"
  - No error messages

- [ ] **Health check passed**: Service passed health check
  - Render dashboard → Logs should show no errors
  - Should not see: "Failed to start"

- [ ] **Basic connectivity test**: Service responds to requests
  ```bash
  curl https://YOUR_SERVICE_NAME.onrender.com
  # Should return HTML (homepage)
  ```

- [ ] **API endpoint test**: Configuration endpoint works
  ```bash
  curl https://YOUR_SERVICE_NAME.onrender.com/api/braintree/check-config
  # Should return JSON with configuration info
  ```

- [ ] **Browser test**: Open in web browser
  - Open: https://YOUR_SERVICE_NAME.onrender.com
  - Should see: Application UI
  - Should see: PayPal button area
  - Should NOT see: JavaScript errors (F12 console)

- [ ] **Braintree config check**: Click button on deployed site
  - Open: https://YOUR_SERVICE_NAME.onrender.com
  - Click: "Check Braintree Configuration"
  - Should show: ✓ success
  - Should show: Your Merchant ID
  - Should show: Environment: sandbox

---

## 🧪 Full Integration Test

- [ ] **PayPal vault flow works**:
  1. Click the PayPal button
  2. Log in with PayPal sandbox account
  3. Approve the billing agreement
  4. Should see: Billing Agreement ID extracted
  5. Should see: Customer ID displayed

- [ ] **Step 2 appears after vaulting**:
  - "Step 2: Test PayPal Orders V2 with Billing Agreement ID" should appear

- [ ] **Test PayPal Orders V2 button works**:
  1. Enter amount (default 10.00)
  2. Click "Test PayPal Orders V2 API"
  3. Should return error (expected - testing compatibility)
  4. Or success (unexpected but indicates integration works)
  5. Either way, should get response with details

- [ ] **Baseline test works**:
  1. Click "Test Braintree Transaction (Baseline)"
  2. Should succeed (creates real Braintree transaction)
  3. Should show Transaction ID
  4. Should show Status: "submitted_for_settlement" or similar

---

## 🔒 Security Verification

- [ ] **No credentials in source**: Verify config.js uses env vars
  ```bash
  grep -i "YOUR_BRAINTREE_MERCHANT_ID" config.js
  # Should return results (showing placeholder text, not real values)
  ```

- [ ] **No .env file in repo**: Verify .env not committed
  ```bash
  git log --all -- .env
  # Should return: "fatal: your current branch 'main' does not have any commits yet"
  # Or show no results
  ```

- [ ] **Credentials only in Render dashboard**: Set in environment, not in code
  - Render dashboard → Environment tab
  - All 10 variables should be listed
  - Values should be hidden (showing asterisks)

- [ ] **HTTPS enabled**: Check URL uses HTTPS
  - Should be: `https://YOUR_SERVICE_NAME.onrender.com`
  - Should NOT be: `http://...`

---

## 📊 Monitoring & Logs

- [ ] **View Render logs**: Check deployment logs
  1. Go to Render dashboard
  2. Click "Logs" tab
  3. Should see: "Server running on port..." messages
  4. Should NOT see: "Error" messages

- [ ] **Check recent deployments**: Verify auto-deploy works
  1. Go to Render dashboard
  2. Click "Deployments" tab
  3. Should see: At least one successful deployment
  4. Should NOT see: Failed deployments

- [ ] **Monitor for errors**: Service should be stable
  - Check logs for past hour
  - Should NOT see: Repeated errors
  - Should NOT see: Out of memory errors

---

## 🔄 Auto-Deploy Testing (Optional)

- [ ] **Make a test change locally**:
  ```bash
  # Edit a file (e.g., add a comment to server.js)
  echo "// Test change" >> server.js
  ```

- [ ] **Commit and push**:
  ```bash
  git add .
  git commit -m "Test auto-deploy"
  git push origin main
  ```

- [ ] **Watch Render deploy**:
  1. Go to Render dashboard
  2. Click "Deployments" tab
  3. Should see: New deployment in progress
  4. Should see: "Build in progress"
  5. Should see: "Deploying"
  6. Should see: "Live" within 1-2 minutes

- [ ] **Verify auto-deploy worked**:
  ```bash
  curl https://YOUR_SERVICE_NAME.onrender.com
  # Should get response without errors
  ```

---

## 📈 Performance Check (Optional)

- [ ] **Response time acceptable**: API responds quickly
  ```bash
  time curl https://YOUR_SERVICE_NAME.onrender.com/api/braintree/check-config
  # Should be < 500ms for local testing
  # May be slower on free tier (1-2 seconds acceptable)
  ```

- [ ] **No memory leaks**: Service stable over time
  - Monitor logs for 5-10 minutes
  - Should NOT see: Increasing memory usage
  - Should NOT see: Service restart messages

---

## 🎉 Completion

- [ ] **All checks passed**: ✅ Deployment successful!

- [ ] **Documentation reviewed**: Understand how to use
  - [ ] Read: QUICK_START.md
  - [ ] Bookmark: DEPLOYMENT.md
  - [ ] Share: SETUP_SUMMARY.md with team

- [ ] **Team notified**: Share the deployment URL
  - URL: https://YOUR_SERVICE_NAME.onrender.com
  - Status: Live and ready for testing
  - Access: Public/Private (based on repository setting)

---

## 📞 Troubleshooting Index

If you encounter issues, refer to:

| Problem | Solution |
|---------|----------|
| Build failed | See DEPLOYMENT.md → Build Failed section |
| Service won't start | See DEPLOYMENT.md → Service Won't Start section |
| Environment variables not loaded | See DEPLOYMENT.md → Environment Variables section |
| PayPal button missing | See DEPLOYMENT.md → PayPal Button Not Appearing section |
| Braintree connection fails | See DEPLOYMENT.md → Configuration Error section |
| Auto-deploy not working | Go to Render dashboard → Settings → Enable Auto-Deploy |

---

## 📝 Notes

Use this section to track any custom configurations or notes:

```
[Add any project-specific notes here]
```

---

## ✨ Next Steps After Deployment

1. **Test the app thoroughly** - Full integration test
2. **Share with team** - Provide deployment URL
3. **Document custom changes** - If any modifications made
4. **Set up monitoring** - Enable Render's monitoring (optional)
5. **Plan production** - Consider database integration if needed

---

**Deployment Date**: ____________________

**Deployed By**: ____________________

**Service URL**: ____________________

**Status**: 🟢 ✅ Ready for Production

---

*Last Updated: 2026-03-12*

*For questions, see DEPLOYMENT.md or QUICK_START.md*
