# Quick Start Guide

Get the application running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm installed
- Your Braintree and PayPal sandbox credentials

## Local Development (5 min)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Credentials

Edit the `.env` file and replace the placeholders with your actual credentials:

```bash
nano .env
```

Or use your preferred editor to update:
```
BRAINTREE_MERCHANT_ID=your_actual_merchant_id
BRAINTREE_PUBLIC_KEY=your_actual_public_key
BRAINTREE_PRIVATE_KEY=your_actual_private_key
PAYPAL_CLIENT_ID=your_actual_paypal_client_id
PAYPAL_CLIENT_SECRET=your_actual_paypal_client_secret
```

### 3. Start the Server
```bash
npm start
```

You should see:
```
Server running on http://localhost:3000
Open your browser and navigate to the URL above
```

### 4. Open in Browser

Open http://localhost:3000 in your web browser.

### 5. Test the Application

1. Click "Check Braintree Configuration" - should show ✓ success
2. Click the PayPal button to vault a payment method
3. Log in with a PayPal sandbox account
4. Review the billing agreement ID extracted
5. Test PayPal Orders V2 API integration

---

## Deploy to Render.com

### 1. Push to GitHub

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Create Render Account

Go to [render.com](https://render.com) and sign up.

### 3. Deploy Web Service

1. Click "New +" → "Web Service"
2. Select your GitHub repository
3. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add environment variables (see DEPLOYMENT.md)
5. Click "Create Web Service"

### 4. Wait for Deployment

Render will build and deploy your app. You'll get a URL like:
```
https://braintree-paypal-test.onrender.com
```

---

## Troubleshooting

### "Cannot find module" Error

```bash
npm install
```

### Server won't start

Check that PORT 3000 is not in use:
```bash
# macOS/Linux
lsof -i :3000

# Windows
netstat -ano | findstr :3000
```

### Braintree connection fails

1. Check credentials in `.env` file
2. Verify you have sandbox credentials, not production
3. Verify Braintree PayPal is enabled in sandbox account

### PayPal button not appearing

Check browser console (F12) for JavaScript errors.

---

## Next Steps

- Read [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide
- Check [README.md](./README.md) for project details
- Review [server.js](./server.js) to understand the backend API

---

## Support

- Render Docs: https://render.com/docs
- Braintree Docs: https://developer.paypal.com/braintree/docs
- PayPal Docs: https://developer.paypal.com/docs

---

**Having issues?** Check DEPLOYMENT.md Troubleshooting section.
