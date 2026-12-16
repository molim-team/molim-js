'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  flagUrl?: string;
  emoji?: string;
  icon?: React.ReactNode;
  keywords?: string;
}

export interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: 'sm' | 'md';
  leadingIcon?: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  ariaLabel?: string;
  align?: 'right' | 'left';
}

function normalizeArabic(val: string): string {
  return String(val || '')
    .toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '')
    .trim();
}

function OptionVisual({ option }: { option?: CustomSelectOption }) {
  if (!option) return null;
  if (option.flagUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={option.flagUrl}
        alt={option.label}
        className="w-6 h-4 object-cover rounded border border-slate-200 dark:border-white/15 shrink-0"
        loading="lazy"
      />
    );
  }
  if (option.emoji) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-4 text-sm leading-none shrink-0" aria-hidden="true">
        {option.emoji}
      </span>
    );
  }
  if (option.icon) {
    return <span className="inline-flex items-center justify-center shrink-0">{option.icon}</span>;
  }
  return null;
}

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'اختر من القائمة...',
  searchable,
  searchPlaceholder = 'ابحث في الخيارات...',
  disabled = false,
  invalid = false,
  size = 'md',
  leadingIcon,
  className = '',
  triggerClassName = '',
  menuClassName = '',
  ariaLabel,
  align = 'right',
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const isSearchable = searchable ?? options.length > 7;

  const selected = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    if (!isSearchable) return options;
    const q = normalizeArabic(query);
    if (!q) return options;
    return options.filter((opt) => {
      const hay = normalizeArabic(`${opt.label} ${opt.sublabel || ''} ${opt.keywords || ''} ${opt.value}`);
      return hay.includes(q);
    });
  }, [options, query, isSearchable]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = isSearchable
      ? window.setTimeout(() => searchRef.current?.focus(), 40)
      : undefined;

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      if (focusTimer) window.clearTimeout(focusTimer);
    };
  }, [open, isSearchable]);

  const handleSelect = (nextVal: string) => {
    onChange(nextVal);
    setOpen(false);
    setQuery('');
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs rounded-xl'
      : 'px-3.5 py-2.5 text-sm rounded-xl';

  return (
    <div className={`relative ${className}`} ref={rootRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        className={`w-full ${sizeClasses} border bg-white dark:bg-[#0f172a]/90 text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2 text-right transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          invalid
            ? 'border-rose-500 ring-2 ring-rose-500/20'
            : open
            ? 'border-[#ff4500] ring-2 ring-[#ff4500]/15'
            : 'border-slate-200 dark:border-white/15 hover:border-slate-300 dark:hover:border-white/25'
        } ${triggerClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selected ? (
            <>
              <OptionVisual option={selected} />
              {!selected.flagUrl && !selected.emoji && !selected.icon && leadingIcon ? (
                <span className="shrink-0 text-slate-400">{leadingIcon}</span>
              ) : null}
              <span className="truncate font-medium">{selected.label}</span>
            </>
          ) : (
            <>
              {leadingIcon ? <span className="shrink-0 text-slate-400">{leadingIcon}</span> : null}
              <span className="truncate text-slate-400 dark:text-slate-400">{placeholder}</span>
            </>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#ff4500]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 min-w-full w-max max-w-[min(92vw,360px)] ${
            align === 'left' ? 'left-0' : 'right-0'
          } rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden ${menuClassName}`}
        >
          {isSearchable && (
            <div className="p-2 border-b border-slate-100 dark:border-white/10">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoComplete="off"
                  className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#ff4500]"
                />
              </div>
            </div>
          )}

          <div
            className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5"
            role="listbox"
          >
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                لا توجد نتائج مطابقة
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right text-xs transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff4500]/10 font-bold text-[#ff4500]'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <OptionVisual option={opt} />
                      <span className="truncate">{opt.label}</span>
                      {opt.sublabel && (
                        <span className="text-[11px] text-slate-400 truncate" dir="ltr">
                          {opt.sublabel}
                        </span>
                      )}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#ff4500]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
