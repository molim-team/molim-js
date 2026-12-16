"use client";

import Link from 'next/link';
import {
  Map,
  BookOpen,
  PlaySquare,
  Compass,
  Layers,
  Bot,
  ArrowLeft,
  GraduationCap,
} from 'lucide-react';

const LEARNING_TOOLS = [
  {
    id: 'first-steps',
    title: 'خطوتك الأولى',
    badge: 'للمبتدئين',
    desc: 'خريطة طريق تفاعلية تمشي معك من الصفر: كيف تفهم المنح، تختار تخصصك، وتجهّز أوراقك بالترتيب الصحيح.',
    href: '/first-steps',
    cta: 'ابدأ الخريطة',
    icon: Map,
    tone: 'bg-[#ff4500]/10 text-[#ff4500]',
  },
  {
    id: 'library',
    title: 'مكتبة مُلم والأدلة',
    badge: 'PDF مجانية',
    desc: 'أدلة عملية جاهزة للتحميل تغطي التقديم على المنح، السيرة الذاتية، خطابات التوصية، واختبارات IELTS وTOEFL وSAT وCSCA.',
    href: '/library',
    cta: 'تصفح المكتبة',
    icon: BookOpen,
    tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    id: 'training',
    title: 'البرامج التدريبية والبثوث',
    badge: 'فيديو وتدريب',
    desc: 'قوائم تشغيل منظمة، بثوث مباشرة ومسجّلة، وشروحات مفصّلة لآلية التقديم وكتابة الملفات باحترافية.',
    href: '/training',
    cta: 'شاهد البرامج',
    icon: PlaySquare,
    tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
  {
    id: 'quiz',
    title: 'اختبار اكتشف تخصصك',
    badge: 'توجيه ذكي',
    desc: 'محتار في اختيار مسارك الجامعي؟ اختبار قصير يربط ميولك وقدراتك بالتخصصات المناسبة لك.',
    href: '/quiz',
    cta: 'ابدأ الاختبار',
    icon: Compass,
    tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'majors',
    title: 'دليل التخصصات العالمية',
    badge: 'موسوعة التخصصات',
    desc: 'استكشف أبرز التخصصات الجامعية حول العالم: طبيعة الدراسة، المواد الأساسية، المهارات المطلوبة، وفرص السوق.',
    href: '/majors',
    cta: 'استكشف التخصصات',
    icon: Layers,
    tone: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'llamam',
    title: 'لمام — مساعدك الذكي',
    badge: 'تفاعلي 24/7',
    desc: 'اسأل المساعد الذكي «لمام» عن أي منحة أو شرط أو خطوة تقديم واحصل على إجابة فورية مبنية على بيانات المنصة.',
    isBot: true,
    cta: 'اسأل لمام الآن',
    icon: Bot,
    tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
];

export default function LearningEcosystemSection() {
  const openBot = () => {
    if (typeof document === 'undefined') return;
    const botBtn = document.querySelector('.llamam-button');
    if (botBtn) botBtn.click();
  };

  return (
    <section className="my-12" aria-label="منظومة التعلّم والإعداد في مُلم">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a3a6e] dark:text-sky-300 bg-[#1a3a6e]/10 dark:bg-sky-500/10 px-3 py-1 rounded-full mb-2.5">
            <GraduationCap size={14} />
            <span>التعلّم والإعداد</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            كل ما تحتاجه لتكون جاهزاً للقبول
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
            مُلم ليست قاعدة منح فقط — هي منظومة أدوات تعليمية وتدريبية مجانية تبني ملفك خطوة بخطوة.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEARNING_TOOLS.map((tool) => {
          const Icon = tool.icon;
          const cardContent = (
            <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 group-hover:border-[#ff4500] shadow-sm group-hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tool.tone}`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors mb-2">
                  {tool.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {tool.desc}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] pt-3 border-t border-slate-100 dark:border-white/10">
                <span>{tool.cta}</span>
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              </span>
            </div>
          );

          if (tool.isBot) {
            return (
              <button
                key={tool.id}
                type="button"
                onClick={openBot}
                className="group text-right cursor-pointer"
              >
                {cardContent}
              </button>
            );
          }

          return (
            <Link key={tool.id} href={tool.href} className="group block">
              {cardContent}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
