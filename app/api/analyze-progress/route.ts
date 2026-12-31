import { NextResponse } from 'next/server';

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

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel and redeploy.' }, { status: 503 });
    const body = await request.json();
    const summary = body?.summary;
    if (!Array.isArray(summary) || summary.length > 10) return NextResponse.json({ error: 'Invalid progress summary.' }, { status: 400 });

    const prompt = [
      'You are a supportive Civil Service Exam Professional Level study coach.',
      'Analyze only the supplied performance data. Do not invent scores, attempts, topics, or facts.',
      'Accuracy is correct answers divided by attempts. Treat a topic with fewer than 3 attempts as preliminary, not definitively weak or strong.',
      'Identify strongest and weakest subjects/topics only when sample sizes support it.',
      'Compare Easy, Moderate, and Hard performance when those attempts exist.',
      'Give the learner 3 specific next study priorities, explain why, and suggest a short practice plan.',
      'Use simple beginner-friendly English. Be encouraging, direct, and concise. Do not claim official CSC scoring standards.',
      'Return readable text with headings and bullet points.',
      'Performance data: ' + JSON.stringify(summary)
    ].join('\n');

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ model: 'gemini-3.5-flash-lite', input: prompt, store: false })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || 'Gemini could not analyze the progress right now.' }, { status: 502 });
    const analysis = readInteractionText(data);
    if (!analysis) return NextResponse.json({ error: 'Gemini returned an empty analysis. Please try again.' }, { status: 502 });
    return NextResponse.json({ analysis });
  } catch {
    return NextResponse.json({ error: 'Could not analyze progress. Please try again.' }, { status: 500 });
  }
}
