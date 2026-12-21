'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Film,
  Handshake,
  HelpCircle,
  HeartHandshake,
  ImagePlus,
  KeyRound,
  Layers,
  Link2,
  ListVideo,
  Mail,
  Play,
  Radio,
  RotateCcw,
  Send,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { getYouTubeThumbnail } from '@/lib/youtube';

function YouTubeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

const ITEM_TYPE_META = {
  video: { label: 'فيديو يوتيوب', badgeClass: 'bg-[#ff4500] text-white', Icon: Film },
  livestream: { label: 'بث مباشر / مسجّل', badgeClass: 'bg-rose-600 text-white', Icon: Radio },
  link: { label: 'رابط خارجي', badgeClass: 'bg-[#1a3a6e] text-white', Icon: Link2 },
};

const MOLIMOON_CONTRIBUTION_MESSAGE = `🧭 كل رحلة تبدأ بسؤال... وأحيانًا تكون الإجابة بدايةً لمستقبلٍ مختلف.

تخيّل أنك تقف أمام خريطة واسعة، تتعدد فيها الوجهات، وتتفرع منها المسارات، وفي كل اتجاه فرصة تستحق أن تكتشفها.

لكن... من أين تبدأ؟ وأي طريق يقودك إلى فرصتك؟

هنا تبدأ رحلتك مع مُلمُون.

عشر محطات، نأخذك فيها من اكتشاف عالم المنح إلى الاستعداد لخوض تجربة التقديم، مرورًا بالمهارات التي تحتاجها والفرص التي ربما لم تكن تعرف عنها شيئًا.

🗺️ في محطاتنا الأولى:

- نرسم خريطة المنح ونكتشف أنواعها ومراحل التقديم.
- نتعلم إعداد السيرة الذاتية وخطاب التوصية.
- نكتشف أسرار كتابة خطاب النية وتجهيز الشهادات الداعمة.

🌍 ثم ننطلق في جولة بين وجهات دراسية مختلفة، لنتعرّف على أشهر المنح في:
المجر، روسيا، تركيا، الصين، إندونيسيا، والسعودية.

وفي محطتنا الأخيرة، نفتح نافذة على فرص الدراسة في الجامعات عن بُعد.

ليست مجرد معلومات عابرة؛ بل رحلة معرفية تجمع المهارات، والتجارب، والتفاصيل العملية، وتتيح لك طرح أسئلتك مباشرة خلال الحلقات.
عشر حلقات، ووجهات متعددة، ومعرفة قد تغيّر طريقة نظرتك إلى مستقبلك الأكاديمي.

🚩 هل أنت مستعد لاكتشاف وجهتك القادمة؟


🎓 شهادة إتمام البرنامج: 
يمكنك الحصول على شهادة إتمام البرنامج عند إنجاز 70٪ على الأقل من محتواه. لذلك، احرص على تسجيل الدخول إلى المنصة ومتابعة تقدمك؛ فتسجيل الدخول ضروري لاحتساب إنجازك والحصول على الشهادة.

🔗 ابدأ رحلتك وسجّل في البرنامج: 
https://www.molim.team/training/molimoon

📢 لمتابعة احدث المنح :
قناة مُلِم: https://t.me/molim_team
مجموعة مناقشة قناة مُلِم: https://t.me/molim_grants
منصة مُلِم: https://www.molim.team

مُلمُون | المعرفة بوصلتك نحو الفرص.


أخيرا:
هذه المبادرة يقدمها فريق مُلِم بجهود تطوعية، وهي مجانية بالكامل؛ إيمانًا بأن المعرفة والفرص ينبغي أن تكون أقرب إلى كل من يسعى إليها.

لا تحتفظ بالخريطة لنفسك؛ شاركها مع من يبحث عن طريقه، فقد تكون مشاركتك بداية لرحلة شخص آخر.`;

function getContributionMessage(programId) {
  if (programId === 'molimoon') return MOLIMOON_CONTRIBUTION_MESSAGE;
  return '';
}

function normalizeExternalUrl(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const match = trimmed.match(/https?:\/\/\S+/i);
  if (match) return match[0];
  return `https://${trimmed}`;
}

