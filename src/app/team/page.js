import React from 'react';
import Button from '../../components/ui/Button';
import { TEAM_DEPARTMENTS } from '../../data/teamData';
import {
  Users,
  HeartHandshake,
  SearchCheck,
  Code2,
  Video,
  Palette,
  Sparkles,
  ArrowLeft,
  UserCheck,
  MapPin,
} from 'lucide-react';

export const metadata = {
  title: 'فريق مُلم التطوعي | مُلم',
  description:
    'تعرف على فريق مُلم التطوعي بالكامل (100% Volunteer-driven) وأقسامه: البحث والمنح، التقنية والتطوير، المحتوى واليوتيوب، التصميم، والدعم الطلابي.',
};

const ICON_MAP = {
  SearchCheck,
  Code2,
  Video,
  Palette,
  HeartHandshake,
};

export default function TeamPage() {
  const totalMembers = TEAM_DEPARTMENTS.reduce((sum, dept) => sum + dept.members.length, 0);

  return (
    <div className="min-h-screen pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <HeartHandshake size={16} />
            <span>100% مبادرة تطوعية بالكامل — Volunteer-Driven</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            فريق مُلم التطوعي
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            خلف كل منحة موثوقة وشرح مرئي وأداة ذكية على منصة مُلم، يقف شباب وشابات متطوعون
            يؤمنون بأن مشاركة الفرصة تصنع مستقبلاً.
          </p>
          <div className="pt-2">
            <Button href="/molim-apply" variant="primary" size="lg">
              <span>انضم لفريقنا التطوعي</span>
              <ArrowLeft size={18} />
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 space-y-12">
        {/* Highlight Banner */}
        <section className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#ff4500]">
              <Sparkles size={15} />
              <span>لماذا نتطوع في مُلم؟</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
              عمل جماعي عن بُعد بشغف حقيقي لخدمة الطلاب
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              يعمل فريق مُلم بنظام تطوعي مرن عن بُعد عبر خمسة أقسام متكاملة، مع توثيق ساعات التطوع
              وإصدار شهادات تطوع رسمية للأعضاء الفاعلين.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 text-center">
              <div className="text-2xl font-black text-[#ff4500]">100%</div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">
                فريق تطوعي
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 text-center">
              <div className="text-2xl font-black text-[#1a3a6e] dark:text-sky-400">
                {TEAM_DEPARTMENTS.length} أقسام
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">
                {totalMembers}+ متطوع نشط
              </div>
            </div>
          </div>
        </section>

        {/* الأقسام وبطاقات الأعضاء */}
        <div className="space-y-12">
          {TEAM_DEPARTMENTS.map((dept) => {
            const DeptIcon = ICON_MAP[dept.iconName] || Users;
            return (
              <section key={dept.id} id={dept.id} className="scroll-mt-24 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${dept.accentBg} ${dept.accent}`}
                    >
                      <DeptIcon size={24} />
                    </span>
                    <div>
                      <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                        قسم {dept.title}
                      </h2>
                      <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300">
                        {dept.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                    {dept.members.length} أعضاء
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {dept.members.map((member, idx) => (
                    <article
                      key={`${dept.id}-${idx}`}
                      className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-[#ff4500]/40 transition-all duration-200 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex items-center justify-center w-11 h-11 rounded-full ${dept.accentBg} ${dept.accent} shrink-0`}
                            >
                              <UserCheck size={20} />
                            </span>
                            <div>
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                {member.name}
                              </h3>
                              <p className="text-xs font-semibold text-[#ff4500]">{member.role}</p>
                            </div>
                          </div>
                          {member.badge && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 shrink-0">
                              {member.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {member.bio}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin size={13} />
                        <span>{member.country}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* دعوة للانضمام للفريق */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <HeartHandshake size={15} />
              <span>باب التطوع مفتوح</span>
            </span>
            <h2 className="text-2xl font-black">هل ترغب في ترك أثر معنا؟</h2>
            <p className="text-sm md:text-base text-slate-200 max-w-xl">
              سواء كانت خبرتك في البحث، البرمجة، التصميم، صناعة المحتوى، أو مساعدة الطلاب — مكانك
              محجوز في فريق مُلم التطوعي.
            </p>
          </div>
          <div className="shrink-0">
            <Button href="/molim-apply" variant="primary" size="lg">
              <span>قدّم على التطوع الآن</span>
              <ArrowLeft size={18} />
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
