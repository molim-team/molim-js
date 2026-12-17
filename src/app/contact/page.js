import React from 'react';
import Link from 'next/link';
import { OFFICIAL_EMAILS } from '../../data/officialEmails';
import { SOCIAL_LINKS, SocialIcon } from '../../data/socialLinks';
import EmailCard from './EmailCard';
import GroupsDirectory from './GroupsDirectory';
import { Headset, ArrowUpRight, HeartHandshake, Share2 } from 'lucide-react';

export const metadata = {
  title: 'تواصل معنا | مُلم',
  description:
    'قنوات الدعم والتواصل الرسمية لفريق مُلم، قنوات مُلم الرسمية على تليجرام، وحساباتنا على منصات التواصل الاجتماعي.',
};

export default function Contact() {
  return (
    <div className="contact-page flex flex-col min-h-screen !pt-0 pb-16">
      {/* عنوان الصفحة */}
      <section className="page-hero px-6 py-12 md:py-14 text-center">
        <div className="max-w-3xl mx-auto space-y-2.5">
          <h1 className="text-3xl md:text-5xl font-black text-white">تواصل معنا</h1>
          <p className="text-sm md:text-base text-white/90">
            قنوات الدعم الرسمية، قنوات ومجتمع مُلم على تليجرام، وحساباتنا على منصات التواصل
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 mt-8 space-y-12">
        {/* 1. الدعم المباشر — قائمة مرتبة */}
        <section aria-label="قنوات الدعم المباشر" className="space-y-3">
          <div className="flex items-center gap-2.5 px-1">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Headset size={17} />
            </span>
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white m-0">
                قنوات الدعم والتواصل المباشر
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                اضغط على البوت أو الواتساب للتواصل الفوري، أو اضغط على الإيميل للنسخ بضغطة واحدة
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm divide-y divide-slate-200 dark:divide-white/10 overflow-hidden">
            {OFFICIAL_EMAILS.map((item) => (
              <EmailCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* 2. قنوات ومجتمع مُلم على تليجرام (قابل للفتح والإغلاق، ومغلق افتراضياً) */}
        <section aria-label="قنوات ومجتمع مُلم على تليجرام" className="space-y-3">
          <GroupsDirectory />

          <div className="flex justify-end px-1">
            <Link
              href="/molim-apply"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#ff4500] hover:underline no-underline"
            >
              <HeartHandshake size={15} />
              <span>التطوع مع فريق مُلم للمنح الدراسية (التسجيل مفتوح)</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* 3. حساباتنا على منصات التواصل الاجتماعي — شعار واسم بحجم واضح يملأ المساحة */}
        <section aria-label="منصات التواصل الاجتماعي" className="space-y-5">
          <div className="flex items-center gap-2.5 px-1">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Share2 size={17} />
            </span>
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white m-0">
                حساباتنا على منصات التواصل الاجتماعي
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                تابع أحدث المنح والشروحات عبر الحسابات الرسمية لفريق مُلم
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-x-4 gap-y-6 pt-2">
            {SOCIAL_LINKS.map((platform) => (
              <a
                key={platform.id}
                href={platform.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center sm:justify-start gap-2.5 text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 hover:opacity-75 transition-opacity no-underline py-1"
              >
                <span style={{ color: platform.brandColor }} className="inline-flex shrink-0">
                  <SocialIcon platform={platform.id} size={26} />
                </span>
                <span>{platform.name}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
