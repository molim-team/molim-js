'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Handshake,
  HeartHandshake,
  Mail,
  Headphones,
  Send,
  ArrowUpRight,
  MessageCircle,
} from 'lucide-react';

const ITEM_STYLES = {
  hr: {
    icon: HeartHandshake,
    accent: 'bg-[#1a3a6e]/10 text-[#1a3a6e] dark:bg-sky-500/15 dark:text-sky-300',
  },
  info: {
    icon: Headphones,
    accent: 'bg-[#0088cc]/10 text-[#0088cc] dark:bg-[#0088cc]/20 dark:text-sky-300',
  },
  partnerships: {
    icon: Handshake,
    accent: 'bg-[#ff4500]/10 text-[#ff4500]',
  },
};

/**
 * نسخ نص في المتصفح مع بديل يعمل على HTTP أو المتصفحات القديمة.
 */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // نكمل إلى البديل
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function EmailCard({ item }) {
  const style = ITEM_STYLES[item.id] || {
    icon: Mail,
    accent: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200',
  };
  const Icon = style.icon;

  const [copiedField, setCopiedField] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleCopy = async (value, field) => {
    clearTimeout(timerRef.current);
    const ok = await copyText(value);
    setCopiedField(ok ? field : 'error');
    timerRef.current = setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  return (
    <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
      {/* معلومات القسم */}
      <div className="flex items-start gap-3.5 min-w-0">
        <span
          className={`inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0 ${style.accent}`}
        >
          <Icon size={20} />
        </span>
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-black text-slate-900 dark:text-white m-0">
              {item.purpose}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
              {item.badge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0 max-w-xl">
            {item.description}
          </p>
        </div>
      </div>

      {/* أزرار التواصل والنسخ المباشر */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {item.bot && item.botHref && (
          <a
            href={item.botHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#0088cc] hover:bg-[#0077b5] transition-colors no-underline"
          >
            <Send size={14} />
            <span dir="ltr">{item.bot}</span>
            <ArrowUpRight size={13} className="opacity-80" />
          </a>
        )}

        {item.phone && (
          <a
            href={`https://wa.me/${item.phone.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`تواصل عبر واتساب ${item.phone}`}
            title="تواصل عبر واتساب"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#25D366] hover:bg-[#1ebe5d] transition-colors no-underline"
          >
            <MessageCircle size={14} className="shrink-0" />
            <span dir="ltr">{item.phone}</span>
            <ArrowUpRight size={13} className="opacity-80" />
          </a>
        )}

        <button
          type="button"
          onClick={() => handleCopy(item.email, 'email')}
          aria-label={`نسخ الإيميل ${item.email}`}
          title="اضغط لنسخ الإيميل"
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all duration-150 ${
            copiedField === 'email'
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:border-[#ff4500] hover:text-[#ff4500]'
          }`}
        >
          {copiedField === 'email' ? (
            <>
              <Check size={14} />
              <span>تم نسخ الإيميل</span>
            </>
          ) : (
            <>
              <Mail size={14} className="text-[#ff4500] shrink-0" />
              <span dir="ltr">{item.email}</span>
              <Copy size={13} className="opacity-60 shrink-0" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
