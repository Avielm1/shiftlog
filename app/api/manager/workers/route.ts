import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const workers = db.prepare(`
    SELECT u.id, u.name, u.role, u.department,
      COUNT(s.id) as total_shifts,
      MAX(s.ended_at) as last_shift
    FROM users u
    LEFT JOIN shifts s ON s.user_id = u.id AND s.ended_at IS NOT NULL
    WHERE u.business_id = ?
    GROUP BY u.id
    ORDER BY u.name
  `).all(session.businessId) as Array<{ id: number; name: string; role: string; department: string; total_shifts: number; last_shift: string | null }>;

  return NextResponse.json({ workers });
}
