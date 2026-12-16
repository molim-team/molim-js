import Link from 'next/link';
import {
  Map,
  BookOpen,
  PlaySquare,
  Compass,
  Handshake,
  ArrowLeft,
} from 'lucide-react';

const QUICK_TOOLS = [
  {
    title: 'خطوتك الأولى',
    note: 'خريطة البداية من الصفر',
    href: '/first-steps',
    icon: Map,
  },
  {
    title: 'مكتبة الأدلة',
    note: 'أدلة PDF مجانية للتقديم',
    href: '/library',
    icon: BookOpen,
  },
  {
    title: 'البرامج التدريبية',
    note: 'شروحات وبثوث مسجّلة',
    href: '/training',
    icon: PlaySquare,
  },
  {
    title: 'اكتشف تخصصك',
    note: 'اختبار سريع لتحديد مسارك',
    href: '/quiz',
    icon: Compass,
  },
];

export default function HomeQuickPaths() {
  return (
    <div className="my-10 space-y-8">
      {/* أدوات تجهّزك للتقديم */}
      <section aria-label="أدوات تجهّزك للتقديم">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mb-4">
          أدوات تجهّزك للتقديم
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors truncate">
                      {tool.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {tool.note}
                    </div>
                  </div>
                </div>
                <ArrowLeft
                  size={15}
                  className="text-slate-400 group-hover:text-[#ff4500] group-hover:-translate-x-1 transition-all shrink-0"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* شريط مختصر عن التطوع */}
      <section aria-label="التطوع في مُلم">
        <div className="rounded-2xl bg-[#0f1f3d] text-white px-6 py-6 md:px-8 md:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <span className="w-11 h-11 rounded-xl bg-white/10 text-[#ff6b35] flex items-center justify-center shrink-0 mt-0.5">
              <Handshake size={22} />
            </span>
            <div>
              <h2 className="text-lg md:text-xl font-black text-white">
                تطوّع مع فريق مُلم
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed mt-1">
                مُلم مبادرة تطوعية عن بُعد — يمكنك المساهمة معنا بمهاراتك في البحث أو المحتوى أو التصميم أو التقنية، والحصول على شهادة تطوع موثّقة.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/molim-apply"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e03d00] text-white text-sm font-bold transition-colors"
            >
              <span>قدّم للتطوع</span>
              <ArrowLeft size={15} />
            </Link>
            <Link
              href="/ambassadors"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors"
            >
              <span>برنامج السفراء</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
