import React from 'react';
import Button from '../../components/ui/Button';
import { SOCIAL_LINKS, SocialIcon } from '../../data/socialLinks';
import {
  Send,
  Video,
  MessageCircle,
  BellRing,
  GraduationCap,
  Award,
  Globe2,
  Users,
  Sparkles,
  ArrowLeft,
  HelpCircle,
  BookOpen,
  HeartHandshake,
  Headset,
  ArrowUpRight,
} from 'lucide-react';

export const metadata = {
  title: 'مجتمع مُلم ودليل المجموعات | مُلم',
  description:
    'دليل مجموعات وقنوات مُلم للمنح الدراسية: المنح العامة، منح الدول، مجموعات الطلاب حسب الجنسية، أكاديمية مُلم، وقصص المقبولين.',
};

const BENEFITS = [
  {
    title: 'استفسارات وإجابات مباشرة',
    desc: 'اطرح أسئلتك حول الوثائق، خطاب النوايا، أو شروط التقديم وتلقَّ ردوداً من المشرفين والطلاب ذوي الخبرة.',
    icon: HelpCircle,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-500/10',
  },
  {
    title: 'تجارب طلاب مقبولين',
    desc: 'استفد من قصص وتجارب طلاب حصلوا بالفعل على منح عالمية وتعلّم من نصائحهم العملية.',
    icon: Award,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    title: 'تنبيهات فورية للمنح',
    desc: 'كن أول من يعلم فور فتح باب التقديم أو اقتراب الموعد النهائي للمنح الممولة بالكامل.',
    icon: BellRing,
    color: 'text-[#ff4500]',
    bg: 'bg-[#ff4500]/10',
  },
];

const GENERAL_GRANTS_GROUPS = [
  {
    title: 'قناة مُلم للمنح الدراسية',
    subtitle: 'المنح بشكل عام 🗺',
    desc: 'أحدث إعلانات المنح الدراسية الممولة وروابط التقديم الرسمية فور فتحها.',
    href: 'https://t.me/Molim_Grants',
    badge: 'قناة رسمية',
  },
  {
    title: 'قروب مُلم للمنح الدراسية',
    subtitle: 'المنح بشكل عام 🗺',
    desc: 'مجموعة النقاش الرئيسية للأسئلة والاستفسارات وتبادل الخبرات حول المنح.',
    href: 'https://t.me/Molim_Scholarships',
    badge: 'قروب نقاش',
  },
];

const COUNTRY_GROUPS = [
  {
    flag: '🇹🇷',
    category: 'منحة الحكومة التركية',
    title: 'قروب مُلم للمنح التركية',
    href: 'https://t.me/Molim_Turkiye',
  },
  {
    flag: '🇪🇺',
    category: 'منح أوروبا',
    title: 'قروب مُلم للمنح الأوروبية',
    href: 'https://t.me/Molim_Europe',
  },
  {
    flag: '🇷🇺',
    category: 'المنح الروسية',
    title: 'قروب المنح الروسية وأوبن دورز',
    href: 'https://t.me/molim_Russia',
  },
  {
    flag: '🇨🇳',
    category: 'المنح الصينية',
    title: 'قروب مُلم للمنح الصينية',
    href: 'https://t.me/Molim_China',
  },
];

const NATIONALITY_GROUPS = [
  {
    flag: '🇾🇪',
    category: 'المنح الخاصة بالطلاب اليمنيين',
    title: 'قروب مُلم للطلاب اليمنيين',
    href: 'https://t.me/Molim_Ye',
  },
  {
    flag: '🇪🇬',
    category: 'المنح الخاصة بالطلاب المصريين',
    title: 'قروب مُلم للطلاب المصريين',
    href: 'https://t.me/Molim_Eg',
  },
  {
    flag: '🇸🇾',
    category: 'المنح الخاصة بالطلاب السوريين',
    title: 'قروب مُلم للطلاب السوريين',
    href: 'https://t.me/Molim_Sy',
  },
  {
    flag: '🇮🇶',
    category: 'المنح الخاصة بالطلاب العراقيين',
    title: 'قروب مُلم للطلاب العراقيين',
    href: 'https://t.me/Molim_Iq',
  },
];

