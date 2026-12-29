import { NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';

export async function GET() {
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
    const res = await queryDb('SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 100');
    return NextResponse.json({
      status: 'success',
      data: res.success ? res.rows : [],
    });
  } catch (err) {
    return NextResponse.json({ status: 'success', data: [] });
  }
}
