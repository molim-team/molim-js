'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Button from '../../components/ui/Button';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Compass,
  FileCheck2,
  HelpCircle,
  LayoutGrid,
  Link2,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  FAQ_POPULAR_TAGS,
  FAQ_STATS,
} from './faqData';

const ICONS = {
  LayoutGrid,
  Compass,
  FileCheck2,
  Award,
  Sparkles,
};

const getIcon = (name) => ICONS[name] || HelpCircle;

// تطبيع عربي لتجاوز التشكيل والهمزات والتاء المربوطة والياء أثناء البحث
const normalizeArabic = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const CATEGORY_MAP = Object.fromEntries(
  FAQ_CATEGORIES.map((category) => [category.id, category])
);

const matchesQuery = (item, query) => {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;

  const category = CATEGORY_MAP[item.category];
  const haystack = normalizeArabic(
    [item.q, item.a, category?.label].filter(Boolean).join(' ')
  );

  return words.every((word) => haystack.includes(word));
};

export default function FaqClient() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState(() => new Set());
  const [copiedId, setCopiedId] = useState(null);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    const rawHash = window.location.hash ? window.location.hash.slice(1) : '';
    if (!rawHash) return undefined;

    let decodedId = rawHash;
    try {
      decodedId = decodeURIComponent(rawHash);
    } catch {
      // ignore malformed URI sequence
    }

    const targetItem = FAQ_ITEMS.find((item) => item.id === decodedId);
    if (!targetItem) return undefined;

    const frameId = requestAnimationFrame(() => {
      setOpenIds((prev) => {
        const next = new Set(prev);
        next.add(targetItem.id);
        return next;
      });
      document.getElementById(targetItem.id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { all: FAQ_ITEMS.length };
    FAQ_ITEMS.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredItems = useMemo(
    () =>
      FAQ_ITEMS.filter(
        (item) =>
          (activeCategory === 'all' || item.category === activeCategory) &&
          matchesQuery(item, query)
      ),
    [activeCategory, query]
  );

  const allFilteredOpen =
    filteredItems.length > 0 &&
    filteredItems.every((item) => openIds.has(item.id));

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAllFiltered = () => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (allFilteredOpen) {
        filteredItems.forEach((item) => next.delete(item.id));
      } else {
        filteredItems.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  const handleTagClick = (tag) => {
    setQuery((prev) => (prev.trim() === tag ? '' : tag));
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setQuery('');
  };

  const handleCopyLink = async (id) => {
    const url = `${window.location.origin}/faq#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const scrollToExplorer = () => {
    document.getElementById('faq-explorer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const activeCategoryLabel =
    CATEGORY_MAP[activeCategory]?.label || 'الكل';

  return (
    <div className="min-h-screen pb-16">
      {/* ===== Hero ===== */}
      <section className="page-hero px-6 pt-14 pb-20 md:pt-20 md:pb-24 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <HelpCircle size={15} />
            <span>{FAQ_STATS.totalCount} سؤالاً وإجابة شاملة</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            الأسئلة الشائعة
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            كل ما تحتاج معرفته عن المنح الدراسية، خطوات التقديم، المستندات
            المطلوبة، ومنصة مُلم في مكان واحد.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              onClick={scrollToExplorer}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto justify-center"
            >
              <Search size={18} />
              <span>تصفح الأسئلة</span>
            </Button>
            <Button
              href="/first-steps"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto justify-center !text-white !border-white/40 hover:!bg-white/10"
            >
              <Compass size={18} />
              <span>ابدأ خطوتك الأولى</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 space-y-8">
        {/* ===== بطاقة البحث والوسوم السريعة ===== */}
        <section
          id="faq-explorer"
          aria-label="البحث في الأسئلة الشائعة"
          className="scroll-mt-24 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن سؤال... مثل: خطاب النية، شهادة اللغة، المعدل"
              aria-label="ابحث في الأسئلة الشائعة"
              className="w-full pr-11 pl-11 py-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-sm md:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 focus:bg-white dark:focus:bg-[#0f172a] focus:border-[#ff4500] focus:ring-4 focus:ring-[#ff4500]/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 pl-1">
              موضوعات شائعة:
            </span>
            {FAQ_POPULAR_TAGS.map((tag) => {
              const isSelected = query.trim() === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleTagClick(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#ff4500] text-white border-[#ff4500] shadow-sm'
                      : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/40 hover:text-[#ff4500]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>

        {/* ===== تصنيفات الأسئلة ===== */}
        <div
          aria-label="تصنيفات الأسئلة الشائعة"
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
        >
          {FAQ_CATEGORIES.map((category) => {
            const Icon = getIcon(category.iconName);
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 rounded-xl text-[13px] sm:text-sm font-bold border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#1a3a6e] text-white border-[#1a3a6e] shadow-md'
                    : 'bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/40 hover:text-[#ff4500]'
                }`}
              >
                <Icon size={16} />
                <span>{category.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {categoryCounts[category.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* ===== شريط النتائج وقائمة الأسئلة ===== */}
        <section aria-label="قائمة الأسئلة الشائعة" className="space-y-4">
          <div
            className="flex flex-wrap items-center justify-between gap-3 text-sm px-1"
            aria-live="polite"
          >
            <p className="text-slate-600 dark:text-slate-300 m-0">
              <span className="font-bold text-slate-900 dark:text-white">
                {filteredItems.length}
              </span>{' '}
              سؤال في «{query ? 'نتائج البحث' : activeCategoryLabel}»
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {(query || activeCategory !== 'all') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors cursor-pointer bg-transparent border-0"
                >
                  <X size={14} />
                  <span>إلغاء التصفية</span>
                </button>
              )}

              {filteredItems.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllFiltered}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#ff4500]/40 hover:text-[#ff4500] transition-colors cursor-pointer"
                >
                  {allFilteredOpen ? (
                    <>
                      <ChevronsDownUp size={14} />
                      <span>إغلاق الكل</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown size={14} />
                      <span>فتح الكل</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {filteredItems.length > 0 ? (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const isOpen = openIds.has(item.id);
                const category = CATEGORY_MAP[item.category];
                const CategoryIcon = getIcon(category?.iconName);
                const isCopied = copiedId === item.id;

                return (
                  <article
                    key={item.id}
                    id={item.id}
                    className={`scroll-mt-24 rounded-2xl bg-white dark:bg-[#0f172a] border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? 'border-[#ff4500]/40 shadow-md'
                        : 'border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500]/30'
                    }`}
                  >
                    <h3 className="m-0">
                      <button
                        type="button"
                        id={`faq-btn-${item.id}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        onClick={() => toggleItem(item.id)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-start bg-transparent border-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-colors duration-200 ${
                              isOpen
                                ? 'bg-[#ff4500] text-white'
                                : `${category?.bg || 'bg-[#ff4500]/10'} ${
                                    category?.accent || 'text-[#ff4500]'
                                  }`
                            }`}
                          >
                            <CategoryIcon size={18} />
                          </span>

                          <div className="min-w-0 space-y-1">
                            <span
                              className={`block text-sm sm:text-base md:text-[17px] font-bold leading-snug transition-colors ${
                                isOpen
                                  ? 'text-[#ff4500]'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {item.q}
                            </span>
                            {activeCategory === 'all' && category && (
                              <span className="inline-block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                {category.label}
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-xl shrink-0 transition-all duration-200 ${
                            isOpen
                              ? 'rotate-180 bg-[#ff4500]/10 text-[#ff4500]'
                              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <ChevronDown size={18} />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-btn-${item.id}`}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden min-h-0">
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 dark:border-white/10 space-y-4">
                          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed m-0">
                            {item.a}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            {item.link ? (
                              <Link
                                href={item.link.href}
                                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#ff4500] hover:underline no-underline"
                              >
                                <span>{item.link.label}</span>
                                <ArrowLeft size={15} />
                              </Link>
                            ) : (
                              <span />
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopyLink(item.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                isCopied
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                  : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/40 hover:text-[#ff4500]'
                              }`}
                            >
                              {isCopied ? (
                                <>
                                  <Check size={14} />
                                  <span>تم نسخ الرابط</span>
                                </>
                              ) : (
                                <>
                                  <Link2 size={14} />
                                  <span>نسخ رابط السؤال</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="p-10 md:p-14 rounded-2xl bg-white dark:bg-[#0f172a] border border-dashed border-slate-300 dark:border-white/15 text-center">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-400 dark:text-slate-500 mb-4">
                <Search size={26} />
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                ما وجدنا سؤالاً مطابقاً لبحثك
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                جرّب كلمة أقصر أو مختلفة، أو اعرض جميع الأسئلة الشائعة.
              </p>
              <Button onClick={resetFilters} variant="primary" size="md">
                <LayoutGrid size={16} />
                <span>عرض كل الأسئلة</span>
              </Button>
            </div>
          )}
        </section>

        {/* ===== دعوة للتواصل والدعم ===== */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <MessageCircle size={15} />
              <span>فريق مُلم جاهز لمساعدتك</span>
            </span>
            <h2 className="text-2xl font-black">ما لقيت إجابة لسؤالك؟</h2>
            <p className="text-sm md:text-base text-slate-200 max-w-xl">
              تواصل مع فريق الدعم المباشر أو اطرح سؤالك في قروب مُلم للمنح
              الدراسية على تليجرام — الخدمة مجانية بالكامل.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button href="/contact" variant="primary" size="md">
              <span>تواصل مع فريق الدعم</span>
              <ArrowLeft size={16} />
            </Button>
            <Button
              href="https://t.me/Molim_Scholarships"
              external
              variant="outline"
              size="md"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <span>اسأل في قروب المنح</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
