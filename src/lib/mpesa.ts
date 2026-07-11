// M-Pesa STK Push Integration

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export interface STKPushResponse {
  success: boolean;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  mpesaTransactionId?: string;
  error?: string;
}

export interface STKPushStatusResponse {
  success: boolean;
  status: 'pending' | 'processing' | 'success' | 'failed' | 'cancelled' | 'timeout' | 'insufficient_balance';
  mpesaReceiptNumber?: string;
  resultDesc?: string;
  error?: string;
}

// Initiate STK Push
export async function initiateSTKPush(
  phone: string,
  amount: number,
  options?: {
    transactionId?: string;
    customerId?: string;
    cashierId?: string;
    cashierName?: string;
    accountReference?: string;
    transactionDesc?: string;
  }
): Promise<STKPushResponse> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/mpesa-stk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({
        phone,
        amount,
        ...options,
      }),
    });

    let data;
    try {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.log('[v0] M-Pesa response not JSON:', { status: response.status, text });
        return { success: false, error: `Invalid response format: ${text || 'Empty response'}` };
      }
    } catch (parseError) {
      console.error('[v0] Failed to parse M-Pesa response:', parseError);
      return { success: false, error: 'Invalid response format from payment gateway' };
    }

    if (!response.ok) {
      return { success: false, error: data?.error || 'Failed to initiate payment' };
    }

    return {
      success: true,
      checkoutRequestId: data.checkoutRequestId,
      merchantRequestId: data.merchantRequestId,
      mpesaTransactionId: data.mpesaTransactionId,
    };
  } catch (error) {
    console.error('[v0] M-Pesa STK push error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

// Check STK Push Status
export async function checkSTKPushStatus(checkoutRequestId: string): Promise<STKPushStatusResponse> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/mpesa-status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ checkoutRequestId }),
    });

    let data;
    try {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.log('[v0] M-Pesa status response not JSON:', { status: response.status, text });
        return { success: false, status: 'failed', error: `Invalid response format: ${text || 'Empty response'}` };
      }
    } catch (parseError) {
      console.error('[v0] Failed to parse M-Pesa status response:', parseError);
      return { success: false, status: 'failed', error: 'Invalid response format from payment gateway' };
    }

    if (!response.ok) {
      return { success: false, status: 'failed', error: data?.error || 'Failed to check status' };
    }

    return {
      success: true,
      status: data.status || 'pending',
      mpesaReceiptNumber: data.mpesaReceiptNumber,
      resultDesc: data.resultDesc,
    };
  } catch (error) {
    console.error('[v0] M-Pesa status check error:', error);
    return { success: false, status: 'failed', error: error instanceof Error ? error.message : 'Network error' };
  }
}

// Poll for payment completion
export async function pollForPaymentCompletion(
  checkoutRequestId: string,
  options?: {
    maxAttempts?: number;
    intervalMs?: number;
    onStatusChange?: (status: STKPushStatusResponse) => void;
  }
): Promise<STKPushStatusResponse> {
  const maxAttempts = options?.maxAttempts || 30; // 30 attempts = ~2.5 minutes
  const intervalMs = options?.intervalMs || 5000; // 5 seconds

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await checkSTKPushStatus(checkoutRequestId);

    options?.onStatusChange?.(status);

    if (status.status === 'success') {
      return status;
    }

    if (
      status.status === 'failed' ||
      status.status === 'cancelled' ||
      status.status === 'timeout' ||
      status.status === 'insufficient_balance'
    ) {
      return status;
    }

    // Wait before next check
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }

  return { success: false, status: 'timeout', error: 'Payment verification timed out' };
}

// Format phone number for display
export function formatPhoneDisplay(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('254') && cleaned.length === 12) {
    return `+${cleaned.substring(0, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6, 9)} ${cleaned.substring(9)}`;
  }
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return `${cleaned.substring(0, 4)} ${cleaned.substring(4, 7)} ${cleaned.substring(7)}`;
  }
  return phone;
}

// Validate phone number for M-Pesa
export function validatePhoneNumber(phone: string): { valid: boolean; error?: string } {
  if (!phone) {
    return { valid: false, error: 'Phone number is required' };
  }

  const cleaned = phone.replace(/\D/g, '');

  // Accept formats: 2547XXXXXXXX, 07XXXXXXXX, 7XXXXXXXX
  if (cleaned.startsWith('254') && cleaned.length === 12) {
    return { valid: true };
  }
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return { valid: true };
  }
  if (cleaned.length === 9 && !cleaned.startsWith('0')) {
    return { valid: true };
  }

  return { valid: false, error: 'Invalid phone number format. Use 07XXXXXXXX, 2547XXXXXXXX, or 7XXXXXXXX' };
}

// Format phone number to international format
export function formatPhoneNumberForApi(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('254')) {
    return cleaned;
  }
  if (cleaned.startsWith('0')) {
    return `254${cleaned.substring(1)}`;
  }
  return `254${cleaned}`;
}

// M-Pesa Client Factory
export interface MpesaClient {
  initiateSTKPush(options: {
    phone_number: string;
    amount: number;
    account_reference: string;
    transaction_desc: string;
  }): Promise<STKPushResponse>;
  checkStatus(checkoutRequestId: string): Promise<STKPushStatusResponse>;
  validatePhoneNumber(phone: string): { valid: boolean; error?: string };
}

export function getMpesaClient(): MpesaClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('[v0] M-Pesa client not initialized: missing Supabase credentials');
    return null;
  }

  return {
    initiateSTKPush: async (options) => {
      const formattedPhone = formatPhoneNumberForApi(options.phone_number);
      return initiateSTKPush(formattedPhone, options.amount, {
        accountReference: options.account_reference,
        transactionDesc: options.transaction_desc,
      });
    },
    checkStatus: checkSTKPushStatus,
    validatePhoneNumber,
  };
}
