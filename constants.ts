// ⚠️ SECURITY WARNING:
// These are standard Safaricom SANDBOX credentials. 
// NEVER commit real production Consumer Keys or Secrets to a public repository.
// In a real app, these should be loaded from environment variables (.env).

export const DEFAULT_CONFIG = {
  // Sandbox Consumer Key
  consumerKey: 'ck_test_XXXXXXXXXXXXXXXXXXXXXXXX',
  // Sandbox Consumer Secret
  consumerSecret: 'cs_test_XXXXXXXXXXXXXXXXXXXXXXXX',
  // Standard Sandbox Passkey (Publicly known)
  passkey: 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919',
  // Standard Sandbox Shortcode
  shortcode: '174379',
  type: 'Paybill' as const,
};

export const MOCK_CALLBACK_SUCCESS = {
  Body: {
    stkCallback: {
      MerchantRequestID: "29115-34620561-1",
      CheckoutRequestID: "ws_CO_191220191020363925",
      ResultCode: 0,
      ResultDesc: "The service request is processed successfully.",
      CallbackMetadata: {
        Item: [
          { Name: "Amount", Value: 1.00 },
          { Name: "MpesaReceiptNumber", Value: "NLJ7RT61SV" },
          { Name: "Balance" },
          { Name: "TransactionDate", Value: 20191219102115 },
          { Name: "PhoneNumber", Value: 254708374149 }
        ]
      }
    }
  }
};

export const MOCK_CALLBACK_CANCELLED = {
  Body: {
    stkCallback: {
      MerchantRequestID: "29115-34620561-1",
      CheckoutRequestID: "ws_CO_191220191020363925",
      ResultCode: 1032,
      ResultDesc: "Request cancelled by user"
    }
  }
};

export const MOCK_CALLBACK_FAILED = {
  Body: {
    stkCallback: {
      MerchantRequestID: "29115-34620561-1",
      CheckoutRequestID: "ws_CO_191220191020363925",
      ResultCode: 1,
      ResultDesc: "The balance is insufficient for the transaction."
    }
  }
};