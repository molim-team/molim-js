import Link from 'next/link';
import { Search, FileCheck2, Send } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'ابحث وقارن المنح',
    desc: 'استخدم البحث الذكي والفلاتر لاختيار الدولة والدرجة العلمية والتخصص المناسب لك.',
    icon: Search,
    href: '/scholarships',
    linkLabel: 'ابدأ البحث',
  },
  {
    num: '02',
    title: 'جهّز ملفك باحترافية',
    desc: 'استعن بدلائل مكتبة مُلم لإعداد خطاب النية والسيرة الذاتية وخطابات التوصية.',
    icon: FileCheck2,
    href: '/library',
    linkLabel: 'تصفح المكتبة',
  },
  {
    num: '03',
    title: 'قدّم وتابع مجتمعنا',
    desc: 'قدّم عبر الموقع الرسمي للمنحة وانضم لقنوات مُلم على تليجرام لمتابعة التحديثات.',
    icon: Send,
    href: 'https://t.me/Molim_Team/4',
    external: true,
    linkLabel: 'انضم للتليجرام',
  },
];

export default function StepsSection() {
  return (
    <section className="my-10" aria-label="كيف تبدأ في 3 خطوات">
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
          كيف تبدأ رحلتك في 3 خطوات؟
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
          خطوات عملية واضحة من لحظة البحث وحتى إرسال طلبك بنجاح
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="relative p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <span className="text-2xl font-black text-slate-200 dark:text-slate-700 select-none">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {step.desc}
                </p>
              </div>

              {step.external ? (
                <a
                  href={step.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-bold text-[#ff4500] hover:underline inline-flex items-center gap-1"
                >
                  {step.linkLabel} ←
                </a>
              ) : (
                <Link
                  href={step.href}
                  className="text-sm font-bold text-[#ff4500] hover:underline inline-flex items-center gap-1"
                >
                  {step.linkLabel} ←
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
