import nodemailer from 'nodemailer';
import { getSiteSettings, queryDb } from '@/lib/db';

async function logEmailAttempt({ recipient, cc = '', subject, status, errorMessage = '' }) {
  try {
    await queryDb(`
      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        recipient VARCHAR(255),
        cc VARCHAR(255),
        subject VARCHAR(500),
        status VARCHAR(50),
        error_message TEXT,
        sent_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await queryDb(
      `INSERT INTO email_logs (recipient, cc, subject, status, error_message, sent_at) VALUES ($1, $2, $3, $4, $5, NOW())`,
      [recipient || '', cc || '', subject || '', status || 'queued', errorMessage || '']
    );
  } catch (e) {
    console.warn('[logEmailAttempt warning]:', e.message);
  }
}

export async function sendAcknowledgmentEmail({
  to,
  name = 'Learner',
  subject = 'Thank you for contacting Certification Planner',
  formType = 'Website Enquiry',
  details = {},
}) {
  if (!to || !String(to).includes('@')) return { sent: false, reason: 'No valid recipient email' };

  const settings = await getSiteSettings();
  const smtp = settings.email_settings?.smtp || {};
  const supportCc =
    smtp.support_notification_email ||
    smtp.support_cc_email ||
    smtp.leads_notification_email ||
    smtp.from_address ||
    settings.support_email ||
    'support@certificationplanner.com';

  if (!smtp.smtp_host || !smtp.smtp_username || !smtp.smtp_password) {
    await logEmailAttempt({
      recipient: to,
      cc: supportCc,
      subject,
      status: 'skipped',
      errorMessage: 'SMTP credentials not configured in Admin Email Settings',
    });
    return { sent: false, reason: 'SMTP not configured — please save SMTP settings first.' };
  }

  try {
    const port = parseInt(smtp.smtp_port || '587', 10);
    const secure = port === 465 || String(smtp.smtp_encryption || '').toLowerCase() === 'ssl';
    const transporter = nodemailer.createTransport({
      host: smtp.smtp_host,
      port,
      secure,
      auth: {
        user: smtp.smtp_username,
        pass: smtp.smtp_password,
      },
    });

    const detailRows = Object.entries(details)
      .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;color:#334155;">${k}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#0f172a;">${String(v)}</td></tr>`
      )
      .join('');

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0B1E33;color:#ffffff;padding:20px 24px;">
          <h2 style="margin:0;font-size:18px;">Certification Planner — ${formType}</h2>
        </div>
        <div style="padding:24px;color:#1e293b;line-height:1.6;">
          <p>Hi <strong>${name}</strong>,</p>
          <p>Thank you for submitting your request. We have received your details and a learning advisor will get back to you shortly.</p>
          ${detailRows ? `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;">${detailRows}</table>` : ''}
          <p style="margin-top:20px;font-size:13px;color:#475569;">
            Need immediate assistance? Reply to this email or call us at <strong>${settings.support_phone || '(888) 745-7575'}</strong>.
          </p>
          <p style="margin-bottom:0;">Best regards,<br/><strong>${smtp.from_name || 'Certification Planner Support'}</strong></p>
        </div>
      </div>
    `;

    const configuredFrom = smtp.from_address || smtp.smtp_username;
    const authUser = smtp.smtp_username;
    const fromDomain = String(configuredFrom.split('@')[1] || '').toLowerCase();
    const authDomain = String(authUser.split('@')[1] || '').toLowerCase();
    // Hostinger and strict SMTP relays reject MAIL FROM if domain != authenticated user domain
    const envelopeFrom = fromDomain && authDomain && fromDomain !== authDomain ? authUser : configuredFrom;
    const fromName = smtp.from_name || 'Certification Planner';

    await transporter.sendMail({
      from: `"${fromName}" <${envelopeFrom}>`,
      replyTo: configuredFrom !== envelopeFrom ? configuredFrom : undefined,
      to,
      cc: supportCc && supportCc.toLowerCase() !== String(to).toLowerCase() ? supportCc : undefined,
      subject,
      html,
    });

    await logEmailAttempt({ recipient: to, cc: supportCc, subject, status: 'delivered' });
    return { sent: true };
  } catch (err) {
    await logEmailAttempt({
      recipient: to,
      cc: supportCc,
      subject,
      status: 'bounced',
      errorMessage: err.message,
    });
    return { sent: false, reason: err.message };
  }
}
