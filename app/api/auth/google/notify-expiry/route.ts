import { NextRequest, NextResponse } from 'next/server';
import { sendEmail, getOAuthExpiryEmailTemplate } from '@/lib/email/mailer';

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    const template = getOAuthExpiryEmailTemplate(name);

    const result = await sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'OAuth expiry notification sent successfully',
      });
    } else {
      return NextResponse.json(
        { success: false, message: result.error || 'Failed to send email' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error sending OAuth expiry notification:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
