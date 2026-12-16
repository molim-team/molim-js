import React from 'react';
import {
  LockKeyhole,
  Compass,
  Coffee,
  Home,
  GraduationCap,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import Button from './Button';

const PAGE_DETAILS = {
  services: {
    tag: 'خدمات مُلِم — تم إلغاء الصفحة',
    note: 'قسم خدمات مُلِم تم إلغاؤه من المنصة بشكل نهائي.',
  },
  'support-apply': {
    tag: 'التقديم لفريق الدعم — تم إلغاء الصفحة',
    note: 'صفحة التقديم لفريق الدعم تم إلغاؤها من المنصة بشكل نهائي.',
  },
  'support-feedback': {
    tag: 'تقييم فريق الدعم — تم إلغاء الصفحة',
    note: 'صفحة تقييم فريق الدعم تم إلغاؤها من المنصة بشكل نهائي.',
  },
  'support-training': {
    tag: 'تدريب فريق الدعم — تم إلغاء الصفحة',
    note: 'صفحة تدريب فريق الدعم تم إلغاؤها من المنصة بشكل نهائي.',
  },
  'not-found': {
    isNotFound: true,
    tag: '404 — الصفحة غير موجودة',
    title: 'شكلك ضيّعت اللفة يا بطل! الصفحة هذي مو موجودة',
    description:
      'الرابط اللي كتبته يا إنه غلط، يا إن الصفحة تم إلغاؤها وما عاد لها وجود. لا تشيل هم، ارجع للرئيسية أو استكشف المنح والفرص المتاحة الحين!',
    note: 'تأكد من كتابة الرابط صح، أو استخدم الأزرار تحت عشان ترجع للمسار الصحيح.',
  },
};

export default function LockedPage({ pageKey = 'services' }) {
  const details = PAGE_DETAILS[pageKey] || {
    tag: 'تم إلغاء الصفحة',
    note: 'هذي الصفحة تم إلغاؤها ومقفولة عن الجميع.',
  };

  const isNotFound = Boolean(details.isNotFound);
  const title =
    details.title || 'هدّي اللعب يا بطل! الصفحة هذي تم إلغاؤها خلاص';
  const description =
    details.description ||
    'لا تتعب نفسك وتدق الباب، الصفحة هذي تم إلغاؤها ومقفولة بشكل نهائي. بس لا تشيل هم، باقي المنصة والمنح والفرص الثانية كلها مفتوحة وتنتظرك!';

  return (
    <section
      dir="rtl"
      className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-14 md:py-20 overflow-hidden"
    >
      {/* خلفية خفيفة متناسقة مع هوية مُلم */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#ff4500]/10 blur-3xl dark:bg-[#ff4500]/15" />
        <div className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-[#1a3a6e]/10 blur-3xl dark:bg-[#1a3a6e]/25" />
      </div>

      <div className="w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white/95 p-7 sm:p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-white/10 dark:bg-[#0f172a]/95 dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        {/* أيقونة الحالة */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff4500]/15 via-[#ff4500]/5 to-[#1a3a6e]/10 border border-[#ff4500]/20 text-[#ff4500] shadow-inner dark:from-[#ff4500]/20 dark:to-[#1a3a6e]/20">
          {isNotFound ? (
            <Compass className="h-9 w-9" strokeWidth={2.2} />
          ) : (
            <LockKeyhole className="h-9 w-9" strokeWidth={2.2} />
          )}
        </div>

        {/* شارة الحالة */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ff4500]/25 bg-[#ff4500]/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-[#ff4500]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{details.tag}</span>
        </div>

        {/* العنوان الرئيسي */}
        <h1 className="mb-4 text-2xl sm:text-3xl font-black leading-snug text-[#1a3a6e] dark:text-white">
          {title}
        </h1>

        {/* النص الشبابي الضحوك */}
        <p className="mx-auto mb-6 max-w-md text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {description}
        </p>

        {/* بطاقة الملاحظة */}
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-right text-xs sm:text-sm text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          <Coffee className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4500]" />
          <p className="leading-relaxed">{details.note}</p>
        </div>

        {/* أزرار التنقل */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button href="/" variant="primary" size="md" className="w-full sm:w-auto">
            <Home className="h-4 w-4" />
            <span>رجّعني للرئيسية</span>
          </Button>
          <Button
            href="/scholarships"
            variant="secondary"
            size="md"
            className="w-full sm:w-auto"
          >
            <GraduationCap className="h-4 w-4" />
            <span>استكشف المنح المتاحة</span>
          </Button>
        </div>

        <div className="mt-5">
          <Button href="/contact" variant="ghost" size="sm">
            <MessageCircle className="h-4 w-4" />
            <span>تبي تتواصل مع الشباب؟ من هنا</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
