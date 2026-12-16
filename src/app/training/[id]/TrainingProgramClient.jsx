'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Film,
  HelpCircle,
  Layers,
  Link2,
  ListVideo,
  Play,
  Radio,
  RotateCcw,
} from 'lucide-react';
import { getYouTubeThumbnail } from '@/lib/youtube';

function YouTubeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

const ITEM_TYPE_META = {
  video: { label: 'فيديو يوتيوب', badgeClass: 'bg-[#ff4500] text-white', Icon: Film },
  livestream: { label: 'بث مباشر / مسجّل', badgeClass: 'bg-rose-600 text-white', Icon: Radio },
  link: { label: 'رابط خارجي', badgeClass: 'bg-[#1a3a6e] text-white', Icon: Link2 },
};

export default function TrainingProgramClient({ program }) {
  const items = useMemo(
    () =>
      (program?.items || []).map((item) => ({
        ...item,
        type: item.type || 'video',
        thumbnail: item.thumbnail || getYouTubeThumbnail(item.url) || '',
      })),
    [program]
  );

  const modules = program?.modules || [];
  const questions = program?.questions || [];
  const hasItems = items.length > 0;
  const hasModules = modules.length > 0;
  const hasQuiz = questions.length > 0;

  const initialTab = hasItems
    ? '__playlist__'
    : modules[0]?.id || (hasQuiz ? '__quiz__' : '__playlist__');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [itemFilter, setItemFilter] = useState('all');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const activeModule = modules.find((m) => m.id === activeTab);

  const itemTypeCounts = useMemo(() => {
    const counts = { video: 0, livestream: 0, link: 0 };
    items.forEach((it) => {
      const key = counts[it.type] !== undefined ? it.type : 'video';
      counts[key] += 1;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (itemFilter === 'all') return items;
    return items.filter((it) => it.type === itemFilter);
  }, [items, itemFilter]);

  const score = hasQuiz
    ? Math.round(
        (questions.filter((q) => answers[q.id] === q.correctIndex).length / questions.length) * 100
      )
    : 0;
  const passScore = program?.passScore ?? 80;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#070b14] py-10 sm:py-12 px-4 sm:px-6" dir="rtl">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/training"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#ff4500] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى البرامج التدريبية
          </Link>

          {program?.playlistUrl && (
            <a
              href={program.playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition shadow-sm"
            >
              <YouTubeIcon className="w-4 h-4" />
              <span>فتح قائمة التشغيل في يوتيوب</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
          <header className="p-6 sm:p-8 bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] text-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium">
                <Layers className="w-3.5 h-3.5" />
                {program.category || 'برنامج تدريبي — منصة مُلم'}
              </span>
              {hasItems && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/90 text-xs font-bold">
                  <ListVideo className="w-3.5 h-3.5" />
                  {items.length} فيديو وبث
                </span>
              )}
              {hasModules && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  {modules.length} وحدات
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold">{program.title}</h1>
            {program.subtitle && (
              <p className="text-sky-100 mt-2 text-sm sm:text-base">{program.subtitle}</p>
            )}
            {program.description && (
              <p className="text-white/80 mt-2 text-sm leading-relaxed">{program.description}</p>
            )}
          </header>

          {/* Tabs */}
          {(hasItems || hasModules || hasQuiz) && (
            <div className="flex flex-wrap gap-2 p-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-white/5">
              {hasItems && (
                <button
                  type="button"
                  onClick={() => setActiveTab('__playlist__')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === '__playlist__'
                      ? 'bg-[#ff4500] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                  }`}
                >
                  <ListVideo className="w-4 h-4" />
                  <span>قائمة الفيديوهات والبثوث ({items.length})</span>
                </button>
              )}

              {modules.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === mod.id
                      ? 'bg-[#ff4500] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                  }`}
                >
                  <span>{mod.icon || '📘'}</span>
                  <span>{mod.title}</span>
                </button>
              ))}

              {hasQuiz && (
                <button
                  type="button"
                  onClick={() => setActiveTab('__quiz__')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === '__quiz__'
                      ? 'bg-[#1a3a6e] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1e293b] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#1a3a6e]/50'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>الاختبار التقييمي ({questions.length})</span>
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Playlist items view */}
            {activeTab === '__playlist__' && (
              <div className="space-y-6">
                {hasItems ? (
                  <>
                    {/* فلترة حسب النوع إذا كان هناك أكثر من نوع */}
                    {Object.values(itemTypeCounts).filter((c) => c > 0).length > 1 && (
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'all', label: `الكل (${items.length})` },
                          itemTypeCounts.video > 0 && {
                            id: 'video',
                            label: `فيديوهات (${itemTypeCounts.video})`,
                          },
                          itemTypeCounts.livestream > 0 && {
                            id: 'livestream',
                            label: `بثوث (${itemTypeCounts.livestream})`,
                          },
                          itemTypeCounts.link > 0 && {
                            id: 'link',
                            label: `روابط (${itemTypeCounts.link})`,
                          },
                        ]
                          .filter(Boolean)
                          .map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setItemFilter(f.id)}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                itemFilter === f.id
                                  ? 'bg-[#1a3a6e] text-white'
                                  : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {filteredItems.map((item, idx) => {
                        const meta = ITEM_TYPE_META[item.type] || ITEM_TYPE_META.video;
                        const TypeIcon = meta.Icon;
                        return (
                          <a
                            key={item.id || `${item.url}-${idx}`}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group rounded-2xl overflow-hidden bg-slate-50 dark:bg-[#162033] border border-slate-200/80 dark:border-white/10 hover:border-[#ff4500] hover:shadow-md transition-all flex flex-col"
                          >
                            <div className="relative aspect-video bg-slate-900 overflow-hidden">
                              {item.thumbnail ? (
                                <img
                                  src={item.thumbnail}
                                  alt={item.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-bl from-[#1a3a6e] to-[#0f2447] flex items-center justify-center text-white/75">
                                  <TypeIcon className="w-9 h-9" />
                                </div>
                              )}

                              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-bold">
                                #{String(idx + 1).padStart(2, '0')}
                              </span>

                              <span
                                className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${meta.badgeClass}`}
                              >
                                <TypeIcon className="w-3 h-3" />
                                {meta.label}
                              </span>

                              {item.duration && (
                                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-bold">
                                  {item.duration}
                                </span>
                              )}

                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                <span className="w-11 h-11 rounded-full bg-[#ff4500]/95 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                                  <Play className="w-5 h-5" fill="currentColor" />
                                </span>
                              </div>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <h3 className="font-bold text-sm sm:text-base text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-2">
                                  {item.title}
                                </h3>
                                {item.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                    {item.description}
                                  </p>
                                )}
                              </div>

                              <div className="pt-2 flex items-center justify-end text-xs font-bold text-[#ff4500] gap-1">
                                <span>مشاهدة على يوتيوب</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    لا توجد فيديوهات أو بثوث مضافة داخل هذا البرنامج بعد.
                  </div>
                )}
              </div>
            )}

            {/* Text Modules view */}
            {activeTab !== '__playlist__' && activeTab !== '__quiz__' && activeModule && (
              <div className="space-y-6">
                {(activeModule.sections || []).map((sec, idx) => (
                  <section
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3"
                  >
                    {sec.heading && (
                      <h2 className="text-lg font-bold text-[#1a3a6e] dark:text-sky-300">
                        {sec.heading}
                      </h2>
                    )}
                    {sec.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {sec.description}
                      </p>
                    )}
                    {Array.isArray(sec.items) && sec.items.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {sec.items.map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#ff4500] shrink-0 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                {(activeModule.sections || []).length === 0 && (
                  <p className="text-sm text-slate-500">لا توجد أقسام مضافة داخل هذه الوحدة بعد.</p>
                )}
              </div>
            )}

            {/* Quiz view */}
            {activeTab === '__quiz__' && hasQuiz && (
              <div className="space-y-6">
                {submitted && (
                  <div
                    className={`p-5 rounded-2xl border ${
                      score >= passScore
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-lg">
                          نتيجتك: {score}% {score >= passScore ? '🎉 اجتزت بنجاح' : '⚠️ لم تصل لدرجة النجاح'}
                        </p>
                        <p className="text-xs opacity-80 mt-1">درجة النجاح المطلوبة: {passScore}%</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAnswers({});
                          setSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 dark:bg-black/30 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        إعادة المحاولة
                      </button>
                    </div>
                  </div>
                )}

                {questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3"
                  >
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid gap-2">
                      {(q.options || []).map((opt, oIdx) => {
                        const isSelected = answers[q.id] === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let style =
                          'border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:border-[#ff4500]/50';
                        if (submitted) {
                          if (isCorrect) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30';
                          else if (isSelected) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/30';
                        } else if (isSelected) {
                          style = 'border-[#ff4500] bg-[#ff4500]/10';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                            className={`text-right px-4 py-3 rounded-xl border text-sm transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {!submitted && (
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < questions.length}
                    onClick={() => setSubmitted(true)}
                    className="w-full py-3.5 rounded-xl bg-[#ff4500] text-white font-bold disabled:opacity-50"
                  >
                    عرض النتيجة
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
