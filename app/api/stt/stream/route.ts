import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const size = (await req.blob()).size;
  if (size < 2000) return NextResponse.json({ status: 'Receiving', interim: '' });
  return NextResponse.json({ status: 'Receiving', error: 'Streaming STT provider not configured; using push-to-talk fallback.' });
}
