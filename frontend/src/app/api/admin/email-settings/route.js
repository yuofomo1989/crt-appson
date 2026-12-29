import { NextResponse } from 'next/server';
import { getSiteSettings, saveSiteSettings, queryDb } from '@/lib/db';

export async function GET() {
  try {
    const settings = await getSiteSettings();
    const saved = settings.email_settings || {};
    const smtp = saved.smtp || {};

    let metrics = { total_sent: 0, delivered: 0, bounced: 0 };
    const mRes = await queryDb(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
        COUNT(*) FILTER (WHERE status = 'bounced') AS bounced
      FROM email_logs
    `);
    if (mRes.success && mRes.rows[0]) {
      metrics = {
        total_sent: parseInt(mRes.rows[0].total || 0, 10),
        delivered: parseInt(mRes.rows[0].delivered || 0, 10),
        bounced: parseInt(mRes.rows[0].bounced || 0, 10),
      };
    }

    return NextResponse.json({
      status: 'success',
      data: {
        smtp: {
          smtp_host: smtp.smtp_host || 'smtp.gmail.com',
          smtp_port: smtp.smtp_port || 587,
          smtp_encryption: smtp.smtp_encryption || 'tls',
          smtp_username: smtp.smtp_username || '',
          smtp_password: smtp.smtp_password || '',
          from_address: smtp.from_address || 'support@certificationplanner.com',
          from_name: smtp.from_name || 'Certification Planner',
          support_cc_email: smtp.support_cc_email || settings.support_email || 'support@certificationplanner.com',
          sales_notification_email: smtp.sales_notification_email || '',
          support_notification_email: smtp.support_notification_email || '',
          leads_notification_email: smtp.leads_notification_email || '',
        },
        templates: saved.templates || {},
        metrics,
      },
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const settings = await getSiteSettings();
    const prevEmail = settings.email_settings || {};
    const nextEmail = {
      smtp: {
        ...(prevEmail.smtp || {}),
        ...(body.smtp || body),
      },
      templates: {
        ...(prevEmail.templates || {}),
        ...(body.templates || {}),
      },
    };
    await saveSiteSettings({ email_settings: nextEmail });
    return NextResponse.json({
      status: 'success',
      message: 'SMTP & Email Settings saved permanently to database',
      data: nextEmail,
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
