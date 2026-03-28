import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const templates = db.prepare('SELECT * FROM note_templates WHERE business_id = ? ORDER BY position ASC').all(session.businessId);
  return NextResponse.json({ templates });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { label, content, emoji } = await request.json();
  if (!label || !content) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const maxPos = db.prepare('SELECT MAX(position) as max FROM note_templates WHERE business_id = ?').get(session.businessId) as { max: number | null };
  const pos = (maxPos.max ?? -1) + 1;

  const result = db.prepare('INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)').run(session.businessId, label, content, emoji || '📝', pos);
  const template = db.prepare('SELECT * FROM note_templates WHERE id = ?').get(result.lastInsertRowid);

  return NextResponse.json({ template });
}
