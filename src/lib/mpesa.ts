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

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to initiate payment' };
    }

    return {
      success: true,
      checkoutRequestId: data.checkoutRequestId,
      merchantRequestId: data.merchantRequestId,
      mpesaTransactionId: data.mpesaTransactionId,
    };
  } catch (error) {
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

    const data = await response.json();

    if (!response.ok) {
      return { success: false, status: 'failed', error: data.error || 'Failed to check status' };
    }

    return {
      success: true,
      status: data.status,
      mpesaReceiptNumber: data.mpesaReceiptNumber,
      resultDesc: data.resultDesc,
    };
  } catch (error) {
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
