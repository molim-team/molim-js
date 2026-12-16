"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Compass, GraduationCap, Award, BookOpenCheck, ArrowLeft, Sparkles } from 'lucide-react';

const GOALS = [
  {
    id: 'bachelor',
    label: 'أبحث عن منحة بكالوريوس',
    desc: 'منح لخريجي الثانوية العامة حول العالم',
    href: '/scholarships?degree=بكالوريوس',
    cta: 'عرض منح البكالوريوس',
    icon: GraduationCap,
  },
  {
    id: 'master',
    label: 'أبحث عن منحة ماجستير أو دكتوراه',
    desc: 'منح الدراسات العليا والبحث العلمي',
    href: '/scholarships?degree=ماجستير',
    cta: 'عرض منح الماجستير',
    icon: BookOpenCheck,
  },
  {
    id: 'full',
    label: 'أريد منحة ممولة بالكامل',
    desc: 'تغطية الرسوم الدراسية والسكن والراتب الشهري',
    href: '/scholarships?filter=full',
    cta: 'عرض المنح الممولة بالكامل',
    icon: Award,
  },
  {
    id: 'quiz',
    label: 'محتار في اختيار التخصص المناسب',
    desc: 'اختبار سريع يساعدك في تحديد مسارك الجامعي',
    href: '/quiz',
    cta: 'ابدأ اختبار التخصص الآن',
    icon: Compass,
  },
];

export default function QuickStartGuide() {
  const [selectedId, setSelectedId] = useState('bachelor');
  const activeGoal = GOALS.find((g) => g.id === selectedId) || GOALS[0];

  return (
    <section className="my-8" aria-label="أداة التوجيه السريع">
      <div className="rounded-3xl bg-gradient-to-br from-[#fff5f2] via-white to-[#f0f4ff] dark:from-[#132035] dark:via-[#0f172a] dark:to-[#0d1b2a] border border-[#ff4500]/20 dark:border-white/10 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="lg:max-w-md">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] bg-[#ff4500]/10 px-3 py-1 rounded-full mb-3">
              <Sparkles size={14} />
              <span>توجيه سريع</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
              مو عارف من وين تبدأ؟
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              اختر هدفك الحالي وسنوجّهك مباشرة إلى الفرص أو الأدوات الأنسب لمرحلتك الدراسية.
            </p>
          </div>

          <div className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
              {GOALS.map((goal) => {
                const Icon = goal.icon;
                const isSelected = goal.id === selectedId;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setSelectedId(goal.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl text-right border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff4500] text-white border-[#ff4500] shadow-md'
                        : 'bg-white dark:bg-slate-900/70 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                    }`}
                  >
                    <Icon
                      size={20}
                      className={`shrink-0 mt-0.5 ${isSelected ? 'text-white' : 'text-[#ff4500]'}`}
                    />
                    <div>
                      <div className="font-bold text-sm leading-snug">{goal.label}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {goal.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Link
                href={activeGoal.href}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0f1f3d] dark:bg-[#ff4500] hover:bg-[#1a3a6e] dark:hover:bg-[#e03d00] text-white font-bold text-sm transition-colors shadow-sm"
              >
                <span>{activeGoal.cta}</span>
                <ArrowLeft size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
