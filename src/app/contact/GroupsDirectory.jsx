'use client';

import { useState } from 'react';
import {
  Send,
  MessageCircle,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';

const OFFICIAL_TELEGRAM_CHANNELS = [
  {
    label: 'قناة مُلِم للمنح الدراسية',
    tag: '@molim_team',
    href: 'https://t.me/molim_team',
    icon: Send,
    accent: 'text-[#0088cc] bg-[#0088cc]/10',
  },
  {
    label: 'جروب مُلِم للمنح الدراسية (المناقشة والاستفسارات)',
    tag: '@molim_grants',
    href: 'https://t.me/molim_grants',
    icon: MessageCircle,
    accent: 'text-[#ff4500] bg-[#ff4500]/10',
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
            قنوات ومجتمع مُلم على تليجرام
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 m-0">
            {isOpen
              ? 'اضغط لإغلاق القائمة'
              : 'القناة الرئيسية لفريق مُلم وقناة ومجموعة المنح الدراسية والاستفسارات'}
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
        <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-slate-100 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
          {OFFICIAL_TELEGRAM_CHANNELS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-white/[0.03] hover:border-[#0088cc]/50 transition-colors no-underline group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${item.accent}`}
                  >
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#0088cc] transition-colors m-0 truncate">
                      {item.label}
                    </p>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                      {item.tag}
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-slate-400 group-hover:text-[#0088cc] transition-colors"
                />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
