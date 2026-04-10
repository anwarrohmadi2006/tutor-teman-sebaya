import crypto from 'crypto'

const MIDTRANS_BASE_URL = process.env.MIDTRANS_IS_PRODUCTION === 'true'
  ? 'https://app.midtrans.com'
  : 'https://app.sandbox.midtrans.com'

const SNAP_BASE_URL = process.env.MIDTRANS_IS_PRODUCTION === 'true'
  ? 'https://app.midtrans.com/snap/v1'
  : 'https://app.sandbox.midtrans.com/snap/v1'

const API_BASE_URL = process.env.MIDTRANS_IS_PRODUCTION === 'true'
  ? 'https://api.midtrans.com/v2'
  : 'https://api.sandbox.midtrans.com/v2'

export async function createSnapToken(
  orderId: string,
  amount: number,
  name: string,
  email: string
) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const authString = Buffer.from(`${serverKey}:`).toString('base64')

  const response = await fetch(`${SNAP_BASE_URL}/transactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${authString}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: name,
        email: email,
      },
      credit_card: {
        secure: true,
      },
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Midtrans error: ${error}`)
  }

  const data = await response.json()
  return data.token as string
}

export function verifyNotification(notification: Record<string, any>): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const { order_id, status_code, gross_amount, signature_key } = notification

  const expectedSignature = crypto
    .createHash('sha512')
    .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
    .digest('hex')

  return expectedSignature === signature_key
}

export async function getTransactionStatus(orderId: string) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const authString = Buffer.from(`${serverKey}:`).toString('base64')

  const response = await fetch(`${API_BASE_URL}/${orderId}/status`, {
    method: 'GET',
    headers: {
      Authorization: `Basic ${authString}`,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to get transaction status')
  }

  return response.json()
}

export function getSnapScriptUrl(): string {
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true'
  return isProduction
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js'
}
