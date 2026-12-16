'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Film,
  Layers,
  ListVideo,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react';

function YouTubeIcon({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function formatArabicDate(iso = '') {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatViews(count = 0) {
  const n = Number(count) || 0;
  if (n <= 0) return '';
  try {
    return `${new Intl.NumberFormat('ar-SA', { notation: 'compact', maximumFractionDigits: 1 }).format(n)} مشاهدة`;
  } catch {
    return `${n.toLocaleString('ar-SA')} مشاهدة`;
  }
}

const INITIAL_VISIBLE_COUNT = 3;

export default function TrainingClient({
  programs = [],
  livestreams = [],
  videos = [],
  channelUrl = 'https://youtube.com/@molim_team',
}) {
  const [liveFilter, setLiveFilter] = useState('all');
  const [showAllLivestreams, setShowAllLivestreams] = useState(false);
  const [showAllVideos, setShowAllVideos] = useState(false);

  const liveCategories = useMemo(() => {
    const customCats = Array.from(
      new Set(livestreams.map((item) => item.category).filter(Boolean))
    );
    return customCats;
  }, [livestreams]);

  const filteredLivestreams = useMemo(() => {
    const list =
      liveFilter === 'all'
        ? livestreams
        : liveFilter === 'live'
          ? livestreams.filter((s) => s.liveStatus === 'live')
          : liveFilter === 'recorded'
            ? livestreams.filter((s) => s.liveStatus !== 'live')
            : livestreams.filter((s) => s.category === liveFilter);

    return [...list].sort((a, b) => {
      const liveRankA = a.liveStatus === 'live' ? 1 : 0;
      const liveRankB = b.liveStatus === 'live' ? 1 : 0;
      if (liveRankB !== liveRankA) return liveRankB - liveRankA;
      return (Number(b.viewCount) || 0) - (Number(a.viewCount) || 0);
    });
  }, [livestreams, liveFilter]);

  const visibleLivestreams = showAllLivestreams
    ? filteredLivestreams
    : filteredLivestreams.slice(0, INITIAL_VISIBLE_COUNT);

  const sortedVideos = useMemo(() => {
    return [...videos].sort(
      (a, b) => (Number(b.viewCount) || 0) - (Number(a.viewCount) || 0)
    );
  }, [videos]);

  const visibleVideos = showAllVideos
    ? sortedVideos
    : sortedVideos.slice(0, INITIAL_VISIBLE_COUNT);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b14] pb-20" dir="rtl">
      {/* ===== Hero ===== */}
      <section className="page-hero px-6 pt-14 pb-16 md:pt-20 md:pb-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <YouTubeIcon size={16} />
            <span>البرامج التدريبية والبثوث المباشرة — منصة مُلم</span>
          </span>

          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            البرامج التدريبية وقوائم التشغيل
          </h1>

          <p className="text-white/85 text-sm md:text-lg max-w-2xl leading-relaxed">
            مسارات تدريبية منظّمة كقوائم تشغيل، بثوث مباشرة ومسجّلة، وشروحات يوتيوب طويلة تساعدك في رحلتك نحو المنح الدراسية.
          </p>

          {/* أزرار تنقل سريعة للأقسام الثلاثة */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => scrollToSection('programs-section')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#1a3a6e] text-xs md:text-sm font-bold shadow-sm hover:bg-slate-100 transition cursor-pointer"
            >
              <ListVideo size={16} />
              <span>البرامج التدريبية ({programs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('livestreams-section')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-white border border-white/25 text-xs md:text-sm font-bold hover:bg-white/25 transition cursor-pointer"
            >
              <Radio size={16} />
              <span>البثوث ({livestreams.length})</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('videos-section')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-white border border-white/25 text-xs md:text-sm font-bold hover:bg-white/25 transition cursor-pointer"
            >
              <Film size={16} />
              <span>فيديوهات اليوتيوب ({videos.length})</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16 -mt-6">
        {/* ===== 1. البرامج التدريبية (قوائم التشغيل) ===== */}
        <section
          id="programs-section"
          className="scroll-mt-24 rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#ff4500] mb-1">
                <ListVideo size={15} />
                <span>قوائم التشغيل التدريبية</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1a3a6e] dark:text-white">
                البرامج التدريبية
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                اختر البرنامج التدريبي لاستعراض جميع فيديوهاته وبثوثه وروابطه مرتبة بالصور.
              </p>
            </div>
          </div>

          {programs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program, idx) => {
                const countLabel =
                  program.itemsCount > 0
                    ? `${program.itemsCount} فيديو وبث`
                    : program.modulesCount > 0
                      ? `${program.modulesCount} وحدات`
                      : 'قائمة تشغيل';

                return (
                  <Link
                    key={program.id}
                    href={`/training/${program.id}`}
                    className="group rounded-2xl overflow-hidden bg-slate-50 dark:bg-[#162033] border border-slate-200/80 dark:border-white/10 hover:border-[#ff4500] hover:shadow-lg transition-all flex flex-col"
                  >
                    {/* غلاف قائمة التشغيل 16:9 */}
                    <div className="relative aspect-video bg-gradient-to-bl from-[#1a3a6e] via-[#132b54] to-[#0b1933] overflow-hidden">
                      {program.coverImage ? (
                        <img
                          src={program.coverImage}
                          alt={program.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-white/80 gap-2 p-4">
                          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                            <Layers size={24} className="text-[#ff4500]" />
                          </div>
                          <span className="text-xs font-semibold text-white/70">
                            البرنامج التدريبي #{idx + 1}
                          </span>
                        </div>
                      )}

                      {/* شريط عدّاد قائمة التشغيل مثل يوتيوب */}
                      <div className="absolute inset-y-0 left-0 w-24 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-1">
                        <ListVideo size={20} />
                        <span className="text-xs font-bold text-center px-1">{countLabel}</span>
                      </div>

                      {program.category && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-bold">
                          {program.category}
                        </span>
                      )}
                    </div>

                    {/* تفاصيل البطاقة */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-2">
                          {program.title}
                        </h3>
                        {(program.subtitle || program.description) && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                            {program.subtitle || program.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between text-xs font-bold text-[#ff4500]">
                        <span>دخول البرنامج التدريبي</span>
                        <ArrowLeft
                          size={15}
                          className="group-hover:-translate-x-1 transition-transform"
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-slate-500 dark:text-slate-400">
              لا توجد برامج تدريبية مضافة حالياً.
            </div>
          )}
        </section>

        {/* ===== 2. قسم البثوث ===== */}
        <section id="livestreams-section" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400 mb-1">
                <Radio size={15} />
                <span>مباشر ومسجّل من قناة يوتيوب</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1a3a6e] dark:text-white">
                البثوث المباشرة والمسجّلة
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                جميع أنواع البثوث واللقاءات التفاعلية تُضاف تلقائياً من قناة مُلم على يوتيوب.
              </p>
            </div>

            {livestreams.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `الكل (${livestreams.length})` },
                  { id: 'live', label: 'مباشر الآن' },
                  { id: 'recorded', label: 'بثوث مسجّلة' },
                  ...liveCategories.map((c) => ({ id: c, label: c })),
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setLiveFilter(tab.id);
                      setShowAllLivestreams(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      liveFilter === tab.id
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-rose-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredLivestreams.length > 0 ? (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleLivestreams.map((stream) => (
                  <a
                    key={stream.id || stream.url}
                    href={stream.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl overflow-hidden bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-rose-500 hover:shadow-lg transition-all flex flex-col"
                  >
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      {stream.thumbnail ? (
                        <img
                          src={stream.thumbnail}
                          alt={stream.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/60">
                          <Radio size={36} />
                        </div>
                      )}

                      <span
                        className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-white ${
                          stream.liveStatus === 'live' ? 'bg-rose-600 animate-pulse' : 'bg-black/75'
                        }`}
                      >
                        <Radio size={12} />
                        {stream.liveStatus === 'live'
                          ? 'مباشر الآن'
                          : stream.liveStatus === 'upcoming'
                            ? 'بث قادم'
                            : stream.category || 'بث مسجّل'}
                      </span>

                      {stream.duration && (
                        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-bold">
                          {stream.duration}
                        </span>
                      )}

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-rose-600/95 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                          <Play size={20} fill="currentColor" />
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-[#1a3a6e] dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors line-clamp-2">
                        {stream.title}
                      </h3>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
                        <span className="inline-flex items-center gap-2 flex-wrap">
                          {Number(stream.viewCount) > 0 && (
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                              <Eye size={12} />
                              {formatViews(stream.viewCount)}
                            </span>
                          )}
                          <span>{formatArabicDate(stream.publishedAt) || 'يوتيوب'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                          مشاهدة
                          <ExternalLink size={12} />
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {filteredLivestreams.length > INITIAL_VISIBLE_COUNT && (
                  <button
                    type="button"
                    onClick={() => setShowAllLivestreams((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
                  >
                    {showAllLivestreams ? (
                      <>
                        <span>عرض أقل</span>
                        <ChevronUp size={16} />
                      </>
                    ) : (
                      <>
                        <span>عرض المزيد ({filteredLivestreams.length - INITIAL_VISIBLE_COUNT} بث إضافي)</span>
                        <ChevronDown size={16} />
                      </>
                    )}
                  </button>
                )}

                <a
                  href={`${channelUrl}/streams`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-bold text-[#1a3a6e] dark:text-white hover:border-rose-500 transition"
                >
                  <YouTubeIcon size={15} className="text-red-600" />
                  <span>زيارة القناة على يوتيوب</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 mx-auto flex items-center justify-center">
                <Radio size={22} />
              </div>
              <p className="font-bold text-[#1a3a6e] dark:text-white">
                سيتم عرض البثوث تلقائياً فور ربط قناة اليوتيوب أو إضافة بث جديد
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                يمكنك متابعة البثوث المباشرة والمسجّلة مباشرة على قناتنا الرسمية في يوتيوب.
              </p>
              <a
                href={`${channelUrl}/streams`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition"
              >
                <YouTubeIcon size={15} />
                <span>فتح تبويب البثوث في يوتيوب</span>
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </section>

        {/* ===== 3. قسم فيديوهات اليوتيوب (الطويلة فقط) ===== */}
        <section id="videos-section" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#ff4500] mb-1">
                <Sparkles size={15} />
                <span>الفيديوهات الطويلة فقط — بدون Shorts</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1a3a6e] dark:text-white">
                فيديوهات اليوتيوب
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                أحدث الشروحات والفيديوهات الكاملة من قناة مُلم، تُحدّث تلقائياً مع كل فيديو جديد.
              </p>
            </div>

            <a
              href={`${channelUrl}/videos`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs font-bold text-[#1a3a6e] dark:text-white hover:border-[#ff4500] transition"
            >
              <YouTubeIcon size={15} className="text-red-600" />
              <span>زيارة القناة على يوتيوب</span>
              <ExternalLink size={13} />
            </a>
          </div>

          {sortedVideos.length > 0 ? (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleVideos.map((video) => (
                  <a
                    key={video.id || video.url}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl overflow-hidden bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] hover:shadow-lg transition-all flex flex-col"
                  >
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      {video.thumbnail ? (
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/60">
                          <Film size={36} />
                        </div>
                      )}

                      {video.duration && (
                        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-bold">
                          {video.duration}
                        </span>
                      )}

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#ff4500]/95 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                          <Play size={20} fill="currentColor" />
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-2">
                        {video.title}
                      </h3>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
                        <span className="inline-flex items-center gap-2 flex-wrap">
                          {Number(video.viewCount) > 0 && (
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                              <Eye size={12} />
                              {formatViews(video.viewCount)}
                            </span>
                          )}
                          <span>{formatArabicDate(video.publishedAt) || 'يوتيوب'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#ff4500] shrink-0">
                          مشاهدة
                          <ExternalLink size={12} />
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {sortedVideos.length > INITIAL_VISIBLE_COUNT && (
                  <button
                    type="button"
                    onClick={() => setShowAllVideos((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
                  >
                    {showAllVideos ? (
                      <>
                        <span>عرض أقل</span>
                        <ChevronUp size={16} />
                      </>
                    ) : (
                      <>
                        <span>عرض المزيد ({sortedVideos.length - INITIAL_VISIBLE_COUNT} فيديو إضافي)</span>
                        <ChevronDown size={16} />
                      </>
                    )}
                  </button>
                )}

                <a
                  href={`${channelUrl}/videos`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-bold text-[#1a3a6e] dark:text-white hover:border-[#ff4500] transition"
                >
                  <YouTubeIcon size={15} className="text-red-600" />
                  <span>زيارة القناة على يوتيوب</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-[#ff4500] mx-auto flex items-center justify-center">
                <Film size={22} />
              </div>
              <p className="font-bold text-[#1a3a6e] dark:text-white">
                سيتم عرض الفيديوهات الطويلة تلقائياً فور ربط مفتاح يوتيوب
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                يتم جلب الفيديوهات الطويلة تلقائياً من قناة مُلم مع استبعاد المقاطع القصيرة (Shorts).
              </p>
              <a
                href={`${channelUrl}/videos`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff4500] text-white text-xs font-bold hover:bg-[#e63e00] transition"
              >
                <YouTubeIcon size={15} />
                <span>مشاهدة الفيديوهات في يوتيوب</span>
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
