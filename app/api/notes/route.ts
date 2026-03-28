import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const shiftId = searchParams.get('shiftId');

  if (!shiftId) {
    return NextResponse.json({ error: 'shiftId required' }, { status: 400 });
  }

  // Verify shift belongs to this business
  const shift = db.prepare('SELECT id FROM shifts WHERE id = ? AND business_id = ?').get(Number(shiftId), session.businessId);
  if (!shift) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const notes = db.prepare('SELECT * FROM notes WHERE shift_id = ? ORDER BY created_at DESC').all(Number(shiftId));
  return NextResponse.json({ notes });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { shiftId, content, type, photo_data } = await request.json();

  if (!shiftId || !content) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  // Verify shift belongs to user
  const shift = db.prepare('SELECT id FROM shifts WHERE id = ? AND user_id = ?').get(Number(shiftId), session.userId);
  if (!shift) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const result = db.prepare(
    'INSERT INTO notes (shift_id, content, type, photo_data) VALUES (?, ?, ?, ?)'
  ).run(Number(shiftId), content, type || 'text', photo_data || null);

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json({ note });
}