const SPECIAL_COMMUNITY_CHANNELS = [
  {
    title: 'قناة الأكاديمية',
    category: 'أكاديمية مُلم ✨',
    desc: 'دورات وورش عمل وبرامج تدريبية لتأهيلك للتقديم على المنح العالمية.',
    href: 'https://t.me/Molim_Academy',
    icon: GraduationCap,
  },
  {
    title: 'مناقشة الأكاديمية',
    category: 'أكاديمية مُلم ✨',
    desc: 'مساحة النقاش والمتابعة الخاصة ببرامج ودورات أكاديمية مُلم.',
    href: 'https://t.me/+mQuf3YhAQEEyYzk0',
    icon: MessageCircle,
  },
  {
    title: 'قناة قصص المقبولين بالمنح حول العالم 🗺',
    category: 'مُلم | مو مستحيلة 🎓',
    desc: 'قصص وتجارب حقيقية لطلاب قُبلوا في منح دولية متنوعة لتلهمك في رحلتك.',
    href: 'https://t.me/Molim_kg',
    icon: Award,
  },
  {
    title: 'قروب مُلم للغة الإنجليزية',
    category: 'مُلم بالإنجليزية Molim English',
    desc: 'تطوير اللغة الإنجليزية والتحضير لاختبارات القبول والمنح الدولية.',
    href: 'https://t.me/Molim_En',
    icon: BookOpen,
  },
];

