import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawId = (searchParams.get('id') || '').trim();

    if (!rawId) {
      return NextResponse.json(
        { found: false, error: 'يرجى إدخال رقم الشهادة للتحقق.' },
        { status: 400 }
      );
    }

    if (rawId.length < 3 || rawId.length > 100 || !/^[A-Za-z0-9_-]+$/.test(rawId)) {
      return NextResponse.json(
        { found: false, error: 'صيغة رقم الشهادة غير صحيحة. تأكد من إدخال الرقم كما يظهر في الشهادة.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { found: false, error: 'خدمة التحقق غير متاحة حالياً، يرجى المحاولة لاحقاً.' },
        { status: 503 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from('certificates')
      .select('id, name, cert_type, certificate_text, issue_date')
      .ilike('id', rawId)
      .maybeSingle();

    if (error) {
      console.error('[verify-certificate] Supabase error:', error);
      return NextResponse.json(
        { found: false, error: 'حدث خطأ أثناء البحث عن الشهادة، يرجى المحاولة لاحقاً.' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          found: false,
          error: 'لم يتم العثور على شهادة مطابقة لهذا الرقم. تأكد من كتابة الرقم بشكل صحيح.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      found: true,
      certificate: {
        id: data.id,
        name: data.name,
        cert_type: data.cert_type,
        certificate_text: data.certificate_text || '',
        issue_date: data.issue_date,
      },
    });
  } catch (err) {
    console.error('[verify-certificate] Unexpected error:', err);
    return NextResponse.json(
      { found: false, error: 'حدث خطأ غير متوقع أثناء التحقق.' },
      { status: 500 }
    );
  }
}
