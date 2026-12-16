'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  FileDown,
  FileText,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Languages,
  LayoutGrid,
  MapPin,
  PlayCircle,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { ROADMAP_TRACKS } from './roadmapData';

const ICONS = {
  Compass,
  Sparkles,
  Search,
  Languages,
  FileText,
  PlayCircle,
  Send,
  HeartHandshake,
  LayoutGrid,
  Users,
  Award,
  Globe2,
};

const STORAGE_KEY = 'molim_first_steps_progress_v1';

export default function FirstStepsClient() {
  const [activeTrackId, setActiveTrackId] = useState('student');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState({});
  const [checkedItems, setCheckedItems] = useState({});
  const [hydrated, setHydrated] = useState(false);

  const stepRefs = useRef([]);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.completedSteps) setCompletedSteps(parsed.completedSteps);
          if (parsed.checkedItems) setCheckedItems(parsed.checkedItems);
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ completedSteps, checkedItems })
      );
    } catch {
      // ignore storage errors
    }
  }, [completedSteps, checkedItems, hydrated]);

  const activeTrack = useMemo(
    () => ROADMAP_TRACKS.find((t) => t.id === activeTrackId) || ROADMAP_TRACKS[0],
    [activeTrackId]
  );

  const steps = activeTrack.steps;
  const completedCount = steps.filter((s) => completedSteps[`${activeTrack.id}:${s.id}`]).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleSelectTrack = (trackId) => {
    setActiveTrackId(trackId);
    setActiveStepIndex(0);
  };

  const scrollToStep = (index) => {
    setActiveStepIndex(index);
    const el = stepRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const toggleStepComplete = (stepId, autoAdvanceIndex = null) => {
    const key = `${activeTrack.id}:${stepId}`;
    const wasDone = Boolean(completedSteps[key]);
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !wasDone,
    }));

    if (!wasDone && autoAdvanceIndex !== null && autoAdvanceIndex < steps.length - 1) {
      setTimeout(() => {
        scrollToStep(autoAdvanceIndex + 1);
      }, 180);
    }
  };

  const toggleChecklistItem = (stepId, itemIdx) => {
    const key = `${activeTrack.id}:${stepId}:${itemIdx}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetTrackProgress = () => {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      steps.forEach((s) => {
        delete next[`${activeTrack.id}:${s.id}`];
      });
      return next;
    });
    setCheckedItems((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${activeTrack.id}:`)) delete next[k];
      });
      return next;
    });
    setActiveStepIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1524] pb-16">
      {/* ===== Hero Header ===== */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[#0f1f3d] via-[#1a3a6e] to-[#0d1b2a] text-white pt-10 pb-14 px-4 md:px-6 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#ff4500]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs md:text-sm font-semibold text-amber-200 mb-4">
            <MapPin size={15} className="text-[#ff4500]" />
            <span>خريطة الطريق التفاعلية • من طقطق للسلام عليكم</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
            خطوتك الأولى في <span className="text-[#ff4500]">مُلِم</span>
          </h1>

          <p className="text-sm md:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed mb-8">
            مسار واضح وتفاعلي يرتّب لك كل دلائل مُلم وأدواتها خطوة بخطوة — سواء كنت طالباً
            تبحث عن منحة من الصفر، أو متطوعاً تريد فهم منظومة مُلم بالكامل وكيف تبدأ معنا.
          </p>

          {/* Track Switcher */}
          <div
            role="tablist"
            aria-label="اختر المسار"
            className="inline-flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15"
          >
            {ROADMAP_TRACKS.map((track) => {
              const isSelected = track.id === activeTrackId;
              const TrackIcon = track.id === 'student' ? GraduationCap : HeartHandshake;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTrack(track.id)}
                  className={`flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl text-sm md:text-base font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#ff4500] text-white shadow-lg shadow-[#ff4500]/30'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <TrackIcon size={18} />
                  <span>{track.shortTitle}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {track.steps.length} محطات
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Main Content ===== */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-6 relative z-10">
        {/* Progress & Mini-Map Card */}
        <div className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-md p-5 md:p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#ff4500]/10 text-[#ff4500]">
                  {activeTrack.badge}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {completedCount} من {steps.length} محطات منجزة ({progressPercent}%)
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                {activeTrack.title}
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
                {activeTrack.subtitle}
              </p>
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetTrackProgress}
                className="self-start md:self-center inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#ff4500] dark:text-slate-400 transition-colors cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>إعادة ضبط التقدم</span>
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#ff4500] to-amber-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Horizontal Connected Mini-Map */}
          <div className="relative flex items-center justify-between gap-2 overflow-x-auto pb-2 pt-1">
            {steps.map((step, idx) => {
              const isDone = Boolean(completedSteps[`${activeTrack.id}:${step.id}`]);
              const isActive = idx === activeStepIndex;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    className="group flex flex-col items-center min-w-[74px] text-center cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                          : isActive
                          ? 'bg-[#ff4500] border-[#ff4500] text-white ring-4 ring-[#ff4500]/20'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 group-hover:border-[#ff4500]'
                      }`}
                    >
                      {isDone ? <Check size={16} /> : step.number}
                    </span>
                    <span
                      className={`mt-1.5 text-[11px] font-bold line-clamp-1 transition-colors ${
                        isActive
                          ? 'text-[#ff4500]'
                          : isDone
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {step.phase}
                    </span>
                  </button>

                  {idx < steps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`flex-1 h-0.5 min-w-[16px] rounded-full transition-colors ${
                        isDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* ===== Vertical Interactive Roadmap Path ===== */}
        <div className="relative">
          {steps.map((step, idx) => {
            const Icon = ICONS[step.iconName] || Compass;
            const isActive = idx === activeStepIndex;
            const isDone = Boolean(completedSteps[`${activeTrack.id}:${step.id}`]);
            const isLast = idx === steps.length - 1;

            return (
              <div
                key={step.id}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className="relative flex gap-4 md:gap-6 pb-8 last:pb-0"
              >
                {/* Vertical Path Line + Node (Right side in RTL) */}
                <div className="relative flex flex-col items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    aria-label={`المحطة ${step.number}: ${step.title}`}
                    className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all cursor-pointer ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                        : isActive
                        ? 'bg-[#ff4500] border-[#ff4500] text-white shadow-lg shadow-[#ff4500]/30 ring-4 ring-[#ff4500]/15 scale-105'
                        : 'bg-white dark:bg-[#0f172a] border-slate-300 dark:border-slate-700 text-[#1a3a6e] dark:text-slate-200 hover:border-[#ff4500]'
                    }`}
                  >
                    {isDone ? <Check size={22} /> : <Icon size={22} />}
                  </button>

                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`w-1 flex-1 mt-2 rounded-full transition-colors ${
                        isDone
                          ? 'bg-gradient-to-b from-emerald-500 to-emerald-400'
                          : isActive
                          ? 'bg-gradient-to-b from-[#ff4500] to-slate-200 dark:to-slate-700'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  )}
                </div>

                {/* Station Card */}
                <div
                  className={`flex-1 rounded-3xl border transition-all overflow-hidden ${
                    isActive
                      ? 'bg-white dark:bg-[#0f172a] border-[#ff4500]/50 shadow-lg'
                      : isDone
                      ? 'bg-white/90 dark:bg-[#0f172a]/90 border-emerald-500/30 shadow-sm'
                      : 'bg-white/80 dark:bg-[#0f172a]/70 border-slate-200 dark:border-white/10 shadow-sm hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  {/* Card Header */}
                  <button
                    type="button"
                    onClick={() => setActiveStepIndex(isActive ? -1 : idx)}
                    aria-expanded={isActive}
                    className="w-full text-right p-5 md:p-6 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                          محطة {step.number} • {step.phase}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Clock size={12} />
                          <span>{step.duration}</span>
                        </span>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 size={12} />
                            <span>منجزة</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                        {step.title}
                      </h3>

                      {!isActive && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                          {step.summary}
                        </p>
                      )}
                    </div>

                    <ChevronDown
                      size={20}
                      className={`shrink-0 mt-1 text-slate-400 transition-transform duration-200 ${
                        isActive ? 'rotate-180 text-[#ff4500]' : ''
                      }`}
                    />
                  </button>

                  {/* Expanded Station Details */}
                  {isActive && (
                    <div className="px-5 md:px-6 pb-6 pt-1 border-t border-slate-100 dark:border-white/10 space-y-6">
                      <p className="text-sm md:text-base text-slate-700 dark:text-slate-200 leading-relaxed pt-3">
                        {step.summary}
                      </p>

                      {/* Mini Checklist */}
                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 p-4">
                        <div className="text-xs font-black text-slate-700 dark:text-slate-200 mb-3">
                          وش تسوي في هذه المحطة؟
                        </div>
                        <ul className="space-y-2.5">
                          {step.checklist.map((item, itemIdx) => {
                            const itemKey = `${activeTrack.id}:${step.id}:${itemIdx}`;
                            const isChecked = Boolean(checkedItems[itemKey]);
                            return (
                              <li key={itemIdx}>
                                <button
                                  type="button"
                                  onClick={() => toggleChecklistItem(step.id, itemIdx)}
                                  className="w-full flex items-start gap-2.5 text-right cursor-pointer group"
                                >
                                  <span
                                    className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                      isChecked
                                        ? 'bg-emerald-500 border-emerald-500 text-white'
                                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 group-hover:border-[#ff4500]'
                                    }`}
                                  >
                                    {isChecked && <Check size={13} />}
                                  </span>
                                  <span
                                    className={`text-sm leading-relaxed transition-colors ${
                                      isChecked
                                        ? 'line-through text-slate-400 dark:text-slate-500'
                                        : 'text-slate-700 dark:text-slate-200'
                                    }`}
                                  >
                                    {item}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* Linked Guides & Tools */}
                      <div>
                        <div className="text-xs font-black text-slate-700 dark:text-slate-200 mb-3">
                          الدلائل والأدوات المرتبطة بهذه المحطة:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {step.resources.map((res) => {
                            const isPdf = res.type === 'pdf';
                            const isExternal = res.type === 'external';
                            const cardClass =
                              'group flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 hover:border-[#ff4500] hover:shadow-sm transition-all text-right';

                            const content = (
                              <>
                                <div className="space-y-1">
                                  <span
                                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      isPdf
                                        ? 'bg-[#ff4500]/10 text-[#ff4500]'
                                        : 'bg-[#1a3a6e]/10 dark:bg-sky-400/10 text-[#1a3a6e] dark:text-sky-300'
                                    }`}
                                  >
                                    {res.tag}
                                  </span>
                                  <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors">
                                    {res.title}
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    {res.desc}
                                  </p>
                                </div>
                                <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 group-hover:bg-[#ff4500] group-hover:text-white flex items-center justify-center shrink-0 transition-colors mt-1">
                                  {isPdf ? (
                                    <FileDown size={15} />
                                  ) : isExternal ? (
                                    <ExternalLink size={15} />
                                  ) : (
                                    <ArrowLeft size={15} />
                                  )}
                                </span>
                              </>
                            );

                            if (isPdf || isExternal) {
                              return (
                                <a
                                  key={res.href + res.title}
                                  href={res.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={cardClass}
                                >
                                  {content}
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={res.href + res.title}
                                href={res.href}
                                className={cardClass}
                              >
                                {content}
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      {/* Station Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => toggleStepComplete(step.id, idx)}
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                            isDone
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                              : 'bg-[#ff4500] hover:bg-[#e03d00] text-white shadow-sm'
                          }`}
                        >
                          <CheckCircle2 size={17} />
                          <span>
                            {isDone ? 'تم إنجاز هذه المحطة ✓' : 'تحديد كـ مُنجزة والانتقال للتالي'}
                          </span>
                        </button>

                        {!isLast && (
                          <button
                            type="button"
                            onClick={() => scrollToStep(idx + 1)}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1a3a6e] dark:text-sky-300 hover:text-[#ff4500] transition-colors cursor-pointer"
                          >
                            <span>المحطة التالية</span>
                            <ArrowLeft size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Completion / Switch Track Banner */}
        <div className="mt-10 rounded-3xl bg-gradient-to-l from-[#1a3a6e] to-[#0f1f3d] text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-md">
          <div>
            <h3 className="text-xl font-black mb-1.5">
              {activeTrackId === 'student'
                ? 'حاب تعرف أكثر عن مُلم أو تتطوع معنا؟'
                : 'تبي تشوف رحلة الطالب خطوة بخطوة؟'}
            </h3>
            <p className="text-sm text-slate-200 max-w-xl">
              {activeTrackId === 'student'
                ? 'انتقل إلى مسار المتطوع والتعريف بمُلم لتفهم منظومة الفريق وأقسامنا الـ 12 وكيف تترك أثراً.'
                : 'انتقل إلى مسار الطالب لتشوف كيف يستفيد الطالب من المنصة والدلايل من الصفر حتى التقديم.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleSelectTrack(activeTrackId === 'student' ? 'volunteer' : 'student');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ff4500] hover:bg-[#e03d00] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <span>
              {activeTrackId === 'student'
                ? 'استكشف مسار المتطوع ومُلم'
                : 'استكشف مسار الطالب'}
            </span>
            <ArrowLeft size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
