'use client';

import React, { useMemo, useState } from 'react';
import Button from '../../components/ui/Button';
import {
  ArrowLeft,
  BookMarked,
  BookOpenCheck,
  Clock,
  Download,
  FileText,
  Files,
  Globe2,
  GraduationCap,
  Languages,
  LayoutGrid,
  NotebookPen,
  PenLine,
  Search,
  ScrollText,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { LIBRARY_CATEGORIES, LIBRARY_GUIDES, LIBRARY_STATS } from './libraryData';

const ICONS = {
  LayoutGrid,
  GraduationCap,
  Languages,
  PenLine,
  Users,
  ScrollText,
  Globe2,
  FileText,
  BookOpenCheck,
  NotebookPen,
  Files,
};

const getIcon = (name) => ICONS[name] || FileText;

// تطبيع عربي بسيط: نشيل التشكيل والهمزات ونوحّد التاء المربوطة والياء
// عشان البحث يشتغل مهما كتب الزائر "إختبار" أو "اختبار".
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

const matchesQuery = (guide, query) => {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;

  const category = LIBRARY_CATEGORIES.find((item) => item.id === guide.category);
  const haystack = normalizeArabic(
    [guide.title, guide.description, guide.tag, category?.label].filter(Boolean).join(' ')
  );

  return words.every((word) => haystack.includes(word));
};

const FEATURED_GUIDES = LIBRARY_GUIDES.filter((guide) => guide.featured).sort(
  (a, b) => a.featured - b.featured
);

export default function LibraryClient() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts = { all: LIBRARY_GUIDES.length };
    LIBRARY_GUIDES.forEach((guide) => {
      counts[guide.category] = (counts[guide.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredGuides = useMemo(
    () =>
      LIBRARY_GUIDES.filter(
        (guide) =>
          (activeCategory === 'all' || guide.category === activeCategory) &&
          matchesQuery(guide, query)
      ),
    [activeCategory, query]
  );

  const scrollToExplorer = () => {
    document.getElementById('library-explorer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setQuery('');
  };

  const activeCategoryLabel =
    LIBRARY_CATEGORIES.find((category) => category.id === activeCategory)?.label || 'كل الأدلة';

  return (
    <div className="min-h-screen pb-16">
      {/* ===== Hero ===== */}
      <section className="page-hero px-6 pt-14 pb-20 md:pt-20 md:pb-24 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <BookMarked size={15} />
            <span>{LIBRARY_STATS.availableCount} دليلاً مجانياً بصيغة PDF</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            مكتبة مُلم
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            كل ما تحتاجه في مكان واحد: أدلة عملية أعدّها فريق مُلم لترافقك من أول خطوة في
            التقديم على المنح، إلى كتابة سيرتك الذاتية وخطاباتك، والاستعداد للاختبارات الدولية.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={scrollToExplorer} variant="primary" size="lg" className="w-full sm:w-auto justify-center">
              <Sparkles size={18} />
              <span>تصفح الأدلة</span>
            </Button>
            <Button
              href="/scholarships"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto justify-center !text-white !border-white/40 hover:!bg-white/10"
            >
              <GraduationCap size={18} />
              <span>تصفح المنح المفتوحة</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 space-y-14">
        {/* ===== أرقام سريعة ===== */}
        <section
          aria-label="أرقام سريعة عن المكتبة"
          className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm p-6 md:p-7 grid grid-cols-2 md:grid-cols-4 gap-5"
        >
          {[
            { value: `${LIBRARY_STATS.availableCount}`, label: 'دليل متاح للتحميل' },
            { value: `${LIBRARY_STATS.categoryCount}`, label: 'مسارات منظمة' },
            { value: '100%', label: 'مجاني بالكامل' },
            { value: 'PDF', label: 'تحميل مباشر بدون تسجيل' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl md:text-3xl font-black text-[#ff4500]">
                {stat.value}
              </div>
              <div className="text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {/* ===== مسار البداية ===== */}
        <section aria-labelledby="library-start-heading">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold mb-3">
              <Sparkles size={14} />
              <span>لو تبدأ من الصفر</span>
            </span>
            <h2
              id="library-start-heading"
              className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2"
            >
              ابدأ من هنا في ٣ خطوات
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              حمّل هذه الأدلة الثلاثة أولاً، وستكون جاهزاً لبناء ملفك والتقديم بثقة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURED_GUIDES.map((guide, index) => {
              const Icon = getIcon(guide.iconName);
              return (
                <article
                  key={guide.id}
                  className="relative p-6 md:p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#ff4500]/40 transition-all duration-200 flex flex-col gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-5 left-5 text-3xl font-black text-slate-200 dark:text-white/10"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                    <Icon size={24} />
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {guide.title}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {guide.description}
                    </p>
                  </div>
                  <a
                    href={guide.filePath}
                    download={guide.fileName}
                    className="molim-btn molim-btn-primary molim-btn-sm mt-1 w-fit"
                  >
                    <Download size={16} />
                    <span>حمّل الدليل</span>
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* ===== كل الأدلة ===== */}
        <section id="library-explorer" className="scroll-mt-24" aria-labelledby="library-explorer-heading">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-sky-300 text-xs font-bold mb-3">
              <BookOpenCheck size={14} />
              <span>المكتبة الكاملة</span>
            </span>
            <h2
              id="library-explorer-heading"
              className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2"
            >
              تصفح كل الأدلة حسب المسار
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              اختر المسار الذي يناسبك أو ابحث بكلمة مفتاحية، ثم حمّل الدليل مباشرة.
            </p>
          </div>

          {/* البحث */}
          <div className="max-w-2xl mx-auto mb-6">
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
                placeholder="ابحث عن دليل... مثل: التوفل، السيرة الذاتية، تركيا"
                aria-label="ابحث داخل مكتبة مُلم"
                className="w-full pr-11 pl-11 py-3.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm md:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-[#ff4500] focus:ring-4 focus:ring-[#ff4500]/10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* تصنيفات المسارات */}
          <div
            aria-label="تصنيفات مكتبة مُلم"
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8"
          >
            {LIBRARY_CATEGORIES.map((category) => {
              const Icon = getIcon(category.iconName);
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 rounded-xl text-[13px] sm:text-sm font-bold border transition-all duration-200 ${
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

          {/* نتيجة التصفية */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 mb-5 text-sm"
            aria-live="polite"
          >
            <p className="text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">
                {filteredGuides.length}
              </span>{' '}
              دليل في «{query ? `نتائج البحث` : activeCategoryLabel}»
            </p>
            {(query || activeCategory !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors"
              >
                <X size={14} />
                <span>إلغاء التصفية</span>
              </button>
            )}
          </div>

          {/* شبكة الأدلة */}
          {filteredGuides.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredGuides.map((guide) => {
                const Icon = getIcon(guide.iconName);
                const category = LIBRARY_CATEGORIES.find(
                  (item) => item.id === guide.category
                );
                return (
                  <article
                    key={guide.id}
                    className={`group relative flex flex-col gap-4 p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm transition-all duration-200 hover:shadow-md ${
                      guide.available
                        ? 'hover:-translate-y-1 hover:border-[#ff4500]/40'
                        : 'opacity-70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${
                          category?.bg || 'bg-[#ff4500]/10'
                        } ${category?.accent || 'text-[#ff4500]'}`}
                      >
                        <Icon size={22} />
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                        {guide.tag}
                      </span>
                    </div>

                    <div className="flex-1 space-y-2">
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {guide.title}
                      </h3>
                      <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {guide.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {category?.label}
                      </span>
                      {guide.available ? (
                        <a
                          href={guide.filePath}
                          download={guide.fileName}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff4500] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e63e00] active:scale-[0.98] transition-all duration-200"
                        >
                          <Download size={14} />
                          <span>تحميل PDF</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-400 dark:text-slate-500">
                          <Clock size={14} />
                          <span>قريباً</span>
                        </span>
                      )}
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
                ما وجدنا دليلاً مطابقاً لبحثك
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                جرّب كلمة أقصر أو مختلفة، أو تصفح كل الأدلة المتاحة.
              </p>
              <Button onClick={resetFilters} variant="primary" size="md">
                <LayoutGrid size={16} />
                <span>عرض كل الأدلة</span>
              </Button>
            </div>
          )}
        </section>

        {/* ===== دعوة للمساعدة ===== */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <BookOpenCheck size={15} />
              <span>مكتبة تنمو معك</span>
            </span>
            <h2 className="text-2xl font-black">ما لقيت الدليل اللي تحتاجه؟</h2>
            <p className="text-sm md:text-base text-slate-200 max-w-xl">
              اسأل مجتمع مُلم على تليجرام، أو اقترح علينا دليلاً جديداً ونضيفه للمكتبة.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button
              href="https://t.me/Molim_Team/4"
              external
              variant="primary"
              size="md"
            >
              <span>اسأل المجتمع</span>
              <ArrowLeft size={16} />
            </Button>
            <Button
              href="/contribute?type=guide"
              variant="outline"
              size="md"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <span>اقترح دليلاً</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
