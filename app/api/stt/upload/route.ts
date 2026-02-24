import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('audio') as File;
    if (!file) return NextResponse.json({ error: 'No audio' }, { status: 400 });
    if (!client) return NextResponse.json({ text: 'Fallback transcript: I can help if you share your timeline and budget constraints.' });
    const tr = await client.audio.transcriptions.create({ file, model: 'whisper-1' });
    return NextResponse.json({ text: tr.text });
  } catch {
    return NextResponse.json({ error: 'Upload transcription failed' }, { status: 500 });
  }
}
