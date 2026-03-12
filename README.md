# Braintree PayPal Vault + PayPal Orders V2 Integration Test

This demo tests whether a billing agreement ID created through Braintree's vaulting process can be used directly with PayPal's Orders V2 API when both use the same PayPal client ID.

## Hypothesis

Can we vault a PayPal payment method using Braintree, extract the billing agreement ID, and then use that ID to create orders directly via PayPal's Orders V2 API?

## Project Structure

```
.
├── config.js           # Configuration file for credentials
├── server.js           # Node.js backend server
├── package.json        # Dependencies
├── public/
│   └── index.html      # Frontend demo page
└── README.md           # This file
```

## Prerequisites

1. **Braintree Sandbox Account**
   - Sign up at: https://www.braintreepayments.com/sandbox
   - Get your sandbox credentials:
     - Merchant ID
     - Public Key
     - Private Key

2. **PayPal Developer Account**
   - Sign up at: https://developer.paypal.com
   - Create a sandbox app to get:
     - Client ID
     - Client Secret
   - **IMPORTANT**: Use the SAME PayPal account that's linked to your Braintree sandbox

3. **Node.js**
   - Install Node.js 14+ from: https://nodejs.org

## Setup Instructions

### Step 1: Configure Credentials

Edit `config.js` and replace the placeholder values with your actual credentials:

```javascript
module.exports = {
  braintree: {
    merchantId: 'YOUR_BRAINTREE_MERCHANT_ID',
    publicKey: 'YOUR_BRAINTREE_PUBLIC_KEY',
    privateKey: 'YOUR_BRAINTREE_PRIVATE_KEY',
    environment: 'sandbox'
  },

  paypal: {
    clientId: 'AUS-78-lLNn1spgQkDuEoiyrQE2VYILSRLaX0ziWiH-AAE3cLg89Rt_AZmsb8zlaU0tpMjzS4jNSopMm',
    clientSecret: 'EPYopbex6MPFZxFYMiYoZaZOdCWkz474ZeS07Vu6L7QzRbS1hqIg1nsanl69M5HzsEVF2cHvd5A6aeXi',
    environment: 'sandbox',
    apiBase: 'https://api-m.sandbox.paypal.com'
  },

  server: {
    port: 3000
  }
};
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start the Server

```bash
npm start
```

The server will start at http://localhost:3000

### Step 4: Run the Test

1. Open your browser and navigate to http://localhost:3000
2. Click the PayPal button to vault your payment method via Braintree
3. Log in with a PayPal sandbox account
4. After vaulting, you'll see the billing agreement ID extracted
5. Click "Test PayPal Orders V2 API" to attempt creating an order with that ID
6. Review the results

## What This Demo Tests

### Step 1: Braintree Vaulting
- Uses Braintree's PayPal vault flow
- Creates a payment method token
- Extracts the billing agreement ID from the vaulted payment method

### Step 2: PayPal Orders V2 Integration
The demo attempts TWO different approaches to use the Braintree billing agreement ID:

**Attempt 1: Using `billing_agreement_id` field**
```javascript
{
  intent: 'CAPTURE',
  purchase_units: [{ amount: { currency_code: 'USD', value: '10.00' } }],
  payment_source: {
    paypal: {
      billing_agreement_id: 'B-XXXXX'  // From Braintree
    }
  }
}
```

**Attempt 2: Using `vault_id` field**
```javascript
{
  intent: 'CAPTURE',
  purchase_units: [{ amount: { currency_code: 'USD', value: '10.00' } }],
  payment_source: {
    paypal: {
      vault_id: 'B-XXXXX'  // From Braintree
    }
  }
}
```

### Step 3: Baseline Test
- Also includes a Braintree transaction test for comparison
- This should work normally as it uses Braintree's native API

## Expected Results

### Most Likely Outcome
The PayPal Orders V2 API will likely **reject** the Braintree billing agreement ID because:
- Braintree's vault tokens are scoped to Braintree's merchant account
- PayPal's Orders V2 expects vault IDs from PayPal's native vaulting system
- Even with the same PayPal client ID, the vault systems are separate

### Possible Error Responses
- `INVALID_PARAMETER_VALUE` - Billing agreement ID not recognized
- `PERMISSION_DENIED` - Billing agreement belongs to different merchant context
- `INVALID_VAULT_ID` - Vault ID format or source not supported

### If It Works
If the integration succeeds, you'll see:
- Order created successfully
- Order ID returned
- Ability to capture the order

This would indicate that cross-platform vault token usage IS possible.

## Server Console Output

The server logs detailed information about each step:

```
=== BRAINTREE VAULT SUCCESS ===
Payment Method Token: abc123
Billing Agreement ID: B-12345678XXXXX
Customer ID: customer_123
PayPal Email: buyer@example.com
================================

