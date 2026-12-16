'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Award,
  User,
  Hash,
  Calendar,
  FileText,
  Copy,
  Check,
  Printer,
  ExternalLink,
  Search,
} from 'lucide-react';

function renderFormattedText(text) {
  if (!text) return null;
  const parts = String(text).split(/\*\*(.+?)\*\*/g);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="font-bold text-[#1a3a6e] dark:text-white">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function CertificateResultCard({
  certificate,
  showDirectLink = false,
  onReset,
}) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!certificate) return null;

  const formattedDate = certificate.issue_date
    ? new Date(certificate.issue_date).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'غير محدد';

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(certificate.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // تجاهل أخطاء النسخ
    }
  };

  const handleCopyLink = async () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://molim.team';
      await navigator.clipboard.writeText(`${origin}/verify/${certificate.id}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // تجاهل أخطاء النسخ
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <article className="rounded-3xl bg-white dark:bg-[#0f172a] border border-emerald-200/90 dark:border-emerald-800/60 shadow-[0_18px_45px_rgba(15,23,42,0.08)] overflow-hidden">
      {/* Verified Banner */}
      <div className="bg-gradient-to-l from-emerald-600 to-emerald-700 px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <ShieldCheck size={24} />
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white m-0">
              شهادة موثقة ومعتمدة
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
              تم التحقق من صحة هذه الشهادة في السجل الرسمي لمبادرة مُلم
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
          <Award size={14} />
          <span>سجل رسمي نشط</span>
        </span>
      </div>

      {/* Details Body */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Name */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <User size={15} className="text-[#ff4500]" />
              <span>اسم حامل الشهادة</span>
            </div>
            <p className="text-base sm:text-lg font-black text-[#1a3a6e] dark:text-white">
              {certificate.name}
            </p>
          </div>

          {/* Cert Type */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <Award size={15} className="text-[#ff4500]" />
              <span>نوع الشهادة</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-[#1a3a6e] dark:text-white">
              {certificate.cert_type}
            </p>
          </div>

          {/* Cert ID */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-4">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Hash size={15} className="text-[#ff4500]" />
                <span>الرقم التسلسلي للشهادة</span>
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a3a6e] dark:text-slate-300 hover:text-[#ff4500] transition-colors cursor-pointer"
              >
                {copiedId ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedId ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <p
              className="text-sm sm:text-base font-bold font-mono text-[#1a3a6e] dark:text-white tracking-wide"
              dir="ltr"
            >
              {certificate.id}
            </p>
          </div>

          {/* Issue Date */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <Calendar size={15} className="text-[#ff4500]" />
              <span>تاريخ الإصدار</span>
            </div>
            <p
              suppressHydrationWarning
              className="text-base font-bold text-[#1a3a6e] dark:text-white"
            >
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Certificate Text (if available) */}
        {certificate.certificate_text && (
          <div className="rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/10 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              <FileText size={15} className="text-[#1a3a6e] dark:text-slate-300" />
              <span>نص الشهادة</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {renderFormattedText(certificate.certificate_text)}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a3a6e] hover:bg-[#152f59] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              {copiedLink ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedLink ? 'تم نسخ رابط التحقق' : 'نسخ رابط التحقق'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-[#1a3a6e] dark:text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <Printer size={15} />
              <span>طباعة الإفادة</span>
            </button>

            {showDirectLink && (
              <Link
                href={`/verify/${encodeURIComponent(certificate.id)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:border-[#ff4500] text-[#1a3a6e] dark:text-white text-xs sm:text-sm font-bold transition-colors no-underline"
              >
                <span>فتح الصفحة المباشرة</span>
                <ExternalLink size={14} />
              </Link>
            )}
          </div>

          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors cursor-pointer"
            >
              <Search size={15} />
              <span>التحقق من شهادة أخرى</span>
            </button>
          ) : (
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors no-underline"
            >
              <Search size={15} />
              <span>التحقق من شهادة أخرى</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
