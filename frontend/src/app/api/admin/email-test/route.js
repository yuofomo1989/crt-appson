import { NextResponse } from 'next/server';
import { sendAcknowledgmentEmail } from '@/lib/mailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const recipient = body.test_email || body.recipient_email || body.email;
    if (!recipient || !String(recipient).includes('@')) {
      return NextResponse.json(
        { status: 'error', message: 'Please provide a valid recipient email address.' },
        { status: 400 }
      );
    }

    const res = await sendAcknowledgmentEmail({
      to: recipient,
      name: 'Admin Tester',
      subject: 'SMTP Live Test Email — Certification Planner',
      formType: 'Live SMTP Diagnostic Test',
      details: {
        Recipient: recipient,
        Status: 'SMTP Handshake Verified',
        SentAt: new Date().toISOString(),
      },
    });

    if (res.sent) {
      return NextResponse.json({
        status: 'success',
        message: `Live test email dispatched successfully to ${recipient}!`,
      });
    }

    return NextResponse.json(
      { status: 'error', message: res.reason || 'Failed to send test email.' },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
