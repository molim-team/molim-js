import React from 'react';
import Link from 'next/link';
import { OFFICIAL_EMAILS } from '../../data/officialEmails';
import {
  ShieldCheck,
  FileText,
  Database,
  Target,
  Bot,
  Cookie,
  Lock,
  Globe2,
  UserCheck,
  RefreshCw,
  Mail,
  ExternalLink,
  ArrowLeft,
  Calendar,
} from 'lucide-react';

export const metadata = {
  title: 'سياسة الخصوصية | مُلِم',
  description:
    'تعرف على سياسة الخصوصية في منصة مُلِم للمنح الدراسية: البيانات التي نجمعها، كيف نستخدمها ونحميها، الخدمات التقنية المستخدمة، وحقوقك الكاملة.',
};

const QUICK_NAV = [
  { label: 'مقدمة', href: '#intro' },
  { label: 'البيانات التي نجمعها', href: '#data-collected' },
  { label: 'كيف نستخدمها', href: '#data-usage' },
  { label: 'الذكاء الاصطناعي والدعم', href: '#ai-support' },
  { label: 'الحماية والأطراف الثالثة', href: '#protection-third-parties' },
  { label: 'حقوقك والتواصل', href: '#rights' },
];

export default function Privacy() {
  const infoEmail =
    OFFICIAL_EMAILS.find((item) => item.id === 'info')?.email || 'info@molim.team';

  return (
    <div className="min-h-screen pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs md:text-sm font-bold border border-white/20">
            <ShieldCheck size={16} />
            <span>الشفافية وحماية بياناتك</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            سياسة الخصوصية
          </h1>
          <p className="text-sm md:text-lg text-white/90 max-w-2xl leading-relaxed">
            نلتزم في مبادرة ومنصة مُلِم بحماية خصوصيتك وبياناتك الشخصية، ونوضح لك هنا بشفافية
            تامة كيفية جمع البيانات واستخدامها وتأمينها.
          </p>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/20 text-white/90 text-xs font-medium border border-white/10">
            <Calendar size={14} />
            <span>آخر تحديث: ديسمبر 2026</span>
          </div>

          {/* تنقل سريع داخل الصفحة */}
          <nav
            aria-label="أقسام سياسة الخصوصية"
            className="flex flex-wrap items-center justify-center gap-2 pt-2"
          >
            {QUICK_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors no-underline"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 space-y-6">
        {/* 1. مقدمة */}
        <section
          id="intro"
          className="scroll-mt-24 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4500]/10 text-[#ff4500] shrink-0">
              <FileText size={20} />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
              مقدمة
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed m-0">
            مرحباً بك في منصة <strong className="text-slate-900 dark:text-white">مُلِم</strong>{' '}
            للمنح الدراسية والفرص التعليمية. نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية
            وعدم استغلالها تجارياً. توضح هذه السياسة أنواع البيانات التي قد نجمعها عند تصفحك
            للمنصة أو استخدامك لحساباتك أو التقديم على خدماتنا التطوعية، وكيفية التعامل معها
            وحمايتها.
          </p>
        </section>

        {/* 2. البيانات التي نجمعها */}
        <section
          id="data-collected"
          className="scroll-mt-24 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
              <Database size={20} />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
              البيانات التي نجمعها
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                1. بيانات الحساب والمفضلة
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
                <li>الاسم الكامل والبريد الإلكتروني</li>
                <li>تاريخ إنشاء الحساب وتفضيلات الإشعارات</li>
                <li>قائمة المنح المحفوظة في المفضلة</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                2. نماذج التطوع والشراكات والدعم
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
                <li>البيانات المقدمة طوعاً في طلبات الانضمام للفريق أو الشراكات</li>
                <li>مثل: رقم الهاتف، الجنسية، بلد الإقامة، المهارات والخبرات</li>
                <li>بيانات الشهادات التطوعية ومعرّف التحقق الرقمي الخاص بها</li>
              </ul>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
            بالإضافة إلى ذلك، تُجمع بيانات استخدام تقنية غير مُعرِّفة للهوية (مثل الصفحات التي
            تزورها، مدة الزيارة، نوع المتصفح، والموقع الجغرافي التقريبي) لأغراض تحسين الأداء
            والإحصائيات.
          </p>
        </section>

        {/* 3. كيف نستخدم بياناتك */}
        <section
          id="data-usage"
          className="scroll-mt-24 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Target size={20} />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
              كيف نستخدم بياناتك
            </h2>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
            <li>توثيق تسجيل الدخول وإدارة حسابك ومنحك المفضلة</li>
            <li>إرسال رسائل تأكيد الحساب أو إعادة تعيين كلمة المرور</li>
            <li>إرسال تنبيهات المنح الجديدة وإشعارات الشهادات للمشتركين</li>
            <li>مراجعة طلبات التطوع والشراكات والتواصل مع المتقدمين</li>
            <li>التحقق من صحة الشهادات التطوعية عبر صفحة التحقق الرسمية</li>
            <li>تحليل إحصائيات الزيارات لتحسين تجربة الاستخدام والمحتوى</li>
          </ul>
        </section>

        {/* 4. المساعد الذكي والدعم الفوري والكوكيز */}
        <section
          id="ai-support"
          className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 shrink-0">
                <Bot size={20} />
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
                المساعد الذكي والدعم المباشر
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
              توفر المنصة مساعداً ذكياً للإجابة عن استفسارات المنح (مدعوم بتقنيات الذكاء الاصطناعي
              من Google)، بالإضافة إلى نافذة الدعم الفني الفوري (Tawk.to). تُعالج رسائلك فقط للرد
              على استفساراتك ومساعدتك.
            </p>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-2.5 m-0">
              تنبيه: يُرجى عدم مشاركة أي بيانات حساسة أو كلمات مرور أو أرقام وثائق رسمية داخل
              محادثات المساعد الذكي.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                <Cookie size={20} />
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
                ملفات الكوكيز و Google Analytics
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
              نستخدم Google Analytics لفهم كيفية تفاعل الزوار مع المنصة عبر بيانات إحصائية عامة،
              كما نستخدم التخزين المحلي في المتصفح لحفظ تفضيلاتك (مثل الوضع الليلي والمفضلة).
            </p>
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ff4500] hover:underline no-underline pt-1"
            >
              <span>إيقاف تتبع Google Analytics</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </section>

        {/* 5. الحماية ومشاركة البيانات مع أطراف ثالثة */}
        <section
          id="protection-third-parties"
          className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4500]/10 text-[#ff4500] shrink-0">
                <Lock size={20} />
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
                كيف نحمي بياناتك
              </h2>
            </div>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
              <li>نستخدم اتصال HTTPS مشفراً لجميع عمليات نقل البيانات</li>
              <li>كلمات المرور مشفرة بالكامل ولا يمكن لأي شخص الاطلاع عليها</li>
              <li>صلاحيات الوصول مقيدة بحيث لا يطلع كل مستخدم إلا على بياناته</li>
              <li>تخزين آمن عبر بنية سحابية موثوقة مع مراجعة دورية للصلاحيات</li>
            </ul>
          </div>

          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 shrink-0">
                <Globe2 size={20} />
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
                مشاركة البيانات والخدمات المساندة
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
              نحن لا نبيع بياناتك ولا نشاركها لأغراض تسويقية أو تجارية. تقتصر المعالجة التقنية على
              المزودين الأساسيين لتشغيل المنصة:
            </p>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
              <li>
                <strong className="text-slate-900 dark:text-white">Google Firebase</strong> —
                للمصادقة وإدارة الحسابات والمفضلة
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Supabase</strong> — لإدارة
                بيانات نظام التطوع والشهادات والتحقق
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Google Analytics & Gemini</strong>{' '}
                — للإحصائيات وتشغيل المساعد الذكي
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Resend & Tawk.to</strong> —
                لإرسال الإشعارات البريدية وتوفير الدعم الفوري
              </li>
            </ul>
          </div>
        </section>

        {/* 6. حقوقك والتواصل + الروابط الخارجية والتحديثات */}
        <section
          id="rights"
          className="scroll-mt-24 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <UserCheck size={20} />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
              حقوقك تجاه بياناتك
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed m-0">
            لك كامل الحق في أي وقت في:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-slate-600 dark:text-slate-300 list-disc pr-5 m-0">
            <li>الاطلاع على البيانات التي نحتفظ بها عنك</li>
            <li>طلب تعديل أو تصحيح بياناتك الشخصية</li>
            <li>طلب حذف حسابك وجميع بياناتك نهائياً</li>
          </ul>

          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ff4500]/10 text-[#ff4500] shrink-0">
                <Mail size={18} />
              </span>
              <div className="text-sm">
                <span className="text-slate-500 dark:text-slate-400 block text-xs">
                  للتواصل بخصوص الخصوصية أو طلبات الحذف والتعديل:
                </span>
                <a
                  href={`mailto:${infoEmail}`}
                  className="font-bold text-[#ff4500] hover:underline no-underline"
                  dir="ltr"
                >
                  {infoEmail}
                </a>
              </div>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e03d00] text-white text-xs sm:text-sm font-bold transition-colors no-underline shrink-0"
            >
              <span>صفحة التواصل والدعم</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
        </section>

        {/* 7. الروابط الخارجية وتحديثات السياسة */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-300 shrink-0">
              <RefreshCw size={20} />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
              الروابط الخارجية وتحديثات السياسة
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">
            تحتوي منصة مُلِم على روابط لمواقع المنح والجامعات والجهات الرسمية الخارجية؛ وتخضع هذه
            المواقع لسياسات الخصوصية الخاصة بها ولا تتحمل مُلِم مسؤولية ممارساتها. كما قد نقوم
            بتحديث هذه السياسة من وقت لآخر لمواكبة تطوير خدماتنا، وسيتم إشعارك بأي تغييرات جوهرية
            عبر الموقع أو البريد الإلكتروني.
          </p>
        </section>
      </div>
    </div>
  );
}
