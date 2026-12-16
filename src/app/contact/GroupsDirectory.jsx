'use client';

import { useState } from 'react';
import {
  Send,
  Globe2,
  Users,
  GraduationCap,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';

const GROUP_SECTIONS = [
  {
    id: 'general',
    title: 'المنح بشكل عام',
    icon: Send,
    accent: 'text-[#0088cc] bg-[#0088cc]/10',
    items: [
      { label: 'قناة فريق مُلم الرسمية', tag: '@Molim_Team', href: 'https://t.me/Molim_Team' },
      { label: 'قناة مُلم للمنح الدراسية', tag: 'قناة المنح', href: 'https://t.me/Molim_Grants' },
      {
        label: 'قروب مُلم للمنح الدراسية',
        tag: 'قروب نقاش',
        href: 'https://t.me/Molim_Scholarships',
      },
    ],
  },
  {
    id: 'countries',
    title: 'مجموعات المنح حسب الدولة',
    icon: Globe2,
    accent: 'text-[#ff4500] bg-[#ff4500]/10',
    items: [
      { label: '🇹🇷 قروب مُلم للمنح التركية', tag: 'منحة الحكومة التركية', href: 'https://t.me/Molim_Turkiye' },
      { label: '🇪🇺 قروب مُلم للمنح الأوروبية', tag: 'منح أوروبا', href: 'https://t.me/Molim_Europe' },
      { label: '🇷🇺 قروب المنح الروسية وأوبن دورز', tag: 'المنح الروسية', href: 'https://t.me/molim_Russia' },
      { label: '🇨🇳 قروب مُلم للمنح الصينية', tag: 'المنح الصينية', href: 'https://t.me/Molim_China' },
    ],
  },
  {
    id: 'nationalities',
    title: 'مجموعات الطلاب حسب الجنسية',
    icon: Users,
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    items: [
      { label: '🇾🇪 قروب مُلم للطلاب اليمنيين', tag: 'اليمن', href: 'https://t.me/Molim_Ye' },
      { label: '🇪🇬 قروب مُلم للطلاب المصريين', tag: 'مصر', href: 'https://t.me/Molim_Eg' },
      { label: '🇸🇾 قروب مُلم للطلاب السوريين', tag: 'سوريا', href: 'https://t.me/Molim_Sy' },
      { label: '🇮🇶 قروب مُلم للطلاب العراقيين', tag: 'العراق', href: 'https://t.me/Molim_Iq' },
    ],
  },
  {
    id: 'academy',
    title: 'الأكاديمية وقصص المقبولين والإنجليزية',
    icon: GraduationCap,
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
    items: [
      { label: 'قناة الأكاديمية', tag: 'أكاديمية مُلم', href: 'https://t.me/Molim_Academy' },
      { label: 'مناقشة الأكاديمية', tag: 'أكاديمية مُلم', href: 'https://t.me/+mQuf3YhAQEEyYzk0' },
      {
        label: 'قناة مُلم لمشاركة قصص المقبولين بالمنح حول العالم',
        tag: 'مُلم | مو مستحيلة',
        href: 'https://t.me/Molim_kg',
      },
      { label: 'قروب مُلم للغة الإنجليزية', tag: 'Molim English', href: 'https://t.me/Molim_En' },
    ],
  },
];

export default function GroupsDirectory() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-start bg-transparent border-0 cursor-pointer hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
      >
        <div>
          <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white m-0">
            دليل مجموعات وقنوات المنح الدراسية
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 m-0">
            {isOpen
              ? 'اضغط لإغلاق القائمة'
              : 'اضغط لعرض جميع قنوات ومجموعات التليجرام حسب الدولة والتخصص'}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={`inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown size={20} />
        </span>
      </button>

      {isOpen && (
        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {GROUP_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                className="rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-50/70 dark:bg-white/[0.02] border-b border-slate-100 dark:border-white/10 flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0 ${section.accent}`}
                  >
                    <Icon size={15} />
                  </span>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white m-0">
                    {section.title}
                  </h3>
                </div>

                <ul className="divide-y divide-slate-100 dark:divide-white/5 m-0 p-0 list-none">
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors no-underline group"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#0088cc] transition-colors m-0 truncate">
                            {item.label}
                          </p>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.tag}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-slate-400 group-hover:text-[#0088cc] transition-colors"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
