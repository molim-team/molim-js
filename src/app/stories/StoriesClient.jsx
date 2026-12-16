'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Globe2,
  GraduationCap,
  Quote,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import Button from '../../components/ui/Button';

const CATEGORY_FILTERS = [
  'الكل',
  'منحة دراسية ممولة بالكامل',
  'منحة جزئية',
  'قبول جامعي مباشر',
  'تبادل طلابي / زمالة',
];

function getInitials(name) {
  const clean = (name || '').trim();
  if (!clean) return 'م';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`;
  }
  return clean.slice(0, 2);
}

export default function StoriesClient({ initialStories = [] }) {
  const [stories] = useState(initialStories);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [activeStory, setActiveStory] = useState(null);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      const matchesCategory =
        selectedCategory === 'الكل' || story.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        story.name,
        story.country_year,
        story.title,
        story.major_level,
        story.category,
        story.details,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [stories, searchQuery, selectedCategory]);

  // Close modal on Escape & lock background scroll
  useEffect(() => {
    if (!activeStory) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveStory(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeStory]);

  return (
    <main className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] py-10 sm:py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Hero */}
        <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm relative overflow-hidden">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              تجارب حقيقية من مجتمع مُلِم
            </span>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#1a3a6e] dark:text-white leading-tight">
              قصص المقبولين في المنح والجامعات
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              تعرّف على تجارب طلاب قُبلوا في منح دراسية وجامعات حول العالم: الدولة،
              اسم المنحة، التخصص، والتفاصيل المهمة في رحلتهم. اضغط على أي قصة لقراءتها
              بالكامل.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button href="/contribute?type=story" variant="primary" size="md">
                <Sparkles className="w-4 h-4" />
                شارك قصتك أنت أيضاً
              </Button>
              <Link
                href="/scholarships"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xs sm:text-sm font-bold text-[#1a3a6e] dark:text-slate-200 hover:border-[#ff4500]/50 transition-colors"
              >
                تصفح المنح المفتوحة
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالدولة، اسم المنحة، التخصص، أو الاسم..."
                aria-label="ابحث في قصص المقبولين"
                className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ff4500]/30 focus:border-[#ff4500]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1a3a6e] text-white border-[#1a3a6e] dark:bg-[#ff4500] dark:border-[#ff4500]'
                        : 'bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Stories Grid */}
        {filteredStories.length === 0 ? (
          <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1a3a6e] dark:text-white">
              {stories.length === 0
                ? 'لا توجد قصص منشورة حالياً'
                : 'لا توجد نتائج مطابقة لبحثك'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {stories.length === 0
                ? 'تم قبولك في منحة أو جامعة؟ كن من أوائل الملهمين وشارك قصتك عبر صفحة شارك قصتك ليتم اعتمادها ونشرها هنا.'
                : 'جرّب تغيير كلمات البحث أو إزالة الفلتر لعرض جميع القصص.'}
            </p>
            <div className="pt-2">
              {stories.length === 0 ? (
                <Button href="/contribute?type=story" variant="primary" size="md">
                  شارك قصتك الآن
                </Button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('الكل');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  عرض كل القصص
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((story) => (
              <article
                key={story.id}
                onClick={() => setActiveStory(story)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveStory(story);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`اقرأ قصة ${story.name || 'طالب مقبول'} - ${story.title}`}
                className="group rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-5 shadow-sm hover:shadow-md hover:border-[#ff4500]/60 transition-all cursor-pointer flex flex-col justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-[#ff4500]/40"
              >
                <div className="space-y-4">
                  {/* Account-style Header (Name / Nickname only) */}
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1a3a6e] to-[#ff4500] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {getInitials(story.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#1a3a6e] dark:text-white truncate">
                          {story.name || 'طالب مقبول'}
                        </p>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <UserCheck className="w-3 h-3" />
                          قصة قبول معتمدة
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 1. Country & Year (First thing shown) */}
                  {story.country_year && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ff4500]/10 text-[#ff4500] text-xs font-extrabold">
                      <Globe2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{story.country_year}</span>
                    </div>
                  )}

                  {/* 2. Scholarship / University Name */}
                  <h2 className="text-base sm:text-lg font-extrabold text-[#1a3a6e] dark:text-white leading-snug group-hover:text-[#ff4500] transition-colors">
                    {story.title}
                  </h2>

                  {/* 3. Important Details */}
                  <div className="flex flex-wrap gap-1.5">
                    {story.category && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-[11px] font-bold">
                        <Award className="w-3 h-3 text-[#ff4500]" />
                        {story.category}
                      </span>
                    )}
                    {story.major_level && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-800 dark:text-blue-300 text-[11px] font-bold">
                        <GraduationCap className="w-3 h-3" />
                        {story.major_level}
                      </span>
                    )}
                  </div>

                  {/* Short Preview */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {story.details}
                  </p>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-extrabold text-[#ff4500]">
                  <span>اقرأ القصة بالكامل</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </article>
            ))}
          </section>
        )}
      </div>

      {/* Full Story Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          onClick={() => setActiveStory(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-2xl p-6 sm:p-8 space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1a3a6e] to-[#ff4500] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                  {getInitials(activeStory.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#1a3a6e] dark:text-white truncate">
                    {activeStory.name || 'طالب مقبول'}
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    قصة قبول معتمدة في مُلِم
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="إغلاق النافذة"
                className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Highlighted Metadata */}
            <div className="space-y-3">
              {activeStory.country_year && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ff4500]/10 text-[#ff4500] text-xs sm:text-sm font-extrabold">
                  <Globe2 className="w-4 h-4" />
                  <span>{activeStory.country_year}</span>
                </div>
              )}

              <h2
                id="story-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-[#1a3a6e] dark:text-white leading-snug"
              >
                {activeStory.title}
              </h2>

              <div className="flex flex-wrap gap-2">
                {activeStory.category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold">
                    <Award className="w-3.5 h-3.5 text-[#ff4500]" />
                    {activeStory.category}
                  </span>
                )}
                {activeStory.major_level && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-800 dark:text-blue-300 text-xs font-bold">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {activeStory.major_level}
                  </span>
                )}
              </div>
            </div>

            {/* Full Story */}
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#1a3a6e] dark:text-white">
                القصة والتجربة بالكامل
              </h3>
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {activeStory.details}
              </div>
            </div>

            {/* Advice */}
            {activeStory.advice && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <Quote className="w-4 h-4" />
                  نصيحة للمتقدمين
                </h3>
                <p className="text-xs sm:text-sm text-amber-950/90 dark:text-amber-100 leading-relaxed whitespace-pre-line">
                  {activeStory.advice}
                </p>
              </div>
            )}

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/contribute?type=story"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#ff4500] hover:underline"
              >
                <Sparkles className="w-4 h-4" />
                عندك قصة قبول؟ شاركها مع الطلاب
              </Link>

              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
