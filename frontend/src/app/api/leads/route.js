import { NextResponse } from 'next/server';
import { saveLead } from '@/lib/db';
import { sendAcknowledgmentEmail } from '@/lib/mailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const saved = await saveLead(body);

    const emailRes = await sendAcknowledgmentEmail({
      to: body.email,
      name: body.name || body.full_name || 'Learner',
      subject: `Request Received: ${body.course || 'Certification Training'} — Certification Planner`,
      formType: body.source || body.form_type || 'Consultation & Enquiry',
      details: {
        Name: body.name || body.full_name,
        Email: body.email,
        Phone: body.phone,
        Course: body.course,
        'Training Format': body.training_format || body.format,
        Message: body.message || body.notes,
      },
    });

    return NextResponse.json({
      status: 'success',
      message: 'Consultation request received successfully',
      email_status: emailRes,
      data: saved,
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
