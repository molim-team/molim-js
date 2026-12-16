'use client';

import React, { useState } from 'react';
import { CheckCircle2, Eye, QrCode, Send, X } from 'lucide-react';
import { CertTypeId, CERT_TYPE_MAP } from '@/data/certificateTemplates';

interface CertificatePreviewModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmIssue?: () => void;
  issuing?: boolean;
  canIssue?: boolean;
  certTypeId: CertTypeId;
  certTitleAr: string;
  certTitleEn: string;
  nameAr: string;
  nameEn: string;
  email: string;
  textAr: string;
  textEn: string;
}

function renderBoldText(text: string): React.ReactNode[] {
  const parts = String(text || '').split(/\*\*(.+?)\*\*/g);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="font-bold text-black">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function CertificatePreviewModal({
  open,
  onClose,
  onConfirmIssue,
  issuing = false,
  canIssue = true,
  certTypeId,
  certTitleAr,
  certTitleEn,
  nameAr,
  nameEn,
  email,
  textAr,
  textEn,
}: CertificatePreviewModalProps) {
  const [langView, setLangView] = useState<'ar' | 'en'>('ar');

  if (!open) return null;

  const config = CERT_TYPE_MAP[certTypeId] || CERT_TYPE_MAP.volunteer;
  const isRecommendation = Boolean(config.isRecommendation);
  const bgSrc = langView === 'en' && config.templateBgEn ? config.templateBgEn : config.templateBg;
  const issueDateAr = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const issueDateEn = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {isRecommendation ? 'معاينة خطاب التوصية قبل الإصدار' : 'معاينة الشهادة قبل الإصدار'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                معاينة تقريبية لتصميم ملفات PDF العربية والإنجليزية ({email || 'بدون بريد بعد'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setLangView('ar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  langView === 'ar'
                    ? 'bg-white dark:bg-[#1e293b] text-[#ff4500] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                النسخة العربية
              </button>
              <button
                type="button"
                onClick={() => setLangView('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  langView === 'en'
                    ? 'bg-white dark:bg-[#1e293b] text-[#ff4500] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                English Version
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 cursor-pointer"
              aria-label="إغلاق المعاينة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Canvas (Portrait A4 for recommendation letters, 10:7 Landscape for certificates) */}
        <div className="p-4 sm:p-6 bg-slate-100/80 dark:bg-[#070b14] flex items-center justify-center">
          {isRecommendation ? (
            <div className="w-full max-w-[540px] aspect-[210/297] relative rounded-xl overflow-hidden shadow-xl border border-slate-300/70 bg-white select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgSrc}
                alt="قالب خطاب التوصية"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {langView === 'ar' ? (
                <div
                  dir="rtl"
                  className="absolute inset-0 z-10 px-[9%] pt-[22%] pb-[28%] text-[#1f2937] text-right overflow-hidden"
                >
                  <div className="text-[clamp(8px,1.2vw,10.5px)] text-[#4b5563] mb-[2.2%]">
                    التاريخ: {issueDateAr}
                  </div>
                  <div className="text-[clamp(9.5px,1.45vw,12.5px)] font-bold text-[#111827] mb-[1.8%]">
                    إلى من يهمه الأمر،
                  </div>
                  <div className="text-[clamp(8.5px,1.3vw,11.5px)] leading-[1.9] text-justify whitespace-pre-line">
                    {textAr ? renderBoldText(textAr) : 'نص خطاب التوصية بالعربية سيظهر هنا...'}
                  </div>

                  {/* QR Verification Preview — centered & lower above navy footer */}
                  <div className="absolute bottom-[9.8%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5">
                    <div className="w-[clamp(36px,7vw,56px)] h-[clamp(36px,7vw,56px)] bg-white rounded-md border border-slate-300 flex items-center justify-center text-slate-900 shadow-xs">
                      <QrCode className="w-4/5 h-4/5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[clamp(6px,0.85vw,8px)] font-bold text-[#4b5563] font-mono bg-white/90 px-1 rounded" dir="ltr">
                      MOLIM-2026-XXXXXX
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  dir="ltr"
                  className="absolute inset-0 z-10 px-[9%] pt-[22%] pb-[28%] text-[#1f2937] text-left overflow-hidden"
                >
                  <div className="text-[clamp(8px,1.2vw,10.5px)] text-[#4b5563] mb-[2.2%]">
                    Date: {issueDateEn}
                  </div>
                  <div className="text-[clamp(9.5px,1.4vw,12px)] font-bold text-[#111827] mb-[1.8%]">
                    To Whom It May Concern,
                  </div>
                  <div className="text-[clamp(8.2px,1.22vw,10.8px)] leading-[1.7] text-left whitespace-pre-line">
                    {textEn ? renderBoldText(textEn) : 'English recommendation letter text will appear here...'}
                  </div>

                  {/* QR Verification Preview — centered & lower above navy footer */}
                  <div className="absolute bottom-[9.8%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5">
                    <div className="w-[clamp(36px,7vw,56px)] h-[clamp(36px,7vw,56px)] bg-white rounded-md border border-slate-300 flex items-center justify-center text-slate-900 shadow-xs">
                      <QrCode className="w-4/5 h-4/5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[clamp(6px,0.85vw,8px)] font-bold text-[#4b5563] font-mono bg-white/90 px-1 rounded">
                      MOLIM-2026-XXXXXX
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full max-w-[820px] aspect-[10/7] relative rounded-xl overflow-hidden shadow-xl border border-slate-300/70 bg-white select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgSrc}
                alt="قالب الشهادة"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {langView === 'ar' ? (
                <div
                  dir="rtl"
                  className="absolute inset-0 z-10 flex flex-col items-center text-[#262626] px-[8%] pt-[14%]"
                >
                  <div className="text-[clamp(15px,2.8vw,27px)] font-extrabold mb-[4.5%] text-center leading-tight">
                    {certTitleAr || config.labelAr}
                  </div>
                  <div className="text-[clamp(9px,1.5vw,15px)] text-[#444] mb-[1.5%] text-center">
                    تقدم هذه الشهادة إلى عضو فريق مُلم
                  </div>
                  <div className="text-[clamp(14px,2.4vw,24px)] font-extrabold -mt-[1.5%] mb-[5%] text-center">
                    {nameAr || 'اسم المتطوع بالعربية'}
                  </div>
                  <div className="text-[clamp(9px,1.4vw,14px)] leading-[1.85] text-center max-w-[88%] whitespace-pre-line">
                    {textAr ? renderBoldText(textAr) : 'نص الشهادة بالعربية سيظهر هنا...'}
                  </div>

                  {/* Signature */}
                  <div className="absolute bottom-[16.5%] right-[14.5%] z-20 text-right leading-tight">
                    <div className="text-[clamp(7px,0.95vw,10px)] text-[#666]">مدير فريق ملم</div>
                    <div className="text-[clamp(9px,1.25vw,13px)] font-extrabold text-[#111] mt-0.5">
                      أصيل الصلوي
                    </div>
                  </div>

                  {/* QR, Code & Date */}
                  <div className="absolute bottom-[3.5%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5">
                    <div className="w-[clamp(40px,8vw,78px)] h-[clamp(40px,8vw,78px)] bg-white rounded-md border border-slate-300 flex items-center justify-center text-slate-900 shadow-xs">
                      <QrCode className="w-4/5 h-4/5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[clamp(6.5px,0.9vw,9.5px)] font-bold text-[#1f2937] font-mono whitespace-nowrap" dir="ltr">
                      MOLIM-2026-XXXXXX
                    </span>
                    <span className="text-[clamp(7px,0.95vw,10px)] font-bold text-[#555] whitespace-nowrap">
                      تاريخ الإصدار: {issueDateAr}
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  dir="ltr"
                  className="absolute inset-0 z-10 flex flex-col items-center text-[#262626] px-[8%] pt-[14%]"
                >
                  <div className="text-[clamp(15px,2.8vw,26px)] font-extrabold mb-[4.5%] text-center leading-tight">
                    {certTitleEn || config.labelEn}
                  </div>
                  <div className="text-[clamp(9px,1.4vw,14px)] text-[#444] mb-[1.5%] text-center">
                    This certificate is presented to a member of the MOLIM Team
                  </div>
                  <div className="text-[clamp(14px,2.3vw,23px)] font-extrabold mb-[3.5%] text-center">
                    {nameEn || 'Recipient Full Name'}
                  </div>
                  <div className="text-[clamp(9px,1.35vw,14px)] leading-[1.75] text-center max-w-[86%] whitespace-pre-line">
                    {textEn ? renderBoldText(textEn) : 'English certificate text will appear here...'}
                  </div>

                  {/* Signature */}
                  <div className="absolute bottom-[16.5%] right-[14%] z-20 text-left leading-tight">
                    <div className="text-[clamp(7px,0.95vw,10px)] text-[#666]">Head of Molim Team</div>
                    <div className="text-[clamp(9px,1.2vw,12px)] font-extrabold text-[#111] mt-0.5">
                      ASEEL AL-SELWI
                    </div>
                  </div>

                  {/* QR, Code & Date */}
                  <div className="absolute bottom-[3.5%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5">
                    <div className="w-[clamp(40px,8vw,78px)] h-[clamp(40px,8vw,78px)] bg-white rounded-md border border-slate-300 flex items-center justify-center text-slate-900 shadow-xs">
                      <QrCode className="w-4/5 h-4/5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[clamp(6.5px,0.9vw,9.5px)] font-bold text-[#1f2937] font-mono whitespace-nowrap">
                      MOLIM-2026-XXXXXX
                    </span>
                    <span className="text-[clamp(7px,0.95vw,10px)] font-bold text-[#555] whitespace-nowrap">
                      Date of Issue: {issueDateEn}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>سيتم توليد رمز QR فريد ورقم شهادة رسمي تلقائياً عند الاعتماد والإصدار.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              تعديل البيانات
            </button>
            {onConfirmIssue && (
              <button
                type="button"
                disabled={issuing || !canIssue}
                onClick={onConfirmIssue}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {issuing
                  ? 'جاري التوليد والإرسال...'
                  : isRecommendation
                  ? 'اعتماد وإصدار وإرسال خطاب التوصية'
                  : 'اعتماد وإصدار وإرسال الشهادة'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
