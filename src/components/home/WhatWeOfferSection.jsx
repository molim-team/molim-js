"use client";

import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Compass,
  Globe,
  Bell,
  Bot,
  Headset,
  LayoutGrid,
  Video,
} from 'lucide-react';

export default function WhatWeOfferSection({ openCount, totalCount, countriesCount }) {
  const features = [
    {
      id: 'scholarships-open',
      title: 'أحدث المنح المفتوحة',
      description: `تفاصيل لأكثر من ${openCount || 50} منحة متاحة للتقديم حالياً`,
      icon: GraduationCap,
      href: '/scholarships?status=open',
    },
    {
      id: 'scholarships-all',
      title: 'جميع المنح',
      description: `تصفح ${totalCount || 100} منحة دراسية في ${countriesCount || 30} دولة على منصتنا`,
      icon: LayoutGrid,
      href: '/scholarships',
    },
    {
      id: 'youtube',
      title: 'مقاطع شروحات في اليوتيوب',
      description: 'شرح تفصيلي لطرق التقديم على المنح الدراسية عبر اليوتيوب',
      icon: Video,
      href: 'https://youtube.com/@molim_team?si=23FNgC84iLpRGgEt',
      target: '_blank',
    },
    {
      id: 'library',
      title: 'مكتبة مُلم',
      description: 'دلائل أهم الملفات المطلوبة للتقديم على المنح',
      icon: BookOpen,
      href: '/library',
    },
    {
      id: 'test',
      title: 'اختبار تحديد التخصص',
      description: 'اكتشف التخصص المناسب لك خلال دقائق',
      icon: Compass,
      href: '/quiz',
    },
    {
      id: 'majors',
      title: 'التخصصات العالمية',
      description: 'معلومات شاملة عن أهم التخصصات الجامعية حول العالم',
      icon: Globe,
      href: '/majors',
    },
    {
      id: 'notifications',
      title: 'تنبيهات المنح الجديدة',
      description: 'إشعارات عبر الإيميل فور فتح التقديم على أي منحة جديدة',
      icon: Bell,
    },
    {
      id: 'bot',
      title: 'لمام، مساعدك الذكي',
      description: 'اسأل لمام أي سؤال عن المنح واحصل على إجابة',
      icon: Bot,
      onClick: () => {
        const botBtn = document.querySelector('.llamam-button');
        if (botBtn) botBtn.click();
      },
    },
    {
      id: 'support',
      title: 'دعم فني متخصص',
      description: 'فريق دعم يرد على جميع استفساراتك بدقة ومجاناً',
      icon: Headset,
      href: 'https://t.me/molim_ContactBot',
      target: '_blank',
    },
  ];

  return (
    <section className="my-10" aria-label="ماذا نقدم">
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
          ماذا نقدم في مُلم؟
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
          منظومة أدوات متكاملة ترافقك في كل خطوة نحو القبول
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          const isInteractive = Boolean(feature.href || feature.onClick);

          const cardInner = (
            <div
              onClick={feature.onClick}
              className={`h-full flex flex-col items-center justify-center text-center p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm transition-all ${
                isInteractive
                  ? 'cursor-pointer hover:border-[#ff4500] hover:shadow-md hover:-translate-y-0.5'
                  : 'cursor-default'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center mb-3">
                <Icon size={22} />
              </div>
              <h3 className="text-sm md:text-base font-bold text-slate-900 dark:text-white mb-1.5">
                {feature.title}
              </h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {feature.description}
              </p>
            </div>
          );

          if (feature.href) {
            return (
              <Link
                key={feature.id}
                href={feature.href}
                target={feature.target || '_self'}
                rel={feature.target === '_blank' ? 'noopener noreferrer' : undefined}
                className="block h-full"
              >
                {cardInner}
              </Link>
            );
          }

          return (
            <div key={feature.id} className="h-full">
              {cardInner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
