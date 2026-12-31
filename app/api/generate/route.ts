import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Gemini is not configured yet. Check GEMINI_API_KEY in Vercel.' }, { status: 503 });
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'Please enter a topic to explain.' }, { status: 400 });
    if (prompt.length > 12000) return NextResponse.json({ error: 'Please ask about one topic at a time.' }, { status: 400 });
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.35, maxOutputTokens: 1800 } })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || 'Gemini could not complete the request.' }, { status: response.status });
    const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
    if (!text) return NextResponse.json({ error: 'Gemini returned an empty response. Please try again.' }, { status: 502 });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: 'The tutor could not process that request. Please try again.' }, { status: 500 });
  }
}
