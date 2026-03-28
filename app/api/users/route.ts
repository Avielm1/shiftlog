import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'Business code required' }, { status: 400 });
  }

  const business = db.prepare('SELECT id, name FROM businesses WHERE code = ?').get(code) as { id: number; name: string } | undefined;
  if (!business) {
    return NextResponse.json({ error: 'Business not found. Check your code.' }, { status: 404 });
  }

  const users = db.prepare('SELECT id, name, role FROM users WHERE business_id = ?').all(business.id);
  return NextResponse.json({ users, business });
}
