const express = require('express');
const bodyParser = require('body-parser');
const braintree = require('braintree');
const axios = require('axios');
const config = require('./config');

const app = express();
app.use(bodyParser.json());
app.use(express.static('public'));

// Initialize Braintree Gateway
const gateway = new braintree.BraintreeGateway({
  environment: config.braintree.environment === 'sandbox'
    ? braintree.Environment.Sandbox
    : braintree.Environment.Production,
  merchantId: config.braintree.merchantId,
  publicKey: config.braintree.publicKey,
  privateKey: config.braintree.privateKey
});

// Store for demo purposes (in production, use a database)
const vaultedTokens = {};

/**
 * Generate Braintree client token
 */
app.get('/api/braintree/client-token', async (req, res) => {
  try {
    const customerId = req.query.customerId;

    const tokenOptions = {
      merchantAccountId: config.braintree.merchantAccountId || undefined
    };

    // If customerId provided, include it in the client token
    // This is REQUIRED for vault flow to work properly
    if (customerId) {
      tokenOptions.customerId = customerId;
    }

    const response = await gateway.clientToken.generate(tokenOptions);
    res.json({ clientToken: response.clientToken });
  } catch (error) {
    console.error('Error generating client token:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Create or retrieve customer for vault flow
 */
app.post('/api/braintree/get-or-create-customer', async (req, res) => {
  const { customerId } = req.body;

  try {
    let customer;

    // Check if customer already exists
    if (customerId && vaultedTokens[customerId]) {
      customer = { id: customerId };
      console.log('Using existing customer:', customerId);
    } else {
      // Create new customer
      const customerResult = await gateway.customer.create({
        email: `test-${Date.now()}@example.com`
      });
      customer = customerResult.customer;
      console.log('Created new customer:', customer.id);
    }

    // Generate client token WITH customer ID (required for vault flow)
    const response = await gateway.clientToken.generate({
      customerId: customer.id,
      merchantAccountId: config.braintree.merchantAccountId || undefined
    });

    res.json({
      success: true,
      customerId: customer.id,
      clientToken: response.clientToken
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Vault PayPal payment method using Braintree
 */
app.post('/api/braintree/vault-paypal', async (req, res) => {
  const { nonce, customerId, deviceData } = req.body;

  if (!customerId) {
    return res.status(400).json({
      error: 'customerId is required. Please call /api/braintree/get-or-create-customer first.'
    });
  }

  try {
    // Create payment method
    const paymentMethodOptions = {
      customerId: customerId,
      paymentMethodNonce: nonce,
      options: {
        verifyCard: false
      }
    };

    // Add device data if available
    if (deviceData) {
      paymentMethodOptions.deviceData = deviceData;
    }

    const result = await gateway.paymentMethod.create(paymentMethodOptions);

    if (result.success) {
      const paymentMethod = result.paymentMethod;

      // Extract billing agreement ID
      // For PayPal, the billing agreement ID is available in the payment method
      const billingAgreementId = paymentMethod.billingAgreementId;

      // Store vault information
      vaultedTokens[customerId] = {
        paymentMethodToken: paymentMethod.token,
        billingAgreementId: billingAgreementId,
        email: paymentMethod.email,
        customerId: customerId,
        deviceData: deviceData,
        createdAt: new Date().toISOString()
      };

      console.log('=== BRAINTREE VAULT SUCCESS ===');
      console.log('Payment Method Token:', paymentMethod.token);
      console.log('Billing Agreement ID:', billingAgreementId);
      console.log('Customer ID:', customerId);
      console.log('PayPal Email:', paymentMethod.email);
      console.log('================================');

      res.json({
        success: true,
        customerId: customerId,
        paymentMethodToken: paymentMethod.token,
        billingAgreementId: billingAgreementId,
        email: paymentMethod.email
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('Error vaulting payment method:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get PayPal OAuth token
 */
async function getPayPalAccessToken() {
  const auth = Buffer.from(
    `${config.paypal.clientId}:${config.paypal.clientSecret}`
  ).toString('base64');

  try {
    const response = await axios.post(
      `${config.paypal.apiBase}/v1/oauth2/token`,
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );
    return response.data.access_token;
  } catch (error) {
    console.error('Error getting PayPal access token:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Create PayPal Order using billing agreement ID from Braintree
 * THIS IS THE EXPERIMENTAL PART - Testing if Braintree's billing agreement ID works with PayPal Orders V2
 */
app.post('/api/paypal/create-order-with-vault', async (req, res) => {
  const { customerId, amount } = req.body;

  try {
    // Retrieve vaulted token info
    const vaultInfo = vaultedTokens[customerId];
    if (!vaultInfo) {
      return res.status(404).json({ error: 'Customer not found or no vaulted payment method' });
    }

    const accessToken = await getPayPalAccessToken();
    const billingAgreementId = vaultInfo.billingAgreementId;

    console.log('=== ATTEMPTING PAYPAL ORDER V2 WITH BRAINTREE BILLING AGREEMENT ID ===');
    console.log('Billing Agreement ID from Braintree:', billingAgreementId);
    console.log('Amount:', amount);
    console.log('======================================================================');

    // Attempt 1: Using billing_agreement_id directly
    try {
      const orderPayload = {
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: 'USD',
            value: amount || '10.00'
          }
        }],
        payment_source: {
          paypal: {
            billing_agreement_id: billingAgreementId,
            experience_context: {
              payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
              user_action: 'PAY_NOW'
            }
          }
        }
      };

      console.log('Attempt 1: Using billing_agreement_id field');
      console.log('Payload:', JSON.stringify(orderPayload, null, 2));

      const response = await axios.post(
        `${config.paypal.apiBase}/v2/checkout/orders`,
        orderPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
            'PayPal-Request-Id': `req-${Date.now()}`
          }
        }
      );

      console.log('SUCCESS! Order created with billing_agreement_id');
      console.log('Order ID:', response.data.id);
      console.log('Order Status:', response.data.status);

      return res.json({
        success: true,
        method: 'billing_agreement_id',
        orderId: response.data.id,
        orderStatus: response.data.status,
        orderDetails: response.data
      });
    } catch (error1) {
      console.log('Attempt 1 FAILED:', error1.response?.data || error1.message);

      // Attempt 2: Using vault_id (likely won't work but worth trying)
      try {
        const orderPayload2 = {
          intent: 'CAPTURE',
          purchase_units: [{
            amount: {
              currency_code: 'USD',
              value: amount || '10.00'
            }
          }],
          payment_source: {
            paypal: {
              vault_id: billingAgreementId,
              experience_context: {
                payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
                user_action: 'PAY_NOW'
              }
            }
          }
        };

        console.log('Attempt 2: Using vault_id field');
        console.log('Payload:', JSON.stringify(orderPayload2, null, 2));

        const response2 = await axios.post(
          `${config.paypal.apiBase}/v2/checkout/orders`,
          orderPayload2,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`,
              'PayPal-Request-Id': `req-${Date.now()}`
            }
          }
        );

        console.log('SUCCESS! Order created with vault_id');
        console.log('Order ID:', response2.data.id);

        return res.json({
          success: true,
          method: 'vault_id',
          orderId: response2.data.id,
          orderStatus: response2.data.status,
          orderDetails: response2.data
        });
      } catch (error2) {
        console.log('Attempt 2 FAILED:', error2.response?.data || error2.message);

        // Both attempts failed
        return res.status(400).json({
          success: false,
          error: 'Unable to create order with Braintree billing agreement ID',
          attempt1Error: error1.response?.data || error1.message,
          attempt2Error: error2.response?.data || error2.message,
          conclusion: 'Braintree billing agreement ID cannot be used directly with PayPal Orders V2 API'
        });
      }
    }
  } catch (error) {
    console.error('Error in create order process:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Create transaction using Braintree (for comparison)
 */
app.post('/api/braintree/create-transaction', async (req, res) => {
  const { customerId, amount } = req.body;

  try {
    const vaultInfo = vaultedTokens[customerId];
    if (!vaultInfo) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const transactionOptions = {
      amount: amount || '10.00',
      paymentMethodToken: vaultInfo.paymentMethodToken,
      options: {
        submitForSettlement: true
      }
    };

    // Add device data if available (required for vault transactions)
    if (vaultInfo.deviceData) {
      transactionOptions.deviceData = vaultInfo.deviceData;
    }

    const result = await gateway.transaction.sale(transactionOptions);

    if (result.success) {
      console.log('=== BRAINTREE TRANSACTION SUCCESS ===');
      console.log('Transaction ID:', result.transaction.id);
      console.log('Status:', result.transaction.status);
      console.log('Amount:', result.transaction.amount);
      console.log('=====================================');

      res.json({
        success: true,
        transactionId: result.transaction.id,
        status: result.transaction.status,
        amount: result.transaction.amount
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get vaulted payment info (for testing)
 */
app.get('/api/vault-info/:customerId', (req, res) => {
  const vaultInfo = vaultedTokens[req.params.customerId];
  if (!vaultInfo) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(vaultInfo);
});

/**
 * Check Braintree account configuration and PayPal status
 */
app.get('/api/braintree/check-config', async (req, res) => {
  try {
    console.log('=== CHECKING BRAINTREE CONFIGURATION ===');

    // Try to generate a client token to verify basic connectivity
    const tokenResult = await gateway.clientToken.generate({});
    console.log('✓ Client token generation: SUCCESS');

    // Check merchant account info
    const merchantId = config.braintree.merchantId;
    console.log('Merchant ID:', merchantId);
    console.log('Environment:', config.braintree.environment);

    // Try to create a test customer to verify account is active
    try {
      const testCustomer = await gateway.customer.create({
        email: `test-check-${Date.now()}@example.com`
      });
      console.log('✓ Customer creation: SUCCESS');
      console.log('Test Customer ID:', testCustomer.customer.id);

      // Clean up test customer
      await gateway.customer.delete(testCustomer.customer.id);
      console.log('✓ Test customer deleted');
    } catch (custErr) {
      console.log('✗ Customer creation: FAILED', custErr.message);
    }

    const report = {
      status: 'OK',
      merchantId: merchantId,
      environment: config.braintree.environment,
      clientTokenGeneration: 'SUCCESS',
      recommendations: []
    };

    // Add recommendations
    report.recommendations.push({
      title: 'Enable PayPal in Braintree',
      steps: [
        '1. Log in to Braintree Sandbox: https://sandbox.braintreegateway.com/',
        '2. Go to Settings → Processing',
        '3. Click on PayPal section',
        '4. Enable PayPal and Billing Agreements',
        '5. Link a PayPal sandbox Business account'
      ]
    });

    report.recommendations.push({
      title: 'Verify PayPal Settings',
      note: 'The PAYPAL_INVALID_PAYMENT_OPTION error suggests that either:',
      issues: [
        '- PayPal is not enabled in your Braintree account',
        '- Billing Agreements (vault) are not enabled',
        '- No PayPal merchant account is linked',
        '- The linked PayPal account doesn\'t support reference transactions'
      ]
    });

    console.log('=== CONFIGURATION CHECK COMPLETE ===');
    res.json(report);

  } catch (error) {
    console.error('Configuration check error:', error);
    res.status(500).json({
      status: 'ERROR',
      error: error.message,
      details: 'Unable to verify Braintree configuration. Check your API credentials.'
    });
  }
});

// Start server
app.listen(config.server.port, () => {
  console.log(`Server running on http://localhost:${config.server.port}`);
  console.log('Open your browser and navigate to the URL above');
});
