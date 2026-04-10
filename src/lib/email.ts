// IMPORTANT: Nodemailer relies on Node "net" TLS sockets which may not reliably work 
// on Cloudflare Edge Runtime. We have mocked this file.
// For production on Cloudflare, we highly recommend switching to an HTTP-based Email API
// such as Resend (https://resend.com), Mailtrap, or Sendgrid using standard fetch().

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${token}`
  console.log('--- [MOCK EDGE EMAIL] ---');
  console.log(`Sending Verification Email to: ${email}`);
  console.log(`Link: ${verifyUrl}`);
  console.log('-------------------------');
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`
  console.log('--- [MOCK EDGE EMAIL] ---');
  console.log(`Sending Password Reset Email to: ${email}`);
  console.log(`Link: ${resetUrl}`);
  console.log('-------------------------');
}

export async function sendEnrollmentConfirmation(
  email: string,
  userName: string,
  kelasName: string
) {
  console.log('--- [MOCK EDGE EMAIL] ---');
  console.log(`Sending Enrollment Confirmation to: ${email}`);
  console.log(`Course: ${kelasName} for ${userName}`);
  console.log('-------------------------');
}
