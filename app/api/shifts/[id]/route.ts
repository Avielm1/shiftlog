import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const shiftId = parseInt(params.id);
  const body = await request.json();

  const shift = db.prepare('SELECT * FROM shifts WHERE id = ? AND user_id = ?').get(shiftId, session.userId) as Record<string, unknown> | undefined;
  if (!shift) {
    return NextResponse.json({ error: 'Shift not found' }, { status: 404 });
  }

  const updates: string[] = [];
  const values: unknown[] = [];

  if (body.summary !== undefined) {
    updates.push('summary = ?');
    values.push(body.summary);
  }
  if (body.ended_at !== undefined) {
    updates.push('ended_at = ?');
    values.push(body.ended_at);
  }
  if (body.mood !== undefined) {
    updates.push('mood = ?');
    values.push(body.mood);
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No updates provided' }, { status: 400 });
  }

  values.push(shiftId);
  db.prepare(`UPDATE shifts SET ${updates.join(', ')} WHERE id = ?`).run(...(values as Parameters<typeof db.prepare>));
  const updated = db.prepare('SELECT * FROM shifts WHERE id = ?').get(shiftId);
  return NextResponse.json({ shift: updated });
}
