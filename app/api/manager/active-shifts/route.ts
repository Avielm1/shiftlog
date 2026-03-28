import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const shifts = db.prepare(`
    SELECT s.*, u.name as worker_name, u.department,
      (SELECT COUNT(*) FROM notes n WHERE n.shift_id = s.id) as note_count
    FROM shifts s
    JOIN users u ON s.user_id = u.id
    WHERE s.business_id = ? AND s.ended_at IS NULL
    ORDER BY s.started_at DESC
  `).all(session.businessId) as Array<{
    id: number; worker_name: string; started_at: string; department: string; note_count: number;
  }>;

  return NextResponse.json({ shifts });
}