export default function CommunityPage() {
  return (
    <div className="min-h-screen pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <Users size={16} />
            <span>دليل مجموعات وقنوات مُلم للمنح الدراسية 📚✨</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            مجتمع مُلم والتليجرام
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            رحلة المنح أسهل عندما لا تخوضها وحدك. اختر القناة أو المجموعة المناسبة لوجهتك الدراسية
            وتابع شروحاتنا وقصص المقبولين حول العالم.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button href="https://t.me/Molim_Grants" external variant="primary" size="lg">
              <Send size={18} />
              <span>قناة المنح الدراسية</span>
            </Button>
            <Button
              href="https://t.me/Molim_Scholarships"
              external
              variant="outline"
              size="lg"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <MessageCircle size={18} />
              <span>قروب المنح الدراسية</span>
            </Button>
            <Button
              href="https://youtube.com/@molim_team"
              external
              variant="outline"
              size="lg"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <Video size={18} />
              <span>قناة اليوتيوب</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 space-y-14">
        {/* بانر التطوع مع فريق مُلم */}
        <section
          aria-label="التطوع مع فريق مُلم"
          className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[#0f1f3d] to-[#1a3a6e] text-white border border-white/10 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/20 text-[#ff8a5c] text-xs font-bold">
              <HeartHandshake size={14} />
              <span>التطوع مع فريق مُلم للمنح الدراسية 🔥</span>
            </span>
            <h2 className="text-xl md:text-2xl font-black m-0">
              التطوع مع فريق مُلم حالياً مفتوح
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed max-w-2xl m-0">
              استغل الفرصة وشارك خبراتك ومهاراتك لإفادة المجتمع الطلابي واحصل على شهادة تطوع معتمدة.
            </p>
          </div>
          <Button href="/molim-apply" variant="primary" size="lg" className="shrink-0">
            <span>اضغط هنا للتسجيل</span>
            <ArrowLeft size={16} />
          </Button>
        </section>

        {/* المنح بشكل عام */}
        <section aria-label="المنح بشكل عام" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Send size={18} />
            </span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                المنح بشكل عام 🗺
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 m-0">
                القناة والقروب الرئيسيان لمتابعة جميع المنح والنقاشات اليومية
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GENERAL_GRANTS_GROUPS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500] hover:-translate-y-0.5 transition-all duration-200 flex items-start justify-between gap-4 no-underline"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ff4500]/10 text-[#ff4500]">
                    {item.badge}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors m-0">
                    {item.title}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
                    {item.desc}
                  </p>
                </div>
                <ArrowUpRight size={18} className="shrink-0 text-slate-400 group-hover:text-[#ff4500] mt-1" />
              </a>
            ))}
          </div>
        </section>

        {/* مجموعات المنح حسب الدولة والمنطقة */}
        <section aria-label="مجموعات المنح حسب الدولة" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Globe2 size={18} />
            </span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                مجموعات المنح حسب الدولة والمنطقة
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 m-0">
                مناقشات متخصصة لمتطلبات كل دولة وبرامجها الدراسية
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COUNTRY_GROUPS.map((group) => (
              <a
                key={group.href}
                href={group.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 no-underline"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl" aria-hidden="true">
                      {group.flag}
                    </span>
                    <ArrowUpRight size={16} className="text-slate-400 group-hover:text-[#ff4500]" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 m-0">
                    {group.category}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors m-0">
                    {group.title}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* مجموعات المنح حسب الجنسية */}
        <section aria-label="مجموعات الطلاب حسب الجنسية" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Users size={18} />
            </span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                مجموعات المنح حسب الجنسية
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 m-0">
                قروبات مخصصة لمتابعة الفرص والمنح المتاحة لطلاب كل دولة
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {NATIONALITY_GROUPS.map((group) => (
              <a
                key={group.href}
                href={group.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 no-underline"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl" aria-hidden="true">
                      {group.flag}
                    </span>
                    <ArrowUpRight size={16} className="text-slate-400 group-hover:text-[#ff4500]" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 m-0">
                    {group.category}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors m-0">
                    {group.title}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* أكاديمية مُلم وقصص المقبولين والمجتمعات المساندة */}
        <section aria-label="أكاديمية مُلم وبرامج المجتمع" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <GraduationCap size={18} />
            </span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                أكاديمية مُلم وقنوات التطوير والتجارب
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 m-0">
                أكاديمية التدريب، قصص المقبولين، واللغة الإنجليزية
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SPECIAL_COMMUNITY_CHANNELS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 no-underline"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4500]/10 text-[#ff4500]">
                        <Icon size={20} />
                      </span>
                      <ArrowUpRight size={16} className="text-slate-400 group-hover:text-[#ff4500]" />
                    </div>
                    <p className="text-[11px] font-bold text-[#ff4500] m-0">{item.category}</p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors m-0">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed m-0">
                      {item.desc}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* فوائد الانضمام للمجتمع */}
        <section>
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold mb-3">
              <Sparkles size={14} />
              <span>لماذا تنضم إلينا؟</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
              فوائد الانضمام لمجتمع مُلم
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              بيئة إيجابية تساعدك على تجاوز عقبات التقديم بثقة ووضوح
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                >
                  <span
                    className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${benefit.bg} ${benefit.color} mb-4`}
                  >
                    <Icon size={24} />
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* حسابات التواصل والدعم الفني */}
        <section className="p-6 md:p-8 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                حساباتنا على منصات التواصل والدعم الفني
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1 m-0">
                تابع مُلم على جميع المنصات أو تواصل مع الدعم الفني مباشرة
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href="https://t.me/molim_ContactBot" external variant="primary" size="sm">
                <Headset size={15} />
                <span>الدعم الفني (@molim_ContactBot)</span>
              </Button>
              <Button href="/contact" variant="outline" size="sm">
                <span>صفحة تواصل معنا</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {SOCIAL_LINKS.map((platform) => (
              <a
                key={platform.id}
                href={platform.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 text-xs font-bold hover:border-[#ff4500] hover:text-[#ff4500] transition-colors no-underline"
              >
                <SocialIcon platform={platform.id} size={16} />
                <span>{platform.name}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
