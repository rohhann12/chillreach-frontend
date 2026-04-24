import nodemailer from 'nodemailer';

// Email configuration from environment variables
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || '587');
const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD || '';
const EMAIL_FROM = process.env.EMAIL_FROM || EMAIL_USER;

// Create reusable transporter
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT,
      secure: EMAIL_PORT === 465, // true for 465, false for other ports
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD,
      },
    });
  }
  return transporter;
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  try {
    if (!EMAIL_USER || !EMAIL_PASSWORD) {
      console.error('Email credentials not configured');
      return { success: false, error: 'Email not configured' };
    }

    const transporter = getTransporter();

    const info = await transporter.sendMail({
      from: `"ChillReach" <${EMAIL_FROM}>`,
      to,
      subject,
      text: text || '',
      html,
    });

    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error: String(error) };
  }
}

// Template for OAuth expiry notification
export function getOAuthExpiryEmailTemplate(userName: string) {
  return {
    subject: 'ChillReach - Reconnect Your Google Account',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reconnect Your Google Account</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 40px auto; background-color: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #1a1a1a; font-size: 28px; font-weight: bold;">ChillReach</h1>
            </div>

            <!-- Content -->
            <div style="padding: 40px 30px;">
              <h2 style="margin: 0 0 16px; color: #1a1a1a; font-size: 24px; font-weight: 600;">
                Reconnect Your Google Account
              </h2>

              <p style="margin: 0 0 24px; color: #666; font-size: 16px; line-height: 1.6;">
                Hi ${userName || 'there'},
              </p>

              <p style="margin: 0 0 24px; color: #666; font-size: 16px; line-height: 1.6;">
                Your Google account connection has expired. To continue using ChillReach's automated job application features, you need to reconnect your Google account.
              </p>

              <div style="background-color: #f9f9f9; border-left: 4px solid #0f172a; padding: 16px; margin: 24px 0; border-radius: 4px;">
                <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
                  <strong>Why is this needed?</strong><br>
                  We use your Google account to fetch OTP codes from your email during job applications. This ensures a seamless automated application process.
                </p>
              </div>

              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard"
                 style="display: inline-block; margin: 24px 0; padding: 14px 32px; background-color: #0f172a; color: #1a1a1a; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Reconnect Google Account
              </a>

              <p style="margin: 24px 0 0; color: #999; font-size: 14px; line-height: 1.6;">
                If you didn't request this or have any questions, please contact our support team.
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9f9f9; padding: 24px 30px; border-top: 1px solid #e5e5e5; text-align: center;">
              <p style="margin: 0; color: #999; font-size: 12px;">
                © ${new Date().getFullYear()} ChillReach. All rights reserved.
              </p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hi ${userName || 'there'},

Your Google account connection has expired. To continue using ChillReach's automated job application features, you need to reconnect your Google account.

Why is this needed?
We use your Google account to fetch OTP codes from your email during job applications. This ensures a seamless automated application process.

Visit ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard to reconnect your Google account.

If you didn't request this or have any questions, please contact our support team.

© ${new Date().getFullYear()} ChillReach. All rights reserved.
    `,
  };
}
