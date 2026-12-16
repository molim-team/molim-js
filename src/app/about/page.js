import React from 'react';
import BrandLogo from '../../components/ui/BrandLogo';
import Button from '../../components/ui/Button';
import AboutInteractiveSections from '../../components/about/AboutInteractiveSections';
import {
  CORE_PRINCIPLES,
  WHAT_WE_OFFER,
  FUNDAMENTALS,
  OFFICIAL_CONTACTS,
  TELEGRAM_COMMUNITY_LINKS,
} from '../../data/aboutData';
import { SOCIAL_LINKS, SocialIcon } from '../../data/socialLinks';
import {
  Sparkles,
  Eye,
  Target,
  ShieldCheck,
  HeartHandshake,
  Globe2,
  CheckCircle2,
  SearchCheck,
  Link2,
  Award,
  ArrowLeft,
  Users,
  GraduationCap,
  Lock,
  Bot,
  Trophy,
  Send,
  Mail,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';

export const metadata = {
  title: 'عن مُلِم — الهوية والأقسام والدليل التطوعي | مُلِم',
  description:
    'تعرف على مبادرة مُلِم (Molim): قصتنا، رؤيتنا ورسالتنا، مبادئنا، خدماتنا ومسابقاتنا، أقسام الفريق الـ 12، نظام التطوع والشهادات، وقنواتنا الرسمية.',
};

const ICON_MAP = {
  HeartHandshake,
  ShieldCheck,
  Lock,
  GraduationCap,
  Users,
  Globe2,
  Award,
  Bot,
  Trophy,
  SearchCheck,
  Link2,
  CheckCircle2,
};

const QUICK_NAV = [
  { label: 'قصتنا والرؤية', href: '#identity' },
  { label: 'ماذا نقدّم', href: '#offerings' },
  { label: 'المبادئ والأساسيات', href: '#principles' },
  { label: 'الأقسام الـ 12', href: '#departments' },
  { label: 'التطوع والشهادات', href: '#volunteering' },
  { label: 'القنوات والتواصل', href: '#channels' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <Sparkles size={15} />
            <span>مبادرة طلابية تطوعية 100% — مُلِم (Molim)</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            عن مُلِم وأساسيات مُلِم
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            نحن مجموعة من الشباب حصلنا على قبولات مبدئية ونهائية في منح دراسية مختلفة؛ انطلقنا من
            تجربتنا الشخصية بهدف جمع كل الفرص الدراسية والتطوعية في مكان واحد لنختصر عليكم عناء
            البحث والتشتت بين المصادر.
          </p>

          {/* تنقل سريع داخل الصفحة */}
          <nav
            aria-label="أقسام صفحة عن مُلِم"
            className="flex flex-wrap items-center justify-center gap-2 pt-2"
          >
            {QUICK_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 space-y-16">
        {/* قصة مُلِم + الرؤية والرسالة وثقافة العمل */}
        <section id="identity" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <BrandLogo href={null} />
              <h2 className="text-xl font-black text-slate-900 dark:text-white">من هم القائمون على مُلِم؟</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                مُلِم (Molim) مبادرة طلابية تطوعية تهدف إلى مساعدة الطلاب في الوصول إلى المنح
                والفرص التعليمية والتطوعية، من خلال جمع المعلومات من مصادرها الرسمية وتقديمها بصورة
                واضحة وموثوقة، ومرافقة الطالب خطوة بخطوة حتى نيل الفرصة المناسبة.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center gap-3 text-xs font-bold text-[#ff4500]">
              <GraduationCap size={18} />
              <span>الإصدار الأول — دليل مُلِم التعريفي</span>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff4500]/10 text-[#ff4500] mb-4">
                <Eye size={24} />
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-3">رؤيتنا ورسالتنا</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                نسعى إلى تسهيل الوصول إلى الفرص التعليمية، ومساعدة الطلاب على فهم متطلبات التقديم
                والاستفادة منها دون تعقيد، وجعل مسار التقديم أكثر وضوحاً وسهولة لكل طالب طموح.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#1a3a6e]/10 dark:bg-sky-500/10 text-[#1a3a6e] dark:text-sky-400 mb-4">
                <Target size={24} />
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-3">ثقافة العمل في مُلِم</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                نلتزم بالاحترام المتبادل، وتحمّل المسؤولية، والمبادرة، والتعاون، وتقبّل الملاحظات
                بهدف تحسين العمل وتقديم أفضل تجربة ممكنة للطلاب والمستفيدين.
              </p>
            </div>
          </div>
        </section>

        {/* ماذا تجد في مُلِم؟ + المسابقات الدورية */}
        <section id="offerings" className="scroll-mt-24 space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold">
              <Sparkles size={14} />
              <span>خدماتنا ومجتمعنا</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              ماذا تجد في مُلِم؟
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              كل ما تحتاجه في رحلتك نحو المنح الدراسية والفرص التطوعية في مكان واحد
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHAT_WE_OFFER.map((item) => {
              const Icon = ICON_MAP[item.iconName] || Sparkles;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                >
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] mb-4">
                    <Icon size={22} />
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* المبادئ والسياسات الأساسية */}
        <section id="principles" className="scroll-mt-24 space-y-10">
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
                المبادئ والسياسات الأساسية
              </h2>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
                القيم الخمس التي تحكم كل منحة ننشرها وكل خدمة نقدمها في مُلِم
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {CORE_PRINCIPLES.map((val) => {
                const Icon = ICON_MAP[val.iconName] || ShieldCheck;
                return (
                  <div
                    key={val.title}
                    className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${val.bg} ${val.color} mb-3`}
                    >
                      <Icon size={22} />
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                      {val.title}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {val.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* قسم أساسيات مُلِم */}
          <div id="fundamentals" className="scroll-mt-24">
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold mb-3">
                <ShieldCheck size={14} />
                <span>الشفافية والمنهجية</span>
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
                أساسيات مُلِم
              </h2>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                كيف نعمل خلف الكواليس لنضمن لك معلومة صحيحة، مجانية، ومباشرة من الجهة المانحة
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FUNDAMENTALS.map((item) => {
                const Icon = ICON_MAP[item.iconName] || SearchCheck;
                return (
                  <div
                    key={item.number}
                    className="p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:border-[#ff4500]/40 transition-all duration-200 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                        <Icon size={22} />
                      </span>
                      <span className="text-2xl font-black text-slate-200 dark:text-white/15">
                        {item.number}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                      {item.points.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                          <CheckCircle2
                            size={16}
                            className="text-emerald-500 shrink-0 mt-1"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* الأقسام الـ 12 + نظام التطوع والشهادات */}
        <AboutInteractiveSections />

        {/* قنواتنا ووسائل التواصل الرسمية */}
        <section id="channels" className="scroll-mt-24 space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-sky-500/10 text-[#1a3a6e] dark:text-sky-400 text-xs font-bold">
              <MessageCircle size={14} />
              <span>قنوات مُلِم الرسمية</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              قنواتنا ووسائل التواصل الرسمية
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              تابع قنوات مُلِم الرسمية للوصول إلى أحدث المنح والمسابقات والنقاشات، أو تواصل مع
              الإدارة والموارد البشرية مباشرة.
            </p>
          </div>

          {/* قنوات تيليجرام */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TELEGRAM_COMMUNITY_LINKS.map((tg) => (
              <a
                key={tg.href}
                href={tg.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-sky-500/50 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                    <Send size={20} />
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {tg.title}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tg.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:gap-2.5 transition-all">
                  <span>افتح القناة على تيليجرام</span>
                  <ExternalLink size={14} />
                </span>
              </a>
            ))}
          </div>

          {/* وسائل التواصل الرسمية للإدارة و HR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {OFFICIAL_CONTACTS.map((contact) => (
              <a
                key={contact.label}
                href={contact.href}
                target={contact.isExternal ? '_blank' : undefined}
                rel={contact.isExternal ? 'noopener noreferrer' : undefined}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50 transition-all space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-black text-[#ff4500]" dir="ltr">
                  {contact.isExternal ? <Send size={16} /> : <Mail size={16} />}
                  <span>{contact.label}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {contact.purpose}
                </p>
              </a>
            ))}
          </div>

          {/* بقية المنصات الرسمية */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.id}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-all"
              >
                <SocialIcon platform={social.id} size={16} />
                <span>{social.name}</span>
              </a>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <h2 className="text-2xl font-black">جاهز لبدء رحلتك أو الانضمام لفريق مُلِم؟</h2>
            <p className="text-sm md:text-base text-slate-200 max-w-xl">
              استكشف المنح المتاحة الآن، أو انضم إلى فريقنا التطوعي الذي يبني مُلِم يومياً لخدمة
              الطلاب.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button href="/scholarships" variant="primary" size="md">
              <span>تصفح المنح</span>
              <ArrowLeft size={16} />
            </Button>
            <Button
              href="/molim-apply"
              variant="outline"
              size="md"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <Users size={16} />
              <span>تطوّع معنا</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
