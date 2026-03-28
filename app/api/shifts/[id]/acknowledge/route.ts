import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const shiftId = parseInt(params.id);
  const existing = db.prepare('SELECT id FROM handoff_reads WHERE shift_id = ? AND read_by_user_id = ?').get(shiftId, session.userId);
  if (!existing) {
    db.prepare('INSERT INTO handoff_reads (shift_id, read_by_user_id, read_at) VALUES (?, ?, ?)').run(shiftId, session.userId, new Date().toISOString());
  }

  return NextResponse.json({ ok: true });
}
