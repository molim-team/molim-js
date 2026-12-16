'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Clapperboard,
  Compass,
  Cpu,
  Download,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  HardHat,
  HeartPulse,
  Layers,
  ListChecks,
  MessageCircle,
  NotebookPen,
  PenLine,
  RotateCcw,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import {
  LIBRARY_CATEGORIES,
  LIBRARY_GUIDES,
} from '../library/libraryData';
import {
  MAJORS_DATA,
  QUESTIONS_DATA,
  QUIZ_META,
  calculateQuizResults,
} from './quiz-data';
import './quiz.css';

const FIELD_META = {
  'علوم الحاسب': {
    icon: Cpu,
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
  },
  الهندسة: {
    icon: HardHat,
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
  },
  'الطب والصحة': {
    icon: HeartPulse,
    accent: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
  },
  الأعمال: {
    icon: Briefcase,
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  'القانون والمجتمع': {
    icon: Scale,
    accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300',
  },
  'الإعلام والفنون': {
    icon: Clapperboard,
    accent: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300',
  },
  'العلوم البحثية': {
    icon: FlaskConical,
    accent: 'bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-300',
  },
  'التربية والتعليم': {
    icon: GraduationCap,
    accent: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300',
  },
  'الأمن والدفاع': {
    icon: ShieldCheck,
    accent: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200',
  },
  'الزراعة والبيئة': {
    icon: Globe2,
    accent: 'bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300',
  },
};

const GUIDE_ICONS = {
  ScrollText,
  NotebookPen,
  PenLine,
  FileText,
  BookOpenCheck,
  GraduationCap,
  Globe2,
  Users,
};

const FEATURED_GUIDES = LIBRARY_GUIDES.filter((guide) => guide.featured).sort(
  (a, b) => a.featured - b.featured
);

const getGuideIcon = (name) => GUIDE_ICONS[name] || FileText;

const getGuideCategory = (guide) =>
  LIBRARY_CATEGORIES.find((category) => category.id === guide.category);

const NUMERALS = ['٠١', '٠٢', '٠٣', '٠٤', '٠٥'];

function Hero({ eyebrow, icon: EyebrowIcon, title, description, children, compact = false }) {
  return (
    <section
      className={`page-hero px-6 text-center ${
        compact ? 'pt-12 pb-20 md:pt-16 md:pb-24' : 'pt-14 pb-20 md:pt-20 md:pb-24'
      }`}
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
          <EyebrowIcon size={15} aria-hidden="true" />
          <span>{eyebrow}</span>
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          {title}
        </h1>
        <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
          {description}
        </p>
        {children}
      </div>
    </section>
  );
}

function StatBar() {
  const stats = [
    { icon: ListChecks, value: QUIZ_META.questionCount, label: 'سؤالاً قصيراً' },
    { icon: Clock, value: QUIZ_META.estimatedMinutes, label: 'دقائق تقريباً' },
    { icon: Layers, value: QUIZ_META.majorCount, label: 'تخصصاً في النتيجة' },
    { icon: CheckCircle2, value: 'فوري', label: 'بدون تسجيل' },
  ];

  return (
    <section
      aria-label="أرقام سريعة عن الاختبار"
      className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm p-6 md:p-7 grid grid-cols-2 md:grid-cols-4 gap-5"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="flex flex-col items-center text-center">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#ff4500]/10 text-[#ff4500] mb-2">
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className="text-xl md:text-2xl font-black text-[#1a3a6e] dark:text-white leading-tight">
              {stat.value}
            </span>
            <span className="text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">
              {stat.label}
            </span>
          </div>
        );
      })}
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: Compass,
      title: 'جاوب على مواقف واقعية',
      text: 'اختر إجابة واحدة، أو إجابتين إذا كانتا تنطبقان عليك بالقدر نفسه.',
    },
    {
      icon: Target,
      title: 'نقارن إجاباتك بالتخصصات',
      text: 'نقرأ ميولك عبر ١٢ سؤالاً، ونرتّب أقرب التخصصات لطريقة تفكيرك.',
    },
    {
      icon: GraduationCap,
      title: 'اختر خطوتك التالية',
      text: 'افتح دليل التخصص، أو حمّل الأدلة اللي تساعدك تبدأ بثقة.',
    },
  ];

  return (
    <section aria-labelledby="quiz-how-heading">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-sky-300 text-xs font-bold mb-3">
          <Compass size={14} aria-hidden="true" />
          <span>كيف يشتغل</span>
        </span>
        <h2
          id="quiz-how-heading"
          className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2"
        >
          ثلاث خطوات، ونتيجة تشبهك
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          ما في إجابة صح أو غلط. المطلوب فقط أن تختار اللي يشبهك فعلاً، مو اللي يبدو
          أفضل.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <article
              key={step.title}
              className="relative p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="text-xs font-black text-slate-400 dark:text-slate-500">
                  {NUMERALS[index]}
                </span>
              </div>
              <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-snug mb-2">
                {step.title}
              </h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.text}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function GuidesSection() {
  return (
    <section aria-labelledby="quiz-guides-heading">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold mb-3">
          <BookOpenCheck size={14} aria-hidden="true" />
          <span>بعد ما تعرف تخصصك</span>
        </span>
        <h2
          id="quiz-guides-heading"
          className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2"
        >
          أدلة تكمل خطوتك
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          نفس أدلة المكتبة، مختارة هنا لأنها الأقرب لرحلة اختيار التخصص والتقديم على
          المنح.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FEATURED_GUIDES.map((guide) => {
          const Icon = getGuideIcon(guide.iconName);
          const category = getGuideCategory(guide);
          return (
            <article
              key={guide.id}
              className="relative flex flex-col gap-4 p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1 hover:border-[#ff4500]/40"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                  <Icon size={22} aria-hidden="true" />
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
                <a
                  href={guide.filePath}
                  download={guide.fileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff4500] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e63e00] active:scale-[0.98] transition-all duration-200"
                >
                  <Download size={14} aria-hidden="true" />
                  <span>تحميل PDF</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <div className="text-center mt-8">
        <Button href="/library" variant="outline" size="md">
          <BookOpenCheck size={16} aria-hidden="true" />
          <span>تصفح كل أدلة المكتبة</span>
        </Button>
      </div>
    </section>
  );
}

function QuizCta({ mode, onStart, onRestart }) {
  const isIntro = mode === 'intro';

  return (
    <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="space-y-2 text-center md:text-right">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
          <Compass size={15} aria-hidden="true" />
          <span>{isIntro ? 'قبل ما تبدأ' : 'النتيجة نقطة بداية'}</span>
        </span>
        <h2 className="text-2xl font-black">
          {isIntro ? 'مو عارف من وين تبدأ؟' : 'ما لقيت نفسك في النتيجة؟'}
        </h2>
        <p className="text-sm md:text-base text-slate-200 max-w-xl">
          {isIntro
            ? 'الاختبار يعطيك صورة أولية عن ميولك، وإذا احتجت مساعدة إضافية مجتمع مُلم موجود.'
            : 'الاختبار يعطيك أقرب التخصصات لطريقة تفكيرك، مو حكماً نهائياً. جرّب مرة ثانية أو تصفح دليل التخصصات كامل.'}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
        {isIntro ? (
          <Button onClick={onStart} variant="primary" size="md">
            <Sparkles size={16} aria-hidden="true" />
            <span>ابدأ الاختبار</span>
          </Button>
        ) : (
          <Button onClick={onRestart} variant="primary" size="md">
            <RotateCcw size={16} aria-hidden="true" />
            <span>أعد الاختبار</span>
          </Button>
        )}
        <Button
          href={isIntro ? 'https://t.me/Molim_Team/4' : '/majors'}
          external={isIntro}
          variant="outline"
          size="md"
          className="!text-white !border-white/30 hover:!bg-white/10"
        >
          {isIntro ? <MessageCircle size={16} aria-hidden="true" /> : <Layers size={16} aria-hidden="true" />}
          <span>{isIntro ? 'اسأل المجتمع' : 'تصفح دليل التخصصات'}</span>
        </Button>
      </div>
    </section>
  );
}

function IntroContent({ onStart }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 space-y-14">
      <StatBar />
      <HowItWorks />
      <GuidesSection />
      <QuizCta mode="intro" onStart={onStart} />
    </div>
  );
}

function QuestionScreen({ onRestart }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState([]);
  const [screen, setScreen] = useState('quiz');
  const cardRef = useRef(null);

  const question = QUESTIONS_DATA[currentQ];
  const selected = answers[currentQ] || [];
  const isLast = currentQ === QUESTIONS_DATA.length - 1;
  const progress = Math.round(((currentQ + 1) / QUESTIONS_DATA.length) * 100);

  const scrollToCard = () => {
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const toggleOption = (optionIndex) => {
    const currentSelected = answers[currentQ] || [];

    if (currentSelected.includes(optionIndex)) {
      setAnswers({
        ...answers,
        [currentQ]: currentSelected.filter((index) => index !== optionIndex),
      });
      return;
    }

    if (currentSelected.length >= QUIZ_META.maxSelections) return;

    setAnswers({
      ...answers,
      [currentQ]: [...currentSelected, optionIndex],
    });
  };

  const goNext = () => {
    if (!selected.length) return;

    if (!isLast) {
      setCurrentQ((previous) => previous + 1);
      scrollToCard();
      return;
    }

    setResults(calculateQuizResults(answers));
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevious = () => {
    if (currentQ === 0) return;
    setCurrentQ((previous) => previous - 1);
    scrollToCard();
  };

  const restart = () => {
    setAnswers({});
    setCurrentQ(0);
    setResults([]);
    setScreen('quiz');
    onRestart();
  };

  if (screen === 'results') {
    return <ResultsContent results={results} onRestart={restart} />;
  }

  return (
    <>
      <Hero
        compact
        eyebrow="اختبار اكتشف تخصصك"
        icon={Compass}
        title="جاوب بصدق، وخلّنا نقرأ ميولك"
        description={`${QUIZ_META.questionCount} مواقف قصيرة تقيس طريقة تفكيرك واختياراتك، مو فقط المواد اللي تحبها.`}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 pb-16">
        <div
          className="flex flex-wrap items-center justify-between gap-3 mb-3"
          aria-live="polite"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-sky-300 text-xs font-bold">
            <Compass size={13} aria-hidden="true" />
            <span>{question.tag}</span>
          </span>
          <span className="text-xs md:text-sm font-bold text-slate-500 dark:text-slate-400">
            السؤال {currentQ + 1} من {QUESTIONS_DATA.length}
          </span>
        </div>

        <div
          className="h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden mb-5"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="تقدم الاختبار"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#ff4500] to-[#ff8a5c] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div
          ref={cardRef}
          className="scroll-mt-24 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-lg p-6 md:p-8"
        >
          <div key={currentQ} className="quiz-step-enter">
            <h2 className="text-lg md:text-2xl font-black text-[#1a3a6e] dark:text-white leading-relaxed mb-2">
              {question.text}
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mb-6">
              اختر إجابة واحدة، أو إجابتين إذا كانتا تنطبقان عليك بالقدر نفسه.
            </p>

            <div
              className="space-y-3"
              role="group"
              aria-label={`خيارات السؤال ${currentQ + 1}`}
            >
              {question.options.map((option, index) => {
                const isSelected = selected.includes(index);
                const maxReached = selected.length >= QUIZ_META.maxSelections;
                const isDimmed = maxReached && !isSelected;

                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleOption(index)}
                    className={`w-full text-right flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4500]/40 ${
                      isSelected
                        ? 'border-[#ff4500] bg-[#ff4500]/[0.06] shadow-sm'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-[#ff4500]/40 hover:bg-[#ff4500]/[0.03]'
                    } ${isDimmed ? 'opacity-50' : ''}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-lg border-2 shrink-0 transition-all duration-200 ${
                        isSelected
                          ? 'bg-[#ff4500] border-[#ff4500] text-white'
                          : 'border-slate-300 dark:border-white/25 text-transparent'
                      }`}
                    >
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span className="text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-200">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {selected.length >= QUIZ_META.maxSelections && (
              <p className="mt-3 text-xs font-semibold text-[#ff4500]">
                وصلت للحد الأقصى: إجابتان لكل سؤال. ألغِ واحدة إذا أردت التغيير.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-white/10">
            <Button
              variant="ghost"
              size="md"
              onClick={goPrevious}
              disabled={currentQ === 0}
              className={currentQ === 0 ? 'invisible' : ''}
            >
              <ArrowLeft size={16} className="rotate-180" aria-hidden="true" />
              <span>السابق</span>
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={goNext}
              disabled={!selected.length}
            >
              <span>{isLast ? 'اعرض النتيجة' : 'التالي'}</span>
              <ArrowLeft size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs md:text-sm text-slate-500 dark:text-slate-400">
          إجاباتك ما تنحفظ ولا تُرسل لأي جهة. الاختبار للاستكشاف فقط.
        </p>
      </div>
    </>
  );
}

function ResultsContent({ results, onRestart }) {
  const top = results[0];
  const rest = results.slice(1);

  if (!top) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
          ما قدرنا نحسب النتيجة
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          جرّب تعيد الاختبار من البداية.
        </p>
        <Button onClick={onRestart} variant="primary" size="md">
          <RotateCcw size={16} aria-hidden="true" />
          <span>أعد الاختبار</span>
        </Button>
      </div>
    );
  }

  const topMajor = MAJORS_DATA[top.key];
  const topMeta = FIELD_META[topMajor.field] || FIELD_META['علوم الحاسب'];
  const TopIcon = topMeta.icon;

  return (
    <>
      <Hero
        compact
        eyebrow="نتيجة اختبار اكتشف تخصصك"
        icon={Award}
        title="أقرب التخصصات لطريقة تفكيرك"
        description="النتيجة مبنية على إجاباتك في المواقف الاثني عشر. النسب مقارنة بأقرب تخصص لنتيجتك، وليست حكماً نهائياً على قدراتك."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 pb-16 space-y-14">
        <section aria-labelledby="quiz-top-result-heading">
          <article className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#0f172a] border-2 border-[#ff4500]/30 shadow-lg">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#ff4500] via-[#ff8a5c] to-[#1a3a6e]" />
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold">
                  <Award size={14} aria-hidden="true" />
                  <span>أقرب تخصص لك</span>
                </span>
                <span className="inline-flex items-baseline gap-1 text-[#ff4500]">
                  <span className="text-3xl md:text-4xl font-black">{top.pct}%</span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    توافق
                  </span>
                </span>
              </div>

              <div className="flex flex-col md:flex-row md:items-start gap-5">
                <span
                  className={`inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl shrink-0 ${topMeta.accent}`}
                >
                  <TopIcon size={30} aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#ff4500] mb-1">{topMajor.field}</p>
                  <h2
                    id="quiz-top-result-heading"
                    className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-snug mb-2"
                  >
                    {topMajor.name}
                  </h2>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    {topMajor.desc}
                  </p>
                </div>
              </div>

              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden mt-7">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#ff4500] to-[#ff8a5c]"
                  style={{ width: `${top.pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <Button href={`/majors?major=${top.key}`} variant="primary" size="md">
                  <BookOpenCheck size={16} aria-hidden="true" />
                  <span>افتح دليل التخصص</span>
                  <ArrowLeft size={16} aria-hidden="true" />
                </Button>
                <Button onClick={onRestart} variant="ghost" size="md">
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>أعد الاختبار</span>
                </Button>
              </div>
            </div>
          </article>
        </section>

        {rest.length > 0 && (
          <section aria-labelledby="quiz-other-results-heading">
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-sky-300 text-xs font-bold mb-3">
                <Layers size={14} aria-hidden="true" />
                <span>خيارات قريبة أيضاً</span>
              </span>
              <h2
                id="quiz-other-results-heading"
                className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2"
              >
                تخصصات تستاهل تفكر فيها
              </h2>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                هذه التخصصات ظهرت قريبة من إجاباتك. افتح دليل أي واحد منها قبل ما تقرر.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {rest.map((item, index) => {
                const major = MAJORS_DATA[item.key];
                const meta = FIELD_META[major.field] || FIELD_META['علوم الحاسب'];
                const Icon = meta.icon;

                return (
                  <article
                    key={item.key}
                    className="relative flex flex-col gap-4 p-5 md:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm transition-all duration-200 hover:shadow-md hover:border-[#ff4500]/40"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300 text-xs font-black shrink-0">
                        {String(index + 2).padStart(2, '0')}
                      </span>
                      <span
                        className={`inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0 ${meta.accent}`}
                      >
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-[#ff4500] mb-1">
                          {major.field}
                        </p>
                        <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                          {major.name}
                        </h3>
                      </div>
                      <span className="text-sm font-black text-[#ff4500] shrink-0">
                        {item.pct}%
                      </span>
                    </div>

                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {major.desc}
                    </p>

                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#ff4500]/80"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>

                    <Link
                      href={`/majors?major=${item.key}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors w-fit"
                    >
                      <span>افتح دليل التخصص</span>
                      <ArrowLeft size={14} aria-hidden="true" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <GuidesSection />
        <QuizCta mode="results" onRestart={onRestart} />
      </div>
    </>
  );
}

export default function QuizClient() {
  const [started, setStarted] = useState(false);
  const [runId, setRunId] = useState(0);

  const startQuiz = () => {
    setStarted(true);
    setRunId((previous) => previous + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restartQuiz = () => {
    setRunId((previous) => previous + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!started) {
    return (
      <>
        <Hero
          eyebrow={`اختبار سريع · ${QUIZ_META.questionCount} سؤالاً · ${QUIZ_META.estimatedMinutes} دقائق`}
          icon={Compass}
          title="اكتشف تخصصك"
          description="لا نسألك عن اسم التخصص اللي تحبه، بل عن طريقة تفكيرك وقراراتك وبيئتك المفضلة. جاوب بصدق، وخلي النتيجة تقربك من التخصص اللي يشبهك."
        >
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={startQuiz} variant="primary" size="lg" className="w-full sm:w-auto justify-center">
              <Sparkles size={18} aria-hidden="true" />
              <span>ابدأ الاختبار</span>
            </Button>
            <Button
              href="/majors"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto justify-center !text-white !border-white/40 hover:!bg-white/10"
            >
              <Layers size={18} aria-hidden="true" />
              <span>تصفح دليل التخصصات</span>
            </Button>
          </div>
        </Hero>

        <IntroContent onStart={startQuiz} />
      </>
    );
  }

  return <QuestionScreen key={runId} onRestart={restartQuiz} />;
}
