import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
    const body = await request.json();
    const score = Number(body?.score);
    const total = Number(body?.total_questions);
    if (!Number.isInteger(score) || !Number.isInteger(total) || total < 1 || score < 0 || score > total) return NextResponse.json({ error: 'Invalid exam result.' }, { status: 400 });
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await supabase.from('exam_results').insert({ score, total_questions: total, answers: body.answers && typeof body.answers === 'object' ? body.answers : {}, subject_breakdown: body.subject_breakdown && typeof body.subject_breakdown === 'object' ? body.subject_breakdown : {} });
    if (error) return NextResponse.json({ error: 'Supabase could not save this result: ' + error.message }, { status: 502 });
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Could not save the exam result.' }, { status: 500 });
  }
}
