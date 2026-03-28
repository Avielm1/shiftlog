import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const t = db.prepare('SELECT * FROM note_templates WHERE id = ? AND business_id = ?').get(Number(params.id), session.businessId);
  if (!t) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  db.prepare('DELETE FROM note_templates WHERE id = ?').run(Number(params.id));
  return NextResponse.json({ ok: true });
}
