import React from 'react';
import Button from '../../components/ui/Button';
import { SOCIAL_LINKS, SocialIcon } from '../../data/socialLinks';
import {
  Send,
  Video,
  MessageCircle,
  BellRing,
  Award,
  Users,
  Sparkles,
  ArrowLeft,
  HelpCircle,
  HeartHandshake,
  Headset,
  ArrowUpRight,
} from 'lucide-react';

export const metadata = {
  title: 'مجتمع مُلم وقنوات التليجرام الرسمية | مُلم',
  description:
    'القنوات الرسمية لمجتمع مُلم على تيليجرام: قناة فريق مُلم الرئيسية (@Molim_Team) وقناة وقروب مُلم للمنح الدراسية (@Molim_Grants).',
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

const OFFICIAL_TELEGRAM_CHANNELS = [
  {
    title: 'قناة مُلِم للمنح الدراسية',
    handle: '@molim_team',
    desc: 'القناة الرسمية لجميع إعلانات المنح الدراسية الممولة، الأخبار الرسمية، والفرص الجديدة.',
    href: 'https://t.me/molim_team',
    badge: 'قناة المنح الرسمية',
    icon: Send,
  },
  {
    title: 'جروب مُلِم للمنح الدراسية',
    handle: '@molim_grants',
    desc: 'مجموعة المناقشة والاستفسارات لتبادل الخبرات والإجابة على أسئلة التقديم مع الفريق ولمام.',
    href: 'https://t.me/molim_grants',
    badge: 'جروب المناقشة والاستفسارات',
    icon: MessageCircle,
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
            <span>مجتمع مُلم الرسمي على تليجرام 📚✨</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            مجتمع مُلم والتليجرام
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            رحلة المنح أسهل عندما لا تخوضها وحدك. جمعنا كل النقاشات والفرص في قناتين رسميتين فقط
            لتسهيل المتابعة ومنع التشتت.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button href="https://t.me/molim_team" external variant="primary" size="lg">
              <Send size={18} />
              <span>قناة مُلِم للمنح الدراسية</span>
            </Button>
            <Button
              href="https://t.me/molim_grants"
              external
              variant="outline"
              size="lg"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <MessageCircle size={18} />
              <span>جروب مُلِم للمنح الدراسية</span>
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

        {/* القنوات والمجتمع الرسمي على تليجرام (قناتان فقط) */}
        <section aria-label="قنوات مُلم الرسمية على تليجرام" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
              <Send size={18} />
            </span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white m-0">
                مجتمع وقنوات مُلم الرسمية على تليجرام
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 m-0">
                كل ما تحتاجه في مكان واحد: قناة مُلم الرئيسية وقناة/قروب مُلم للمنح الدراسية فقط
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OFFICIAL_TELEGRAM_CHANNELS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#ff4500] hover:-translate-y-0.5 transition-all duration-200 flex items-start justify-between gap-4 no-underline"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
                        <Icon size={16} />
                      </span>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ff4500]/10 text-[#ff4500]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors m-0">
                      {item.title}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
                      {item.desc}
                    </p>
                    <span className="inline-block text-xs font-bold text-[#0088cc]" dir="ltr">
                      {item.handle}
                    </span>
                  </div>
                  <ArrowUpRight size={18} className="shrink-0 text-slate-400 group-hover:text-[#ff4500] mt-1" />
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
