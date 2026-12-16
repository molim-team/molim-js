import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { ShieldCheck, AlertTriangle, Search, ArrowLeft } from 'lucide-react';
import CertificateResultCard from '@/components/verify/CertificateResultCard';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id || '');
  return {
    title: `التحقق من الشهادة ${decodedId} | مُلم`,
    description: 'صفحة التوثيق الرسمية للشهادات الصادرة عن مبادرة ومنصة مُلم.',
    robots: { index: false, follow: false },
  };
}

export default async function VerifyCertificateByIdPage({ params }) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id || '').trim();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let certificate = null;

  if (supabaseUrl && supabaseKey && decodedId) {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase
      .from('certificates')
      .select('id, name, cert_type, certificate_text, issue_date')
      .ilike('id', decodedId)
      .maybeSingle();

    if (!error && data) {
      certificate = data;
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft)] dark:bg-[#0b1524] pb-16">
      {/* Hero */}
      <section className="page-hero px-4 sm:px-6 pt-14 pb-24 md:pt-20 md:pb-28 text-center">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <ShieldCheck size={16} />
            <span>بوابة التوثيق الرسمية</span>
          </span>

          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            {certificate ? 'نتيجة التحقق من الشهادة' : 'التحقق من الشهادة'}
          </h1>

          <p className="text-sm md:text-base text-white/85 max-w-2xl leading-relaxed">
            {certificate
              ? 'هذه الشهادة مسجلة ومعتمدة رسمياً لدى مبادرة ومنصة مُلم.'
              : 'لم نتمكن من العثور على شهادة مطابقة للرقم المطلوب.'}
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-14">
        {certificate ? (
          <CertificateResultCard certificate={certificate} />
        ) : (
          <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-rose-200 dark:border-rose-800/60 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-8 sm:p-10 text-center max-w-2xl mx-auto">
            <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle size={30} />
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#1a3a6e] dark:text-white mb-2">
              الشهادة غير موجودة
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              لم يتم العثور على شهادة مطابقة للرقم التالي في السجل الرسمي لمُلم:
            </p>
            {decodedId && (
              <p
                className="inline-block px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 font-mono text-sm font-bold text-[#1a3a6e] dark:text-slate-200 mb-7"
                dir="ltr"
              >
                {decodedId}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/verify"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-sm font-bold transition-colors no-underline"
              >
                <Search size={16} />
                <span>البحث برقم شهادة آخر</span>
              </Link>
              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-[#1a3a6e] dark:text-white text-sm font-bold transition-colors no-underline"
              >
                <span>التواصل مع الدعم</span>
                <ArrowLeft size={16} />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
