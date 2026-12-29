import { NextResponse } from 'next/server';
import { saveOrder } from '@/lib/db';
import { sendAcknowledgmentEmail } from '@/lib/mailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const saved = await saveOrder(body);

    const emailRes = await sendAcknowledgmentEmail({
      to: saved.customer_email || body.customer_email || body.email,
      name: saved.customer_name || body.customer_name || body.full_name || 'Student',
      subject: `Order Confirmation (${saved.order_number}) — Certification Planner`,
      formType: 'Enrollment & Order Confirmation',
      details: {
        'Order Number': saved.order_number,
        Course: saved.course_title,
        Format: saved.format,
        Amount: `$${saved.amount} USD`,
        'Payment Status': saved.payment_status,
      },
    });

    return NextResponse.json({
      status: 'success',
      message: 'Order created successfully',
      email_status: emailRes,
      data: saved,
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
