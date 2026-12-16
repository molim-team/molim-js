'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  Loader2,
  AlertTriangle,
  QrCode,
  Hash,
  Database,
  X,
  ArrowLeft,
} from 'lucide-react';
import CertificateResultCard from '@/components/verify/CertificateResultCard';

const HOW_IT_WORKS = [
  {
    icon: Hash,
    title: 'أدخل الرقم التسلسلي',
    desc: 'اكتب رقم الشهادة المطبوع أسفل الشهادة أو المرفق في بريد الإصدار مثل MOLIM-2026-XXXXXXXXXXXX.',
  },
  {
    icon: QrCode,
    title: 'أو امسح رمز QR',
    desc: 'تحتوي كل شهادة صادرة من مُلم على رمز QR يوجهك مباشرة إلى صفحة التوثيق الرسمية.',
  },
  {
    icon: Database,
    title: 'مطابقة فورية وآمنة',
    desc: 'يتم التحقق مباشرة من قاعدة بيانات الشهادات المعتمدة لضمان الأصالة ومنع التزوير.',
  },
];

export default function VerifyClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get('id') || '';

  const [certId, setCertId] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchedId, setSearchedId] = useState('');

  const runVerification = useCallback(async (rawInput) => {
    const cleaned = String(rawInput || '').trim();
    if (!cleaned) {
      setErrorMsg('يرجى إدخال رقم الشهادة أولاً.');
      setResult(null);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setResult(null);
    setSearchedId(cleaned);

    try {
      const res = await fetch(`/api/verify-certificate?id=${encodeURIComponent(cleaned)}`, {
        cache: 'no-store',
      });
      const data = await res.json();

      if (res.ok && data.found && data.certificate) {
        setResult(data.certificate);
      } else {
        setErrorMsg(
          data.error || 'لم يتم العثور على شهادة مطابقة لهذا الرقم. تأكد من كتابته بشكل صحيح.'
        );
      }
    } catch {
      setErrorMsg('تعذر الاتصال بخدمة التحقق حالياً، يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery.trim()) {
      runVerification(initialQuery);
    }
  }, [initialQuery, runVerification]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(certId);
  };

  const handleReset = () => {
    setCertId('');
    setResult(null);
    setErrorMsg('');
    setSearchedId('');
  };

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
            التحقق من الشهادة
          </h1>

          <p className="text-sm md:text-lg text-white/85 max-w-2xl leading-relaxed">
            تحقق فوراً من صحة الشهادات التطوعية والتدريبية الصادرة عن منصة ومبادرة مُلم باستخدام
            الرقم التسلسلي للشهادة.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-14 space-y-8">
        {/* Search Card */}
        <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <label
              htmlFor="certificate-id-input"
              className="block text-sm font-bold text-[#1a3a6e] dark:text-white"
            >
              الرقم التسلسلي للشهادة
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="certificate-id-input"
                  type="text"
                  dir="ltr"
                  value={certId}
                  onChange={(e) => setCertId(e.target.value)}
                  placeholder="MOLIM-2026-XXXXXXXXXXXX"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={loading}
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 pr-11 pl-10 py-3.5 text-sm sm:text-base font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#ff4500] focus:outline-none focus:ring-2 focus:ring-[#ff4500]/15 transition-all disabled:opacity-60"
                />
                {certId && !loading && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="مسح الرقم"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#ff4500] hover:bg-[#e63e00] active:scale-[0.99] text-white text-sm sm:text-base font-bold shadow-[0_4px_14px_rgba(255,69,0,0.28)] transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>جاري التحقق...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    <span>تحقق الآن</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              مثال على صيغة الرقم التسلسلي:{' '}
              <span className="font-mono font-semibold text-[#1a3a6e] dark:text-slate-300" dir="ltr">
                MOLIM-2026-A1B2C3D4E5F6
              </span>
            </p>
          </form>
        </section>

        {/* Error State */}
        {errorMsg && (
          <section
            role="alert"
            aria-live="polite"
            className="rounded-3xl bg-white dark:bg-[#0f172a] border border-rose-200 dark:border-rose-800/60 shadow-sm p-6 sm:p-7"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle size={22} />
              </div>
              <div className="space-y-2 flex-1">
                <h2 className="text-base sm:text-lg font-black text-rose-700 dark:text-rose-300">
                  تعذر التحقق من الشهادة
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {errorMsg}
                </p>
                {searchedId && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    الرقم الذي تم البحث عنه:{' '}
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200" dir="ltr">
                      {searchedId}
                    </span>
                  </p>
                )}
                <div className="pt-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] hover:text-[#e63e00] no-underline"
                  >
                    <span>تواجه مشكلة؟ تواصل مع فريق الدعم</span>
                    <ArrowLeft size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Verified Certificate Result */}
        {result && (
          <CertificateResultCard
            certificate={result}
            showDirectLink
            onReset={handleReset}
          />
        )}

        {/* How Verification Works */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 p-6 shadow-xs"
            >
              <div className="w-11 h-11 rounded-xl bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white flex items-center justify-center mb-4">
                <Icon size={20} />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#1a3a6e] dark:text-white mb-1.5">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
