import { NextRequest, NextResponse } from 'next/server';
import { requestId } from '@/lib/requestId';

const VOICES: Record<string, string> = { 'warm-calm': process.env.ELEVENLABS_WARM_VOICE_ID || '', 'neutral-professional': process.env.ELEVENLABS_NEUTRAL_VOICE_ID || '' };

export async function POST(req: NextRequest) {
  const rid = requestId();
  try {
    const { text, voice = 'warm-calm' } = await req.json();
    if (process.env.ELEVENLABS_API_KEY && VOICES[voice]) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[voice]}`, {
        method: 'POST',
        headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY!, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.45, similarity_boost: 0.6, style: 0.2 } })
      });
      console.log('[tts]', rid, 'ok');
      return new NextResponse(await r.arrayBuffer(), { headers: { 'Content-Type': 'audio/mpeg', 'x-request-id': rid } });
    }
    return new NextResponse(new Uint8Array(), { headers: { 'Content-Type': 'audio/mpeg', 'x-request-id': rid } });
  } catch (e) {
    console.error('[tts]', rid, e);
    return NextResponse.json({ error: 'TTS failed', requestId: rid }, { status: 500 });
  }
}
