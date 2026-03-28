import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const shiftId = Number(params.id);

  const shift = db.prepare(`
    SELECT s.*, u.name as worker_name, b.name as business_name
    FROM shifts s
    JOIN users u ON s.user_id = u.id
    JOIN businesses b ON s.business_id = b.id
    WHERE s.id = ? AND s.business_id = ?
  `).get(shiftId, session.businessId) as {
    id: number; worker_name: string; business_name: string;
    started_at: string; ended_at: string | null; summary: string | null; department: string;
  } | undefined;

  if (!shift) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const notes = db.prepare('SELECT * FROM notes WHERE shift_id = ? ORDER BY created_at ASC').all(shiftId) as Array<{ content: string; type: string; is_done: number; created_at: string }>;
  const completions = db.prepare(`
    SELECT ci.text, ci.type as checklist_type FROM checklist_completions cc
    JOIN checklist_items ci ON cc.item_id = ci.id
    WHERE cc.shift_id = ?
  `).all(shiftId) as Array<{ text: string; checklist_type: string }>;

  return NextResponse.json({ shift, notes, completions });
}