function readAndCompressImage(file, maxDimension = 1000, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('يرجى اختيار ملف صورة صالح (PNG / JPG / WEBP)'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (file.size <= 700 * 1024) {
        resolve({ dataUrl, fileName: file.name });
        return;
      }
      const img = new Image();
      img.onerror = () => resolve({ dataUrl, fileName: file.name });
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, fileName: file.name });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        resolve({ dataUrl: compressed, fileName: `${base}.jpg` });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function CircleCreditsStrip({
  title,
  subtitle,
  items = [],
  Icon,
  accentRingClass = 'group-hover:ring-[#ff4500]',
  iconColorClass = 'text-[#ff4500]',
  badgeBgClass = 'bg-[#ff4500]/10 text-[#ff4500]',
  variant = 'person',
  alwaysShow = false,
  emptyText = '',
  children = null,
}) {
  const rowRef = useRef(null);

  if (!alwaysShow && (!Array.isArray(items) || items.length === 0)) return null;

  const scrollRow = (direction) => {
    const el = rowRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const isPartner = variant === 'partner';

  return (
    <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-col items-center text-center gap-1.5">
        <h2 className="text-xl sm:text-2xl font-black text-[#1a3a6e] dark:text-white flex items-center justify-center gap-2.5 flex-wrap">
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${badgeBgClass}`}>
            <Icon className="w-5 h-5" />
          </span>
          <span>{title}</span>
          {items.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
              {items.length}
            </span>
          )}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            {subtitle}
          </p>
        )}
      </div>

      {items.length > 0 ? (
        <div
          ref={rowRef}
          className="overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="min-w-full w-max flex items-start justify-center gap-6 sm:gap-8 px-1">
            {items.map((entry, idx) => {
              const href = entry.showUrl === false ? '' : normalizeExternalUrl(entry.url);
              const hasUrl = Boolean(href);
              const WrapperTag = hasUrl ? 'a' : 'div';
              const wrapperProps = hasUrl
                ? {
                    href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  }
                : {};

              return (
                <WrapperTag
                  key={entry.id || `${entry.name}-${idx}`}
                  {...wrapperProps}
                  className={`group w-[116px] sm:w-[132px] shrink-0 snap-start flex flex-col items-center text-center gap-2.5 ${
                    hasUrl ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="relative">
                    <div
                      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-slate-200 dark:border-white/15 ring-2 ring-transparent ${
                        hasUrl ? `${accentRingClass} group-hover:scale-105` : ''
                      } transition-all duration-300 flex items-center justify-center shadow-sm ${
                        isPartner
                          ? 'bg-white dark:bg-white/10 p-2.5'
                          : 'bg-slate-100 dark:bg-white/10'
                      }`}
                    >
                      {entry.image ? (
                        <img
                          src={entry.image}
                          alt={entry.name || title}
                          loading="lazy"
                          className={`w-full h-full ${
                            isPartner ? 'object-contain rounded-full' : 'object-cover'
                          }`}
                        />
                      ) : (
                        <Icon className={`w-8 h-8 ${iconColorClass} opacity-80`} />
                      )}
                    </div>

                    {hasUrl && (
                      <span
                        title="زيارة القناة أو الحساب"
                        className="absolute bottom-0 left-0 w-7 h-7 rounded-full bg-[#ff4500] text-white border-2 border-white dark:border-[#0f172a] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="w-full space-y-0.5 px-1 text-center">
                    <h3 className="font-bold text-xs sm:text-sm text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-2 leading-snug text-center">
                      {entry.name}
                    </h3>
                    {entry.role && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 text-center">
                        {entry.role}
                      </p>
                    )}
                  </div>
                </WrapperTag>
              );
            })}
          </div>
        </div>
      ) : (
        emptyText && (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center">
            {emptyText}
          </p>
        )
      )}

      {items.length > 5 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollRow('right')}
            aria-label={`تمرير ${title} لليمين`}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-[#ff4500] hover:text-white text-slate-700 dark:text-slate-200 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollRow('left')}
            aria-label={`تمرير ${title} لليسار`}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-[#ff4500] hover:text-white text-slate-700 dark:text-slate-200 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      )}

      {children}
    </section>
  );
}

function BecomeContributorBox({ programId, programTitle }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [contribution, setContribution] = useState('');
  const [logoImage, setLogoImage] = useState(null); // { dataUrl, fileName }
  const [proofImage, setProofImage] = useState(null); // { dataUrl, fileName }
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const shareMessage = getContributionMessage(programId);

  const handleCopyMessage = async () => {
    if (!shareMessage) return;
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareMessage;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const processed = await readAndCompressImage(file, 500, 0.88);
      setLogoImage(processed);
    } catch (err) {
      setError(err.message || 'تعذر قراءة صورة الشعار');
    }
  };

  const handleProofChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const processed = await readAndCompressImage(file, 1280, 0.82);
      setProofImage(processed);
    } catch (err) {
      setError(err.message || 'تعذر قراءة لقطة الشاشة');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('يرجى كتابة اسمك أو اسم قناتك / مبادرتك.');
      return;
    }
    if (!proofImage) {
      setError('يرجى إرفاق لقطة شاشة تثبت مساهمتك في نشر البرنامج التدريبي.');
      return;
    }
    if (contribution.trim().length < 10) {
      setError('يرجى كتابة وصف بسيط لكيفية مساهمتك في نشر البرنامج (10 أحرف على الأقل).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'training_contributor',
          title: `مساهمة في نشر البرنامج التدريبي: ${programTitle}`,
          category: programTitle,
          name: name.trim(),
          link: channelUrl.trim(),
          details: contribution.trim(),
          logoBase64: logoImage?.dataUrl || '',
          logoFileName: logoImage?.fileName || '',
          proofBase64: proofImage?.dataUrl || '',
          proofFileName: proofImage?.fileName || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'تعذر إرسال المساهمة، يرجى المحاولة مرة أخرى.');
      }
      setSuccess(true);
      setName('');
      setChannelUrl('');
      setContribution('');
      setLogoImage(null);
      setProofImage(null);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء الإرسال.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-4">
      <div className="rounded-2xl bg-gradient-to-l from-[#1a3a6e] via-[#132b54] to-[#0f2447] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white shadow-md">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#ff7847]">
            ساهم في نشر الفائدة واظهر معنا
          </div>
          <h3 className="font-black text-sm sm:text-base text-white">
            هل نشرت هذا البرنامج التدريبي في قناتك أو مجموعتك؟
          </h3>
          <p className="text-xs text-white/80 leading-relaxed">
            ارفع لقطة شاشة تثبت مساهمتك وأضف <strong className="text-white">صورة شعارك ورابط قناتك</strong> مباشرة هنا، ليتم عرضها ضمن دوائر المساهمين.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {shareMessage && (
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>تم نسخ الرسالة</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ رسالة المساهمة</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setOpen((prev) => !prev);
              setSuccess(false);
              setError('');
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0 cursor-pointer"
          >
            {open ? (
              <>
                <X className="w-4 h-4" />
                <span>إغلاق النموذج</span>
              </>
            ) : (
              <>
                <HeartHandshake className="w-4 h-4" />
                <span>أصبح مساهم</span>
              </>
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#162033] border border-slate-200 dark:border-white/10 p-5 space-y-4">
          {success ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="font-bold text-sm sm:text-base">
                تم استلام مساهمتك بنجاح! شكراً لمشاركتك في نشر البرنامج 🎉
              </p>
              <p className="text-xs opacity-85">
                سيراجع الفريق لقطة الشاشة ويضيف شعارك واسمك ورابط قناتك مباشرة في دوائر المساهمين.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {shareMessage && (
                <div className="rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#1a3a6e] dark:text-white">
                        رسالة المساهمة الجاهزة للمشاركة
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                        شارك هذه الرسالة في قناتك أو مجموعتك لتصبح مساهماً، أو اكتب رسالة بأسلوبك الخاص بشرط أن تتحدث عن محور البرنامج وطريقة البرنامج وتفاصيله الأساسية.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a3a6e] hover:bg-[#132b54] text-white text-xs font-bold transition shrink-0 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ الرسالة</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 max-h-64 overflow-y-auto">
                    {shareMessage}
                  </pre>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    اسمك أو اسم القناة / المبادرة *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: هيا يا شباب"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    رابط قناتك أو حسابك (اختياري)
                  </label>
                  <input
                    type="url"
                    value={channelUrl}
                    onChange={(e) => setChannelUrl(e.target.value)}
                    placeholder="https://t.me/... أو https://youtube.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Direct Image Uploads: Proof Screenshot + Logo */}
              <div className="grid sm:grid-cols-2 gap-3">
                {/* 1. Proof Screenshot (Required) */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                      1. لقطة شاشة إثبات المساهمة *
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      صوّر الشاشة للمنشور أو الرسالة التي نشرت فيها البرنامج لإثبات مساهمتك.
                    </p>
                  </div>

                  {proofImage ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={proofImage.dataUrl}
                        alt="معاينة إثبات المساهمة"
                        className="w-20 h-14 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                          تم إرفاق الإثبات ✓
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-bold text-[#1a3a6e] dark:text-sky-300 cursor-pointer hover:underline">
                            تغيير
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProofChange}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setProofImage(null)}
                            className="text-[11px] text-rose-500 hover:underline cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed border-[#1a3a6e]/40 dark:border-white/20 bg-[#1a3a6e]/5 dark:bg-white/5 text-[#1a3a6e] dark:text-sky-200 text-xs font-bold cursor-pointer hover:border-[#ff4500] hover:text-[#ff4500] transition">
                      <Camera className="w-4 h-4" />
                      <span>رفع لقطة شاشة الإثبات</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProofChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* 2. Logo / Avatar (Direct Upload) */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                      2. صورة شعارك أو صورتك (اختياري)
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      الصورة التي ستظهر مباشرة داخل دائرتك في قسم المساهمين.
                    </p>
                  </div>

                  {logoImage ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={logoImage.dataUrl}
                        alt="معاينة الشعار"
                        className="w-14 h-14 rounded-full object-cover border-2 border-[#ff4500]/50 shrink-0"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                          تم إرفاق الشعار ✓
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-bold text-[#1a3a6e] dark:text-sky-300 cursor-pointer hover:underline">
                            تغيير
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoChange}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setLogoImage(null)}
                            className="text-[11px] text-rose-500 hover:underline cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-white/5 text-[#1a3a6e] dark:text-sky-300 text-xs font-bold cursor-pointer hover:border-[#ff4500] transition">
                      <ImagePlus className="w-4 h-4" />
                      <span>رفع صورة الشعار / صورتك</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  كيف ساهمت في نشر هذا البرنامج التدريبي؟ *
                </label>
                <textarea
                  rows={3}
                  required
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                  placeholder="اكتب باختصار أين نشرت البرنامج (قناة تليجرام، مجموعة طلابية، حسابك...) مع رابط المنشور إن وجد..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs sm:text-sm font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'جاري الإرسال...' : 'إرسال المساهمة'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function TrainingRegisterModal({ program, onClose }) {
  const [fullNameAr, setFullNameAr] = useState('');
  const [fullNameEn, setFullNameEn] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (fullNameAr.trim().length < 3) {
      setError('يرجى كتابة الاسم الكامل بالعربية كما هو في جواز السفر.');
      return;
    }
    if (fullNameEn.trim().length < 3 || !/[a-zA-Z]/.test(fullNameEn)) {
      setError('يرجى كتابة الاسم الكامل بالإنجليزية كما هو في جواز السفر.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('يرجى كتابة بريد إلكتروني صحيح لاستلام الشهادة عليه.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/training-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: program.id,
          programTitle: program.title,
          fullNameAr: fullNameAr.trim(),
          fullNameEn: fullNameEn.trim(),
          email: email.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'تعذر إتمام التسجيل حالياً، يرجى المحاولة لاحقاً.');
      }
      try {
        localStorage.setItem('molim_training_email', email.trim().toLowerCase());
      } catch {
        // Ignore storage errors
      }
      setSuccessMsg(
        data.message ||
          'تم تسجيلك في البرنامج التدريبي بنجاح! ستصلك الشهادة على بريدك الإلكتروني عند إتمام البرنامج 🎉'
      );
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء التسجيل.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="font-black text-lg flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#ff4500]" />
              <span>التسجيل في البرنامج التدريبي</span>
            </h2>
            <p className="text-xs text-sky-100 mt-0.5">{program.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {successMsg ? (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="font-bold text-sm sm:text-base">{successMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
              >
                حسناً
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Passport Name Note */}
              <div className="p-3.5 rounded-2xl bg-[#1a3a6e]/5 dark:bg-white/5 border border-[#1a3a6e]/15 dark:border-white/10 text-[#1a3a6e] dark:text-slate-200 text-xs leading-relaxed flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#ff4500] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">ملاحظة مهمة بخصوص الاسم: </span>
                  يرجى كتابة الاسم بالعربية والإنجليزية <strong>تماماً كما هو في جواز السفر</strong>، لأن هذا الاسم هو الذي سيُعتمد في التقديم وإصدار الشهادات.
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  1. الاسم الكامل بالعربية (كما في جواز السفر) *
                </label>
                <input
                  type="text"
                  required
                  value={fullNameAr}
                  onChange={(e) => setFullNameAr(e.target.value)}
                  placeholder="مثال: أصيل محمد الصلوي"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  2. الاسم الكامل بالإنجليزية (كما في جواز السفر) *
                </label>
                <input
                  type="text"
                  required
                  value={fullNameEn}
                  onChange={(e) => setFullNameEn(e.target.value)}
                  placeholder="e.g. Aseel Mohammed Al-Salwi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  3. البريد الإلكتروني *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                    dir="ltr"
                  />
                </div>
                <p className="text-[11px] text-[#1a3a6e] dark:text-sky-300 font-semibold mt-1.5 leading-relaxed">
                  ضروري كتابة البريد الإلكتروني بشكل صحيح، لأن هذا هو البريد الذي ستصلك عليه الشهادة بعد إتمام البرنامج التدريبي.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs sm:text-sm font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{submitting ? 'جاري التسجيل...' : 'تأكيد التسجيل'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function formatRemaining24h(closedAtMs, nowMs) {
  const diff = closedAtMs - nowMs;
  if (diff <= 0) return '';
  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `متبقي ${hours}س ${minutes}د`;
  return `متبقي ${Math.max(1, minutes)} دقيقة`;
}

function AttendanceCheckInModal({ program, episode, nowMs, onClose, onOpenRegister }) {
  const [email, setEmail] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem('molim_training_email') || '';
    } catch {
      return '';
    }
  });
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notRegistered, setNotRegistered] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const closedAtMs = episode.attendanceClosedAt
    ? new Date(episode.attendanceClosedAt).getTime()
    : episode.attendanceOpenedAt
      ? new Date(episode.attendanceOpenedAt).getTime() + 24 * 60 * 60 * 1000
      : 0;
  const isExpired =
    Boolean(episode.attendanceManuallyClosed) || (closedAtMs > 0 && nowMs > closedAtMs);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotRegistered(false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('يرجى إدخال بريدك الإلكتروني المسجّل في البرنامج.');
      return;
    }
    if (!code.trim()) {
      setError('يرجى كتابة كود الحلقة (الكلمة أو الرقم المذكور في الحلقة).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/training-attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: program.id,
          episodeId: episode.id,
          email: email.trim(),
          code: code.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.notRegistered) setNotRegistered(true);
        throw new Error(data.error || 'تعذر تسجيل الحضور.');
      }
      try {
        localStorage.setItem('molim_training_email', email.trim().toLowerCase());
      } catch {
        // Ignore
      }
      setSuccessMsg(data.message || 'تم تسجيل حضورك بنجاح 🎉');
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء تسجيل الحضور.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="font-black text-base sm:text-lg flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#ff4500]" />
              <span>تسجيل حضور الحلقة</span>
            </h2>
            <p className="text-xs text-sky-100 mt-0.5 line-clamp-1">{episode.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {isExpired ? (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[#1a3a6e] dark:text-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] mx-auto flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <p className="font-black text-base">راحت عليك يا عسل 😅</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                انتهت مهلة الـ 24 ساعة لتسجيل حضور هذه الحلقة وأُغلق التسجيل تلقائياً. لا تفوّت الحلقات القادمة!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-[#1a3a6e] hover:bg-[#ff4500] text-white text-xs font-bold transition cursor-pointer"
              >
                حسناً
              </button>
            </div>
          ) : successMsg ? (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="font-bold text-sm sm:text-base">{successMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold space-y-2">
                  <p>{error}</p>
                  {notRegistered && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRegister();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ff4500] text-white text-[11px] font-bold cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      سجّل في البرنامج الآن
                    </button>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  البريد الإلكتروني المسجّل في البرنامج *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  كود الحلقة (الكلمة أو الرقم المذكور في الحلقة) *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="اكتب كود الحلقة هنا..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs sm:text-sm font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? 'جاري التأكيد...' : 'تأكيد الحضور'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TrainingProgramClient({ program }) {
  const items = useMemo(
    () =>
      (program?.items || []).map((item) => ({
        ...item,
        type: item.type || 'video',
        thumbnail: item.thumbnail || getYouTubeThumbnail(item.url) || '',
      })),
    [program]
  );

  const team = useMemo(
    () => (Array.isArray(program?.team) ? program.team.filter((c) => c?.name || c?.image) : []),
    [program]
  );
  const partnerships = useMemo(
    () =>
      Array.isArray(program?.partnerships)
        ? program.partnerships.filter((c) => c?.name || c?.image)
        : [],
    [program]
  );
  const contributors = useMemo(
    () =>
      Array.isArray(program?.participants)
        ? program.participants.filter((c) => c?.name || c?.image)
        : [],
    [program]
  );

  const modules = program?.modules || [];
  const questions = program?.questions || [];
  const hasItems = items.length > 0;
  const hasModules = modules.length > 0;
  const hasQuiz = questions.length > 0;
  const showTabs = hasModules || hasQuiz;

  const initialTab = hasItems
    ? '__playlist__'
    : modules[0]?.id || (hasQuiz ? '__quiz__' : '__playlist__');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [itemFilter, setItemFilter] = useState('all');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [attendanceEpisode, setAttendanceEpisode] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const stripRef = useRef(null);

  const activeModule = modules.find((m) => m.id === activeTab);

  const itemTypeCounts = useMemo(() => {
    const counts = { video: 0, livestream: 0, link: 0, upcoming: 0 };
    items.forEach((it) => {
      const key = it.type && counts[it.type] !== undefined ? it.type : 'video';
      counts[key] += 1;
      if (it.upcoming) counts.upcoming += 1;
    });
    return counts;
  }, [items]);

  const allLivestreams =
    items.length > 0 && itemTypeCounts.livestream === items.length && itemTypeCounts.video === 0;
  const mediaSectionTitle = allLivestreams ? 'سلسلة البثوث' : 'حلقات وسلسلة الفيديوهات';
  const mediaTabLabel = allLivestreams ? 'سلسلة البثوث' : 'سلسلة الفيديوهات';
  const MediaHeadingIcon = allLivestreams ? Radio : ListVideo;

  const filteredItems = useMemo(() => {
    if (itemFilter === 'all') return items;
    if (itemFilter === 'upcoming') return items.filter((it) => Boolean(it.upcoming));
    return items.filter((it) => it.type === itemFilter);
  }, [items, itemFilter]);

  const scrollStrip = (direction) => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const score = hasQuiz
    ? Math.round(
        (questions.filter((q) => answers[q.id] === q.correctIndex).length / questions.length) * 100
      )
    : 0;
  const passScore = program?.passScore ?? 80;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#070b14] py-10 sm:py-12 px-4 sm:px-6" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/training"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#ff4500] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى البرامج التدريبية
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>التسجيل في البرنامج التدريبي</span>
            </button>

            {program?.playlistUrl && (
              <a
                href={normalizeExternalUrl(program.playlistUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition shadow-sm"
              >
                <YouTubeIcon className="w-4 h-4" />
                <span>فتح قائمة التشغيل في يوتيوب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* 1. Program Header + Top Video Strip */}
        <div className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
          <header className="p-6 sm:p-8 bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] text-white">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium">
                    <Layers className="w-3.5 h-3.5" />
                    {program.category || 'برنامج تدريبي — منصة مُلم'}
                  </span>
                  {hasItems && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/90 text-xs font-bold">
                      <ListVideo className="w-3.5 h-3.5" />
                      {items.length} حلقة
                    </span>
                  )}
                  {hasModules && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                      {modules.length} وحدات
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold">{program.title}</h1>
                {program.subtitle && (
                  <p className="text-sky-100 mt-2 text-sm sm:text-base">{program.subtitle}</p>
                )}
                {program.description && (
                  <p className="text-white/80 mt-2 text-sm leading-relaxed">{program.description}</p>
                )}
              </div>

              {program.coverImage && (
                <div className="w-full md:w-64 aspect-video rounded-2xl overflow-hidden border border-white/20 shadow-lg shrink-0 bg-slate-900">
                  <img
                    src={program.coverImage}
                    alt={program.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </header>

          {/* Optional Tabs when Modules or Quiz exist */}
          {showTabs && (
            <div className="flex flex-wrap gap-2 p-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setActiveTab('__playlist__')}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                  activeTab === '__playlist__'
                    ? 'bg-[#ff4500] text-white shadow-sm'
                    : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                }`}
              >
                <MediaHeadingIcon className="w-4 h-4" />
                <span>{mediaTabLabel} ({items.length})</span>
              </button>

              {modules.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === mod.id
                      ? 'bg-[#ff4500] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                  }`}
                >
                  <span>{mod.icon || '📘'}</span>
                  <span>{mod.title}</span>
                </button>
              ))}

              {hasQuiz && (
                <button
                  type="button"
                  onClick={() => setActiveTab('__quiz__')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === '__quiz__'
                      ? 'bg-[#1a3a6e] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#1a3a6e]/50'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>الاختبار التقييمي ({questions.length})</span>
                </button>
              )}
            </div>
          )}

          {/* Main Content Area */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Top Horizontal Video / Livestream Strip */}
            {activeTab === '__playlist__' && (
              <div className="space-y-4">
                <div className="flex flex-col items-center text-center gap-1">
                  <h2 className="text-xl sm:text-2xl font-black text-[#1a3a6e] dark:text-white flex items-center justify-center gap-2 flex-wrap">
                    <MediaHeadingIcon className="w-5 h-5 text-[#ff4500]" />
                    <span>{mediaSectionTitle}</span>
                    {hasItems && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#ff4500]/10 text-[#ff4500]">
                        {filteredItems.length}
                      </span>
                    )}
                  </h2>
                  {hasItems && filteredItems.length > 3 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      اسحب الشريط أو استخدم الأسهم بالأسفل للتنقل يميناً ويساراً بين الحلقات
                    </p>
                  )}
                </div>

                {hasItems ? (
                  <>
                    {(
                      [
                        itemTypeCounts.video > 0,
                        itemTypeCounts.livestream > 0,
                        itemTypeCounts.link > 0,
                      ].filter(Boolean).length > 1 ||
                      (itemTypeCounts.upcoming > 0 && itemTypeCounts.upcoming < items.length)
                    ) && (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {[
                          { id: 'all', label: `الكل (${items.length})` },
                          itemTypeCounts.video > 0 && {
                            id: 'video',
                            label: `فيديوهات (${itemTypeCounts.video})`,
                          },
                          itemTypeCounts.livestream > 0 && {
                            id: 'livestream',
                            label: `بثوث (${itemTypeCounts.livestream})`,
                          },
                          itemTypeCounts.link > 0 && {
                            id: 'link',
                            label: `روابط (${itemTypeCounts.link})`,
                          },
                          itemTypeCounts.upcoming > 0 && {
                            id: 'upcoming',
                            label: `قريباً (${itemTypeCounts.upcoming})`,
                          },
                        ]
                          .filter(Boolean)
                          .map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setItemFilter(f.id)}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                itemFilter === f.id
                                  ? 'bg-[#1a3a6e] text-white'
                                  : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                      </div>
                    )}

                    <div
                      ref={stripRef}
                      className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {filteredItems.map((item, idx) => {
                        const meta = ITEM_TYPE_META[item.type] || ITEM_TYPE_META.video;
                        const TypeIcon = meta.Icon;
                        const isUpcoming = Boolean(item.upcoming) && !item.isLiveNow;
                        const isLiveNow = Boolean(item.isLiveNow);
                        const href = normalizeExternalUrl(item.url);
                        const isClickable = Boolean(href);
                        const LinkTag = isClickable ? 'a' : 'div';
                        const linkProps = isClickable
                          ? {
                              href,
                              target: '_blank',
                              rel: 'noopener noreferrer',
                            }
                          : {};

                        const openedAtMs = item.attendanceOpenedAt
                          ? new Date(item.attendanceOpenedAt).getTime()
                          : 0;
                        const closedAtMs = item.attendanceClosedAt
                          ? new Date(item.attendanceClosedAt).getTime()
                          : openedAtMs
                            ? openedAtMs + 24 * 60 * 60 * 1000
                            : 0;
                        const isAttendanceOpen =
                          openedAtMs > 0 && !item.attendanceManuallyClosed && nowMs <= closedAtMs;
                        const isAttendanceExpired =
                          openedAtMs > 0 && (Boolean(item.attendanceManuallyClosed) || nowMs > closedAtMs);
                        const remainingLabel = isAttendanceOpen
                          ? formatRemaining24h(closedAtMs, nowMs)
                          : '';

                        return (
                          <div
                            key={item.id || `${item.url}-${idx}`}
                            className={`group w-[275px] sm:w-[305px] shrink-0 snap-start rounded-2xl overflow-hidden bg-slate-50 dark:bg-[#162033] border transition-all flex flex-col ${
                              isLiveNow
                                ? 'border-[#ff4500] ring-1 ring-[#ff4500]/30 shadow-md'
                                : isUpcoming
                                  ? 'border-[#1a3a6e]/30 dark:border-white/15'
                                  : isAttendanceOpen
                                    ? 'border-[#ff4500]/60 dark:border-[#ff4500]/50 shadow-sm'
                                    : 'border-slate-200/80 dark:border-white/10'
                            } hover:border-[#ff4500] hover:shadow-md`}
                          >
                            <LinkTag
                              {...linkProps}
                              className={`flex-1 flex flex-col ${isClickable ? 'cursor-pointer' : 'opacity-95'}`}
                            >
                              <div className="relative aspect-video bg-slate-900 overflow-hidden">
                                {item.thumbnail ? (
                                  <img
                                    src={item.thumbnail}
                                    alt={item.title}
                                    loading="lazy"
                                    className={`w-full h-full object-cover transition-transform duration-300 ${
                                      isUpcoming ? 'opacity-80 group-hover:scale-105' : 'group-hover:scale-105'
                                    }`}
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-bl from-[#1a3a6e] via-[#132b54] to-[#0b1933] flex flex-col items-center justify-center text-white/85 gap-2">
                                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                                      {isUpcoming ? (
                                        <Clock className="w-6 h-6 text-[#ff4500]" />
                                      ) : (
                                        <TypeIcon className="w-6 h-6 text-[#ff4500]" />
                                      )}
                                    </div>
                                    {isUpcoming && (
                                      <span className="text-xs font-bold text-white/90">
                                        {item.scheduledDate ? `قريباً · ${item.scheduledDate}` : 'قريباً'}
                                      </span>
                                    )}
                                  </div>
                                )}

                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#0f2447]/85 backdrop-blur-xs border border-white/15 text-white text-[11px] font-bold">
                                  #{String(idx + 1).padStart(2, '0')}
                                </span>

                                {isLiveNow ? (
                                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#ff4500] text-white shadow-md">
                                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                    <span>مباشر الآن</span>
                                  </span>
                                ) : isUpcoming ? (
                                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0f2447]/90 backdrop-blur-xs text-white border border-[#ff4500]/50 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff4500] animate-pulse" />
                                    <span>قريباً</span>
                                  </span>
                                ) : (
                                  <span
                                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${meta.badgeClass}`}
                                  >
                                    <TypeIcon className="w-3 h-3" />
                                    {meta.label}
                                  </span>
                                )}

                                {isUpcoming && item.scheduledDate ? (
                                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ff4500] text-white text-[11px] font-bold shadow-sm">
                                    <Clock className="w-3 h-3" />
                                    <span>{item.scheduledDate}</span>
                                  </span>
                                ) : (
                                  item.duration && (
                                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/80 text-white text-[11px] font-bold">
                                      {item.duration}
                                    </span>
                                  )
                                )}

                                {!isUpcoming && isClickable && (
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                    <span className="w-11 h-11 rounded-full bg-[#ff4500]/95 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                                      <Play className="w-5 h-5" fill="currentColor" />
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                                <div>
                                  <h3 className="font-bold text-sm sm:text-base text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-2">
                                    {item.title}
                                  </h3>
                                  {item.description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                      {item.description}
                                    </p>
                                  )}
                                </div>

                                <div className="pt-2 flex items-center justify-end text-xs font-bold gap-1">
                                  {isUpcoming ? (
                                    isClickable ? (
                                      <span className="inline-flex items-center gap-1 text-[#1a3a6e] dark:text-sky-200 group-hover:text-[#ff4500] transition-colors">
                                        <span>قريباً — فتح التذكير</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[#1a3a6e]/80 dark:text-slate-300">
                                        <Clock className="w-3.5 h-3.5 text-[#ff4500]" />
                                        <span>{item.scheduledDate ? `قريباً · ${item.scheduledDate}` : 'قريباً — لم ينزل بعد'}</span>
                                      </span>
                                    )
                                  ) : isLiveNow ? (
                                    <span className="inline-flex items-center gap-1.5 text-[#ff4500]">
                                      <span className="w-2 h-2 rounded-full bg-[#ff4500] animate-pulse" />
                                      <span>شاهد البث المباشر الآن</span>
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[#ff4500]">
                                      <span>{item.type === 'link' ? 'فتح الرابط' : 'مشاهدة على يوتيوب'}</span>
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </span>
                                  )}
                                </div>
                              </div>
                            </LinkTag>

                            {/* Attendance 24h Check-in Bar (Molim Brand Styled) */}
                            {(isAttendanceOpen || isAttendanceExpired) && (
                              <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-white/[0.02]">
                                {isAttendanceOpen ? (
                                  <button
                                    type="button"
                                    onClick={() => setAttendanceEpisode(item)}
                                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] hover:from-[#ff4500] hover:to-[#e63e00] text-white text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer shadow-sm"
                                  >
                                    <span className="inline-flex items-center gap-1.5">
                                      <KeyRound className="w-3.5 h-3.5 text-[#ff7847] group-hover:text-white" />
                                      <span>سجّل حضور الحلقة</span>
                                    </span>
                                    {remainingLabel && (
                                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#ff4500] text-white font-bold">
                                        {remainingLabel}
                                      </span>
                                    )}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setAttendanceEpisode(item)}
                                    className="w-full py-2 px-3 rounded-xl bg-slate-200/70 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#1a3a6e]/15 dark:hover:bg-white/15 transition"
                                  >
                                    <Clock className="w-3.5 h-3.5 text-[#ff4500]" />
                                    <span>راحت عليك يا عسل 😅 (انتهت الـ 24 ساعة)</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Large Centered Navigation Arrows Below Episodes (only when > 3 items) */}
                    {filteredItems.length > 3 && (
                      <div className="flex items-center justify-center gap-4 pt-2">
                        <button
                          type="button"
                          onClick={() => scrollStrip('right')}
                          aria-label="التمرير لليمين"
                          className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#1a3a6e] hover:bg-[#ff4500] dark:bg-white/15 dark:hover:bg-[#ff4500] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <ChevronRight className="w-7 h-7" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollStrip('left')}
                          aria-label="التمرير لليسار"
                          className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#1a3a6e] hover:bg-[#ff4500] dark:bg-white/15 dark:hover:bg-[#ff4500] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <ChevronLeft className="w-7 h-7" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    لا توجد حلقات أو فيديوهات مضافة داخل هذا البرنامج بعد.
                  </div>
                )}
              </div>
            )}

            {/* Text Modules view */}
            {activeTab !== '__playlist__' && activeTab !== '__quiz__' && activeModule && (
              <div className="space-y-6">
                {(activeModule.sections || []).map((sec, idx) => (
                  <section
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3"
                  >
                    {sec.heading && (
                      <h2 className="text-lg font-bold text-[#1a3a6e] dark:text-sky-300">
                        {sec.heading}
                      </h2>
                    )}
                    {sec.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {sec.description}
                      </p>
                    )}
                    {Array.isArray(sec.items) && sec.items.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {sec.items.map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#ff4500] shrink-0 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                {(activeModule.sections || []).length === 0 && (
                  <p className="text-sm text-slate-500">لا توجد أقسام مضافة داخل هذه الوحدة بعد.</p>
                )}
              </div>
            )}

            {/* Quiz view */}
            {activeTab === '__quiz__' && hasQuiz && (
              <div className="space-y-6">
                {submitted && (
                  <div
                    className={`p-5 rounded-2xl border ${
                      score >= passScore
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-lg">
                          نتيجتك: {score}% {score >= passScore ? '🎉 اجتزت بنجاح' : '⚠️ لم تصل لدرجة النجاح'}
                        </p>
                        <p className="text-xs opacity-80 mt-1">درجة النجاح المطلوبة: {passScore}%</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAnswers({});
                          setSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 dark:bg-black/30 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        إعادة المحاولة
                      </button>
                    </div>
                  </div>
                )}

                {questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3"
                  >
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid gap-2">
                      {(q.options || []).map((opt, oIdx) => {
                        const isSelected = answers[q.id] === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let style =
                          'border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:border-[#ff4500]/50';
                        if (submitted) {
                          if (isCorrect) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30';
                          else if (isSelected) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/30';
                        } else if (isSelected) {
                          style = 'border-[#ff4500] bg-[#ff4500]/10';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                            className={`text-right px-4 py-3 rounded-xl border text-sm transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {!submitted && (
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < questions.length}
                    onClick={() => setSubmitted(true)}
                    className="w-full py-3.5 rounded-xl bg-[#ff4500] text-white font-bold disabled:opacity-50"
                  >
                    عرض النتيجة
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 2. شريط فريق العمل (دوائر) */}
        <CircleCreditsStrip
          title="فريق العمل"
          subtitle="القائمون على إعداد وتقديم هذا البرنامج التدريبي"
          items={team}
          Icon={Users}
          accentRingClass="group-hover:ring-[#1a3a6e] dark:group-hover:ring-sky-400"
          iconColorClass="text-[#1a3a6e] dark:text-sky-300"
          badgeBgClass="bg-[#1a3a6e]/10 text-[#1a3a6e] dark:bg-sky-500/15 dark:text-sky-300"
          variant="person"
        />

        {/* 3. شريط الشراكات (دوائر) */}
        <CircleCreditsStrip
          title="الشراكات"
          subtitle="الشركاء والاتحادات والجهات المتعاونة في هذا البرنامج"
          items={partnerships}
          Icon={Handshake}
          accentRingClass="group-hover:ring-[#ff4500]"
          iconColorClass="text-[#ff4500]"
          badgeBgClass="bg-[#ff4500]/10 text-[#ff4500]"
          variant="partner"
        />

        {/* 4. شريط المساهمين (دوائر) + أصبح مساهم */}
        <CircleCreditsStrip
          title="المساهمون"
          subtitle="القنوات والمبادرات والأفراد المساهمون في نشر ودعم هذا البرنامج"
          items={contributors}
          Icon={UserCheck}
          accentRingClass="group-hover:ring-[#ff4500]"
          iconColorClass="text-[#1a3a6e] dark:text-[#ff4500]"
          badgeBgClass="bg-[#1a3a6e]/10 text-[#1a3a6e] dark:bg-[#ff4500]/15 dark:text-[#ff4500]"
          variant="person"
          alwaysShow={true}
          emptyText="كن أول مساهم في نشر هذا البرنامج التدريبي لتظهر صورتك أو شعار قناتك هنا!"
        >
          <BecomeContributorBox programId={program?.id} programTitle={program.title} />
        </CircleCreditsStrip>
      </div>
      {showRegisterModal && (
        <TrainingRegisterModal
          program={program}
          onClose={() => setShowRegisterModal(false)}
        />
      )}

      {attendanceEpisode && (
        <AttendanceCheckInModal
          program={program}
          episode={attendanceEpisode}
          nowMs={nowMs}
          onClose={() => setAttendanceEpisode(null)}
          onOpenRegister={() => setShowRegisterModal(true)}
        />
      )}
    </main>
  );
}
