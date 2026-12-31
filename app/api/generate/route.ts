import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

function readInteractionText(data: any): string {
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  const fromSteps = steps
    .filter((step: any) => step?.type === 'model_output')
    .flatMap((step: any) => Array.isArray(step?.content) ? step.content : [])
    .filter((part: any) => part?.type === 'text' && typeof part?.text === 'string')
    .map((part: any) => part.text)
    .join('\n').trim();
  if (fromSteps) return fromSteps;
  const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
  return outputs.filter((item: any) => typeof item?.text === 'string').map((item: any) => item.text).join('\n').trim();
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Gemini is not configured yet. Check GEMINI_API_KEY in Vercel.' }, { status: 503 });
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'Please enter a topic to explain.' }, { status: 400 });
    if (prompt.length > 12000) return NextResponse.json({ error: 'Please ask about one topic at a time.' }, { status: 400 });

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false
      })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || 'Gemini could not complete the request.' }, { status: response.status });
    const text = readInteractionText(data);
    if (!text) return NextResponse.json({ error: 'Gemini returned an empty response. Please try again.' }, { status: 502 });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: 'The tutor could not process that request. Please try again.' }, { status: 500 });
  }
}
