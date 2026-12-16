import Link from 'next/link';
import {
  Compass,
  Search,
  BookOpenCheck,
  Sparkles,
  ArrowLeft,
  Map,
} from 'lucide-react';

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'حدّد تخصصك وخريطتك',
    desc: 'ابدأ بخريطة «خطوتك الأولى»، وجرّب اختبار تحديد التخصص أو تصفّح دليل التخصصات العالمية قبل اختيار المنحة.',
    icon: Compass,
    tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    links: [
      { label: 'خطوتك الأولى', href: '/first-steps' },
      { label: 'اكتشف تخصصك', href: '/quiz' },
    ],
  },
  {
    num: '02',
    title: 'اكتشف المنح المناسبة',
    desc: 'ابحث في قاعدة بيانات المنح الموثقة، وصفّ النتائج حسب الدولة والدرجة العلمية ونوع التمويل أو المنح بدون آيلتس.',
    icon: Search,
    tone: 'bg-[#ff4500]/10 text-[#ff4500]',
    links: [
      { label: 'تصفح المنح المفتوحة', href: '/scholarships' },
    ],
  },
  {
    num: '03',
    title: 'جهّز ملفك وتدرّب مجاناً',
    desc: 'حمّل أدلة السيرة الذاتية وخطابات التوصية والاختبارات من مكتبة مُلم، وتابع البرامج التدريبية والبثوث المسجلة.',
    icon: BookOpenCheck,
    tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    links: [
      { label: 'مكتبة الأدلة', href: '/library' },
      { label: 'البرامج التدريبية', href: '/training' },
    ],
  },
  {
    num: '04',
    title: 'استفد من التجارب والمجتمع',
    desc: 'اقرأ قصص المقبولين حول العالم، واسأل المساعد الذكي «لمام»، وتواصل مع الطلاب في مجتمع مُلم حتى إرسال طلبك.',
    icon: Sparkles,
    tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    links: [
      { label: 'قصص المقبولين', href: '/stories' },
      { label: 'مجتمع مُلم', href: '/community' },
    ],
  },
];

export default function PlatformRoadmapSection() {
  return (
    <section className="my-12" aria-label="كيف تبدأ رحلتك في مُلم">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] bg-[#ff4500]/10 px-3 py-1 rounded-full mb-2.5">
            <Map size={14} />
            <span>خريطة المنصة</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            كيف تستخدم مُلِم من الصفر حتى القبول؟
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
            رتّبنا لك المنصة في 4 مراحل واضحة تغطّي كل ما تحتاجه — سواء كنت تبدأ من الصفر أو جاهزاً للتقديم الآن.
          </p>
        </div>

        <Link
          href="/first-steps"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1a3a6e] hover:bg-[#0f1f3d] dark:bg-[#ff4500] dark:hover:bg-[#e03d00] text-white text-sm font-bold transition-colors shrink-0 self-start md:self-auto"
        >
          <span>افتح خريطة خطوتك الأولى</span>
          <ArrowLeft size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {JOURNEY_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${step.tone}`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-2xl font-black text-slate-200 dark:text-slate-700 select-none">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {step.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap gap-2">
                {step.links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#ff4500] hover:underline"
                  >
                    <span>{item.label}</span>
                    <ArrowLeft size={13} />
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
