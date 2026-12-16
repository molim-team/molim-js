import React from 'react';
import PartnershipForm from '../../components/partnerships/PartnershipForm';
import TrackSelectButton from '../../components/partnerships/TrackSelectButton';
import { OFFICIAL_EMAILS } from '../../data/officialEmails';
import {
  PARTNERSHIP_VISION,
  PARTNERSHIP_GOALS,
  PARTNERSHIP_TRACKS,
  COOPERATION_LEVELS,
  PARTNERSHIP_LIFECYCLE,
  OPERATIONAL_PRINCIPLES,
} from '../../data/partnershipsData';
import {
  Handshake,
  GraduationCap,
  Megaphone,
  Users,
  Cpu,
  CheckCircle2,
  Sparkles,
  Target,
  Eye,
  Share2,
  Presentation,
  Layers,
  Zap,
  HeartHandshake,
  FileCheck2,
  Workflow,
  ArrowDown,
} from 'lucide-react';

export const metadata = {
  title: 'الشراكات والعلاقات المؤسسية | مُلم',
  description:
    'منظومة الشراكات والعلاقات المؤسسية في منصة مُلم: الرؤية الاستراتيجية، المسارات الأربعة، مستويات التعاون، منهجية العمل، ونموذج طلب الشراكة.',
};

const TRACK_ICONS = {
  GraduationCap,
  Megaphone,
  Users,
  Cpu,
};

const TRACK_STYLES = {
  sky: {
    iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  orange: {
    iconBg: 'bg-[#ff4500]/10 text-[#ff4500]',
    badge: 'bg-[#ff4500]/10 text-[#ff4500]',
  },
  emerald: {
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  indigo: {
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  },
};

const LEVEL_ICONS = {
  Share2,
  Presentation,
  Handshake,
};

const PRINCIPLE_ICONS = {
  Zap,
  HeartHandshake,
  Layers,
  FileCheck2,
};

const QUICK_NAV = [
  { label: 'الرؤية والأهداف', href: '#vision-goals' },
  { label: 'المسارات الأربعة', href: '#tracks' },
  { label: 'مستويات التعاون', href: '#levels' },
  { label: 'رحلة الشراكة', href: '#methodology' },
  { label: 'مبادئ العمل', href: '#principles' },
  { label: 'قدّم طلب شراكة', href: '#partnership-form' },
];

export default function PartnershipsPage() {
  const partnershipChannel = OFFICIAL_EMAILS.find((item) => item.id === 'partnerships');
  const partnershipEmail = partnershipChannel?.email || 'partnerships@molim.team';
  const partnershipPhone = partnershipChannel?.phone || '+966572653616';

  return (
    <div className="min-h-screen pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <Handshake size={16} />
            <span>{PARTNERSHIP_VISION.badge}</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            {PARTNERSHIP_VISION.title}
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-3xl leading-relaxed">
            {PARTNERSHIP_VISION.subtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#partnership-form"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-sm font-bold shadow-lg shadow-[#ff4500]/25 transition-all"
            >
              <span>قدّم طلب شراكة الآن</span>
              <ArrowDown size={16} />
            </a>
          </div>

          <nav
            aria-label="أقسام صفحة الشراكات"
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
        {/* الرؤية الاستراتيجية والأهداف */}
        <section id="vision-goals" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                <Eye size={24} />
              </span>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                الرؤية الاستراتيجية للشراكات
              </h2>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                بناء شبكة شراكات وعلاقات مستدامة مع الجهات ذات الصلة، تسهم في توسيع نطاق مُلم،
                وتعزيز حضورها، وتوفير فرص وخدمات نوعية للمستفيدين، وتحقيق التعاون والتكامل مع
                مختلف الجهات.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-white/10 text-xs font-bold text-[#1a3a6e] dark:text-sky-300">
              منصة تطوعية مستقلة ومجانية — شراكات قائمة على القيمة المتبادلة والأثر المستدام
            </div>
          </div>

          <div className="lg:col-span-7 p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Target size={22} />
              </span>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                  أهداف منظومة الشراكات
                </h2>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                  سبعة أهداف استراتيجية توجّه تعاوننا مع الجهات والمؤسسات
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PARTNERSHIP_GOALS.map((goal, idx) => (
                <li
                  key={goal}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#ff4500]/10 text-[#ff4500] font-black text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* المسارات الرئيسية الأربعة للشراكات */}
        <section id="tracks" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold">
              <Sparkles size={14} />
              <span>هيكلة الشراكات</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              المسارات الرئيسية الأربعة للشراكات
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              ننظّم تعاوننا عبر أربعة مسارات واضحة لتحديد مجال التكامل الأنسب لكل جهة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PARTNERSHIP_TRACKS.map((track) => {
              const Icon = TRACK_ICONS[track.iconName] || Handshake;
              const style = TRACK_STYLES[track.accent] || TRACK_STYLES.orange;

              return (
                <div
                  key={track.id}
                  className="p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:border-[#ff4500]/40 transition-all duration-200 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${style.iconBg}`}
                      >
                        <Icon size={24} />
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black ${style.badge}`}
                      >
                        مسار {track.number}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-1.5">
                        {track.title}
                      </h3>
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        الجهات المستهدفة: {track.targetSummary}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {track.description}
                    </p>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-white/10 text-xs md:text-sm text-slate-700 dark:text-slate-300">
                      {track.targets.map((target) => (
                        <li key={target} className="flex items-center gap-2">
                          <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                          <span>{target}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/10">
                    <TrackSelectButton trackTitle={track.title} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* مستويات التعاون */}
        <section id="levels" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold">
              <Layers size={14} />
              <span>مرونة الشراكة</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              مستويات التعاون
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              ثلاثة مستويات مرنة تتناسب مع طبيعة كل جهة وحجم المبادرة أو الاتفاق
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COOPERATION_LEVELS.map((level) => {
              const Icon = LEVEL_ICONS[level.iconName] || Handshake;
              return (
                <div
                  key={level.id}
                  className="p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:-translate-y-1 transition-all duration-200 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                      <Icon size={22} />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold">
                      {level.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {level.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {level.description}
                  </p>

                  <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/10 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                    {level.examples.map((example) => (
                      <li key={example} className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* منهجية بناء وإدارة الشراكات */}
        <section id="methodology" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              <Workflow size={14} />
              <span>دورة العمل الموحدة</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              منهجية بناء وإدارة الشراكات
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              سبع خطوات واضحة من التواصل الأولي وحتى تفعيل التعاون وتقييم الأثر
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PARTNERSHIP_LIFECYCLE.map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-2.5"
              >
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-[#1a3a6e] text-white text-xs font-black">
                  خطوة {item.step}
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* مبادئ العمل والتوجه التنظيمي */}
        <section id="principles" className="scroll-mt-24 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              التوجه التنظيمي ومبادئ التعاون
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              الأسس التي نلتزم بها في إدارة العلاقات العامة والشراكات لضمان تجربة مهنية ومستدامة
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OPERATIONAL_PRINCIPLES.map((principle) => {
              const Icon = PRINCIPLE_ICONS[principle.iconName] || HeartHandshake;
              return (
                <div
                  key={principle.title}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                    <Icon size={20} />
                  </span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {principle.title}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {principle.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* نموذج طلب شراكة */}
        <section id="partnership-form" className="scroll-mt-24">
          <PartnershipForm
            partnershipEmail={partnershipEmail}
            partnershipPhone={partnershipPhone}
          />
        </section>
      </div>
    </div>
  );
}
