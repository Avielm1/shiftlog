import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'opening';
  const department = searchParams.get('department') || 'All';

  const items = db.prepare(`
    SELECT * FROM checklist_items
    WHERE business_id = ? AND type = ?
    AND (department = 'all' OR department = ?)
    ORDER BY position ASC
  `).all(session.businessId, type, department) as Array<{ id: number; text: string; type: string; department: string }>;

  // Get completions for active shift if any
  const activeShift = db.prepare('SELECT id FROM shifts WHERE user_id = ? AND ended_at IS NULL').get(session.userId) as { id: number } | undefined;
  let completions: Array<{ item_id: number }> = [];
  if (activeShift) {
    completions = db.prepare('SELECT item_id FROM checklist_completions WHERE shift_id = ?').all(activeShift.id) as Array<{ item_id: number }>;
  }

  return NextResponse.json({ items, completions });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { text, type, department } = await request.json();
  if (!text || !type) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const maxPos = db.prepare('SELECT MAX(position) as max FROM checklist_items WHERE business_id = ?').get(session.businessId) as { max: number | null };
  const pos = (maxPos.max ?? -1) + 1;

  const result = db.prepare('INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)').run(session.businessId, department || 'all', text, type, pos);
  const item = db.prepare('SELECT * FROM checklist_items WHERE id = ?').get(result.lastInsertRowid);

  return NextResponse.json({ item });
}