=== ATTEMPTING PAYPAL ORDER V2 WITH BRAINTREE BILLING AGREEMENT ID ===
Billing Agreement ID from Braintree: B-12345678XXXXX
Amount: 10.00
======================================================================

Attempt 1: Using billing_agreement_id field
Payload: { ... }
Attempt 1 FAILED: { error details }

Attempt 2: Using vault_id field
Payload: { ... }
Attempt 2 FAILED: { error details }
```

## Troubleshooting

### "Error generating client token"
- Check your Braintree credentials in config.js
- Ensure you're using sandbox credentials for sandbox environment

### "Error getting PayPal access token"
- Check your PayPal client ID and secret in config.js
- Verify they're from a sandbox app

### PayPal button doesn't appear
- Check browser console for JavaScript errors
- Ensure Braintree SDK is loading correctly
- Check that the server is running on port 3000

### "Customer not found"
- This happens if you refresh the page after vaulting
- The demo uses in-memory storage, so vault tokens are lost on restart
- Simply vault again to create a new token

## Code Structure

### Backend (server.js)

**Endpoints:**
- `GET /api/braintree/client-token` - Get Braintree client token
- `POST /api/braintree/vault-paypal` - Vault PayPal via Braintree
- `POST /api/paypal/create-order-with-vault` - Test PayPal Orders V2 with billing agreement ID
- `POST /api/braintree/create-transaction` - Create transaction via Braintree (baseline)
- `GET /api/vault-info/:customerId` - Get vaulted payment info

### Frontend (public/index.html)

**Key Functions:**
- `initBraintree()` - Initialize Braintree and render PayPal button
- `vaultPaymentMethod()` - Vault payment method and extract billing agreement ID
- `testPayPalOrderV2()` - Test PayPal Orders V2 API integration
- `testBraintreeTransaction()` - Baseline test using Braintree API

## Security Notes

**For Demo Purposes Only:**
- Credentials are in plain JavaScript files
- Vault tokens stored in memory (lost on restart)
- No authentication or user management
- Not suitable for production use

**For Production:**
- Store credentials in environment variables
- Use a proper database for vault tokens
- Implement user authentication
- Add proper error handling and logging
- Use HTTPS
- Validate all inputs
- Implement rate limiting

## Next Steps

After running the test:

1. **If it fails** (most likely):
   - Document the exact error messages
   - Consider using PayPal's native vaulting if you need Orders V2
   - Or continue using Braintree's transaction API for vaulted payments

2. **If it succeeds** (unexpected):
   - Test with different amounts
   - Test order capture
   - Test refunds
   - Document the working integration pattern
   - Verify it works in production environment

## Resources

- Braintree PayPal Vault: https://developer.paypal.com/braintree/docs/guides/paypal/vault
- PayPal Orders V2: https://developer.paypal.com/docs/api/orders/v2/
- PayPal Vault: https://developer.paypal.com/docs/api/vault/v2/
- Braintree SDK: https://developer.paypal.com/braintree/docs/start/overview

## License

MIT - Use at your own risk for testing purposes only.
