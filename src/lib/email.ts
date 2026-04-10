import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${token}`

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Verifikasi Email - Tutor Teman Sebaya',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">Tutor Teman Sebaya</h1>
        </div>
        <div style="padding: 24px; background: #f9fafb;">
          <h2 style="color: #1e3a8a;">Verifikasi Email Anda</h2>
          <p>Terima kasih telah mendaftar di Tutor Teman Sebaya. Silakan klik tombol di bawah untuk memverifikasi email Anda:</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verifyUrl}" style="background: #1e3a8a; color: white; padding: 12px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
              Verifikasi Email
            </a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Jika tombol tidak berfungsi, salin dan tempel URL berikut di browser Anda:</p>
          <p style="color: #6b7280; font-size: 14px; word-break: break-all;">${verifyUrl}</p>
          <p style="color: #6b7280; font-size: 14px;">Link ini akan kedaluwarsa dalam 24 jam.</p>
        </div>
        <div style="padding: 16px; text-align: center; color: #9ca3af; font-size: 12px;">
          &copy; ${new Date().getFullYear()} Tutor Teman Sebaya. Semua hak dilindungi.
        </div>
      </div>
    `,
  })
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Reset Password - Tutor Teman Sebaya',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">Tutor Teman Sebaya</h1>
        </div>
        <div style="padding: 24px; background: #f9fafb;">
          <h2 style="color: #1e3a8a;">Reset Password</h2>
          <p>Kami menerima permintaan untuk mereset password akun Anda. Klik tombol di bawah untuk melanjutkan:</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="background: #84cc16; color: white; padding: 12px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Jika Anda tidak meminta reset password, abaikan email ini.</p>
          <p style="color: #6b7280; font-size: 14px;">Link ini akan kedaluwarsa dalam 1 jam.</p>
        </div>
        <div style="padding: 16px; text-align: center; color: #9ca3af; font-size: 12px;">
          &copy; ${new Date().getFullYear()} Tutor Teman Sebaya. Semua hak dilindungi.
        </div>
      </div>
    `,
  })
}

export async function sendEnrollmentConfirmation(
  email: string,
  userName: string,
  kelasName: string
) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: `Pendaftaran Kelas ${kelasName} - Tutor Teman Sebaya`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">Tutor Teman Sebaya</h1>
        </div>
        <div style="padding: 24px; background: #f9fafb;">
          <h2 style="color: #1e3a8a;">Halo, ${userName}!</h2>
          <p>Anda telah berhasil mendaftar di kelas <strong>${kelasName}</strong>.</p>
          <p>Silakan selesaikan pembayaran untuk mengakses materi dan link Google Meet.</p>
          <p>Terima kasih telah bergabung dengan Tutor Teman Sebaya! 🎓</p>
        </div>
        <div style="padding: 16px; text-align: center; color: #9ca3af; font-size: 12px;">
          &copy; ${new Date().getFullYear()} Tutor Teman Sebaya. Semua hak dilindungi.
        </div>
      </div>
    `,
  })
}
