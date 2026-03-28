import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const shift = db.prepare(`
    SELECT s.*, u.name as worker_name
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.business_id = ? AND s.ended_at IS NOT NULL AND s.user_id != ?
    ORDER BY s.ended_at DESC LIMIT 1
  `).get(session.businessId, session.userId) as Record<string, unknown> | undefined;

  if (!shift) {
    return NextResponse.json({ handoff: null, acknowledged: true, notes: [] });
  }

  const read = db.prepare('SELECT id FROM handoff_reads WHERE shift_id = ? AND read_by_user_id = ?').get(shift.id as number, session.userId);
  const notes = db.prepare('SELECT * FROM notes WHERE shift_id = ? ORDER BY created_at ASC').all(shift.id as number) as Array<Record<string, unknown>>;

  return NextResponse.json({
    handoff: shift,
    acknowledged: !!read,
    notes,
  });
}
