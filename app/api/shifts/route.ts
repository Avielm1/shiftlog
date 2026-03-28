import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const history = searchParams.get('history');

  if (history) {
    // Get all completed shifts for the business with note counts
    const shifts = db.prepare(`
      SELECT s.id, s.user_id, u.name as worker_name, s.started_at, s.ended_at, s.summary,
             COUNT(n.id) as note_count
      FROM shifts s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN notes n ON n.shift_id = s.id
      WHERE s.business_id = ?
      GROUP BY s.id
      ORDER BY s.started_at DESC
    `).all(session.businessId);
    return NextResponse.json({ shifts });
  }

  // Get active shift for current user
  const activeShift = db.prepare(`
    SELECT s.*, u.name as worker_name
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.user_id = ? AND s.ended_at IS NULL
    ORDER BY s.started_at DESC LIMIT 1
  `).get(session.userId) as Record<string, unknown> | undefined;

  // Get last completed shift for this business (not by this user)
  const lastShift = db.prepare(`
    SELECT s.*, u.name as worker_name, COUNT(n.id) as note_count
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN notes n ON n.shift_id = s.id
    WHERE s.business_id = ? AND s.ended_at IS NOT NULL AND s.user_id != ?
    GROUP BY s.id
    ORDER BY s.ended_at DESC LIMIT 1
  `).get(session.businessId, session.userId) as Record<string, unknown> | undefined;

  return NextResponse.json({ activeShift: activeShift || null, lastShift: lastShift || null });
}

export async function POST() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  // Check if already has active shift
  const existing = db.prepare('SELECT id FROM shifts WHERE user_id = ? AND ended_at IS NULL').get(session.userId);
  if (existing) {
    return NextResponse.json({ error: 'Already have an active shift' }, { status: 400 });
  }

  const result = db.prepare('INSERT INTO shifts (business_id, user_id) VALUES (?, ?)').run(session.businessId, session.userId);
  const shift = db.prepare('SELECT * FROM shifts WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json({ shift }, { status: 201 });
}
