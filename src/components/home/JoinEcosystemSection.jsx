import Link from 'next/link';
import {
  Handshake,
  Globe2,
  Building2,
  Mic,
  ArrowLeft,
  HeartHandshake,
} from 'lucide-react';

const JOIN_TRACKS = [
  {
    id: 'volunteer',
    title: 'تطوّع في فريق مُلِم',
    badge: '12 قسماً وإدارة',
    desc: 'انضم لفريقنا التطوعي عن بُعد وساهم بمهاراتك في البحث، المحتوى، التقنية، التصميم، أو الدعم — مع شهادة تطوع موثقة.',
    href: '/molim-apply',
    cta: 'قدّم للتطوع',
    icon: Handshake,
    tone: 'bg-[#ff4500]/10 text-[#ff4500]',
  },
  {
    id: 'ambassadors',
    title: 'برنامج سفراء مُلِم',
    badge: 'تمثيل محلي ودولي',
    desc: 'مثّل مُلِم في بلدك، مدرستك، أو جامعتك، وكن حلقة الوصل التي توصل الفرص والمنح للطلاب في محيطك.',
    href: '/ambassadors',
    cta: 'سجّل كسفير',
    icon: Globe2,
    tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    id: 'partnerships',
    title: 'الشراكات المؤسسية',
    badge: '4 مسارات تعاون',
    desc: 'منظومة شراكات متكاملة للجامعات، المؤسسات التعليمية، المبادرات الشبابية، والجهات الداعمة لصناعة أثر مستدام.',
    href: '/partnerships',
    cta: 'اطلب شراكة',
    icon: Building2,
    tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'workshop',
    title: 'قدّم بثاً أو ورشة عمل',
    badge: 'شارك خبرتك',
    desc: 'لديك تجربة أكاديمية أو مهارة تفيد الطلاب؟ قدّم بثاً مباشراً أو ورشة تدريبية معنا وشارك معرفتك مجاناً.',
    href: '/contribute?type=workshop',
    cta: 'اقترح ورشة',
    icon: Mic,
    tone: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
];

export default function JoinEcosystemSection() {
  return (
    <section className="my-12" aria-label="انضم إلى منظومة مُلم">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] bg-[#ff4500]/10 px-3 py-1 rounded-full mb-2.5">
            <HeartHandshake size={14} />
            <span>انضم واصنع الأثر</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            كن جزءاً من رسالة مُلِم
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
            مُلِم مبادرة يقودها متطوعون وسفراء وشركاء يؤمنون بأن المعلومة الموثوقة حق لكل طالب.
          </p>
        </div>

        <Link
          href="/about#departments"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ff4500] hover:underline shrink-0"
        >
          <span>تعرّف على أقسام مُلم الـ 12</span>
          <ArrowLeft size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {JOIN_TRACKS.map((track) => {
          const Icon = track.icon;
          return (
            <Link
              key={track.id}
              href={track.href}
              className="group flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] shadow-sm hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${track.tone}`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {track.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors mb-2">
                  {track.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {track.desc}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] pt-3 border-t border-slate-100 dark:border-white/10">
                <span>{track.cta}</span>
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
