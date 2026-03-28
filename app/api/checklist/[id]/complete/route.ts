import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { shiftId } = await request.json();

  // Verify shift belongs to user
  const shift = db.prepare('SELECT id FROM shifts WHERE id = ? AND user_id = ?').get(shiftId, session.userId);
  if (!shift) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  // Check not already completed
  const existing = db.prepare('SELECT id FROM checklist_completions WHERE shift_id = ? AND item_id = ?').get(shiftId, Number(params.id));
  if (!existing) {
    db.prepare('INSERT INTO checklist_completions (shift_id, item_id) VALUES (?, ?)').run(shiftId, Number(params.id));
  }

  return NextResponse.json({ ok: true });
}
