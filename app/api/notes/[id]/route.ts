import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const noteId = parseInt(params.id);
  const body = await request.json();

  // Verify note belongs to a shift owned by this user
  const note = db.prepare(`
    SELECT n.* FROM notes n
    JOIN shifts s ON n.shift_id = s.id
    WHERE n.id = ? AND s.user_id = ?
  `).get(noteId, session.userId) as Record<string, unknown> | undefined;

  if (!note) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }

  if (body.is_done !== undefined) {
    db.prepare('UPDATE notes SET is_done = ? WHERE id = ?').run(body.is_done, noteId);
  }

  const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(noteId);
  return NextResponse.json({ note: updated });
}
