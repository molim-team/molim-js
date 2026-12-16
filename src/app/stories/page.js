import React from 'react';
import { getSupabase } from '@/lib/supabase';
import StoriesClient from './StoriesClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'قصص المقبولين | مُلِم',
  description:
    'اقرأ تجارب وقصص الطلاب المقبولين في المنح الدراسية والجامعات حول العالم، وتعرف على تفاصيل قبولهم ونصائحهم.',
};

async function getApprovedStories() {
  try {
    const sb = getSupabase();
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
      console.warn('[Stories Page] Supabase query error:', error.message);
      return [];
    }
    return data || [];
  } catch {
    return [];
  }
}

export default async function StoriesPage() {
  const initialStories = await getApprovedStories();
  return <StoriesClient initialStories={initialStories} />;
}
