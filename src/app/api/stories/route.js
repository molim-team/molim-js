import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let sb;
    try {
      sb = getSupabase();
    } catch {
      return NextResponse.json({ stories: [] });
    }

    const { data, error } = await sb
      .from('contribute_submissions')
      .select(
        'id, name, title, category, country_year, major_level, details, advice, created_at'
      )
      .eq('type', 'story')
      .eq('status', 'approved')
      .eq('allow_publish', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      console.warn('[Stories API] Supabase query error:', error.message);
      return NextResponse.json({ stories: [] });
    }

    return NextResponse.json({ stories: data || [] });
  } catch (err) {
    console.error('[Stories API] Unexpected error:', err);
    return NextResponse.json({ stories: [] }, { status: 500 });
  }
}
