import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  const businessId = session.businessId;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      function send(data: unknown) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      }

      // Send initial heartbeat
      send({ type: 'connected' });

      let lastNoteId = 0;

      // Get current latest note id
      const latestNote = db.prepare(`
        SELECT n.id FROM notes n
        JOIN shifts s ON n.shift_id = s.id
        WHERE s.business_id = ?
        ORDER BY n.id DESC LIMIT 1
      `).get(businessId) as { id: number } | undefined;
      if (latestNote) lastNoteId = latestNote.id;

      const interval = setInterval(() => {
        try {
          // Check for new notes
          const newNotes = db.prepare(`
            SELECT n.*, u.name as worker_name FROM notes n
            JOIN shifts s ON n.shift_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE s.business_id = ? AND n.id > ?
            ORDER BY n.id ASC
          `).all(businessId, lastNoteId) as Array<{ id: number; worker_name: string; content: string; type: string }>;

          if (newNotes.length > 0) {
            lastNoteId = newNotes[newNotes.length - 1].id;
            for (const note of newNotes) {
              send({ type: 'new_note', note, worker: note.worker_name });
            }
          }

          // Heartbeat
          send({ type: 'ping' });
        } catch {
          clearInterval(interval);
          controller.close();
        }
      }, 10000);

      // Clean up on close
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
