// Configuration file for Braintree and PayPal credentials
// Uses environment variables for security
module.exports = {
  braintree: {
    merchantId: process.env.BRAINTREE_MERCHANT_ID || 'qwmv2xxp7kxwzj66',
    publicKey: process.env.BRAINTREE_PUBLIC_KEY || 'chsbt8gqrnbk7gfw',
    privateKey: process.env.BRAINTREE_PRIVATE_KEY || '596ee96ff80869ba09ea319f6b721c62',
    environment: process.env.BRAINTREE_ENV || 'sandbox'
  },

  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID || 'AUS-78-lLNn1spgQkDuEoiyrQE2VYILSRLaX0ziWiH-AAE3cLg89Rt_AZmsb8zlaU0tpMjzS4jNSopMm',
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || 'EPYopbex6MPFZxFYMiYoZaZOdCWkz474ZeS07Vu6L7QzRbS1hqIg1nsanl69M5HzsEVF2cHvd5A6aeXi',
    environment: process.env.PAYPAL_ENV || 'sandbox',
    apiBase: process.env.PAYPAL_API_BASE || 'https://api-m.sandbox.paypal.com'
  },

  server: {
    port: process.env.PORT || 3000
  }
};
