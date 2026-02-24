import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';
import { requestId } from '@/lib/requestId';

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(req: NextRequest) {
  const rid = requestId();
  try {
    const { text } = await req.json();
    if (!client) return NextResponse.json({ reply: `(${rid}) Buyer: You said "${text}". Convince me with ROI and urgency.` });
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: 'Act as a skeptical B2B buyer for sales roleplay. Be realistic and concise.' }, { role: 'user', content: text }]
    });
    const reply = completion.choices[0]?.message.content || 'Can you clarify your value proposition?';
    console.log('[chat]', rid, 'ok');
    return NextResponse.json({ reply, requestId: rid });
  } catch (e) {
    console.error('[chat]', rid, e);
    return NextResponse.json({ error: 'Chat failed', requestId: rid }, { status: 500 });
  }
}
