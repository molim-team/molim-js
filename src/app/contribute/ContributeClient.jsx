'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Mic,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import CustomSelect from '@/components/ui/CustomSelect';

const CONTRIBUTION_TYPES = [
  {
    id: 'guide',
    label: 'اقترح دليلاً',
    shortDesc: 'أدلة المكتبة والشروحات',
    icon: BookOpen,
    heroHeading: 'اقترح دليلاً جديداً لمكتبة مُلِم',
    heroBody:
      'هل تبحث عن دليل أو ملف إرشادي معين ولم تجده في المكتبة؟ شاركنا الفكرة لنعمل على إعداده وإضافته للطلاب.',
    titleLabel: 'عنوان الدليل المقترح',
    titlePlaceholder: 'مثال: دليل كتابة خطاب الحافز للمنح الأوروبية',
    categoryLabel: 'قسم الدليل',
    categories: [
      'أدلة التقديم والمنح',
      'السيرة الذاتية وخطاب النية',
      'اختبارات اللغة والقبول',
      'الحياة الجامعية والسفر',
      'أخرى',
    ],
    detailsLabel: 'ما الذي تود أن يغطيه الدليل؟',
    detailsPlaceholder:
      'اذكر المحاور أو الأسئلة التي تريد أن يجيب عنها الدليل، أو لماذا ترى أنه مهم للطلاب...',
    submitLabel: 'إرسال اقتراح الدليل',
    backHref: '/library',
    backLabel: 'العودة إلى مكتبة مُلِم',
  },
  {
    id: 'major',
    label: 'اقترح تخصصاً',
    shortDesc: 'دليل التخصصات العالمية',
    icon: GraduationCap,
    heroHeading: 'اقترح تخصصاً لدليل التخصصات',
    heroBody:
      'لم تجد التخصص الذي تهتم به في دليل التخصصات؟ اقترحه هنا وسنضيف تفاصيله ومواده ومستقبله المهني.',
    titleLabel: 'اسم التخصص المقترح',
    titlePlaceholder: 'مثال: هندسة الأمن السيبراني / الطب الحيوي',
    categoryLabel: 'المسار الأكاديمي',
    categories: [
      'التقنية والذكاء الاصطناعي',
      'الهندسة والعمارة',
      'الطب والعلوم الصحية',
      'الإدارة والاقتصاد',
      'العلوم الإنسانية والقانون',
      'الفنون والإعلام',
      'مسار آخر',
    ],
    detailsLabel: 'تفاصيل التخصص أو ما تود معرفته عنه',
    detailsPlaceholder:
      'أخبرنا إذا كانت هناك نقاط محددة تهمك حول التخصص (المواد، الجامعات، فرص العمل، التحديات)...',
    submitLabel: 'إرسال اقتراح التخصص',
    backHref: '/majors',
    backLabel: 'العودة إلى دليل التخصصات',
  },
  {
    id: 'workshop',
    label: 'قدّم بثًا أو ورشة',
    shortDesc: 'شارك خبرتك مع الطلاب',
    icon: Mic,
    heroHeading: 'قدّم بثًا مباشرًا أو ورشة عمل مع مُلِم',
    heroBody:
      'إذا كانت لديك خبرة في المنح الدراسية، التقديم الجامعي، أو مهارة تفيد الطلاب، يسعدنا استضافتك لتقديم بث أو ورشة تعليمية.',
    titleLabel: 'عنوان البث أو الورشة المقترحة',
    titlePlaceholder: 'مثال: كيف تجهز ملفك لمنحة الحكومة التركية خطوة بخطوة؟',
    categoryLabel: 'مجال الجلسة',
    categories: [
      'التقديم على المنح الدراسية',
      'اختيار التخصصات والجامعات',
      'كتابة السيرة الذاتية وخطاب النية',
      'المقابلات الشخصية والقبول',
      'المهارات الأكاديمية والبحث العلمي',
      'تطوير مهني وتقني',
    ],
    sessionFormats: ['بث مباشر (Q&A / لقاء تعريفي)', 'ورشة عمل تطبيقية', 'سلسلة أو دورة مصغرة'],
    detailsLabel: 'محاور الجلسة ونبذة مختصرة عنك',
    detailsPlaceholder:
      'عرّفنا بتخصصك أو خبرتك، واذكر أهم المحاور التي ستغطيها في البث أو الورشة والفئة المستهدفة...',
    submitLabel: 'إرسال طلب تقديم البث / الورشة',
    backHref: '/',
    backLabel: 'العودة إلى الرئيسية',
  },
  {
    id: 'story',
    label: 'شارك قصتك',
    shortDesc: 'قصص القبول والمنح',
    icon: Sparkles,
    heroHeading: 'شارك قصة قبولك وتجربتك في المنح',
    heroBody:
      'قصتك قد تكون السبب في تشجيع طالب آخر على بدء رحلته. شاركنا تفاصيل قبولك وتجربتك لننشرها ونلهم بها مجتمع مُلِم.',
    titleLabel: 'اسم المنحة أو الجامعة المقبول فيها',
    titlePlaceholder: 'مثال: منحة الحكومة التركية / جامعة إسطنبول التقنية',
    categoryLabel: 'نوع القبول',
    categories: [
      'منحة دراسية ممولة بالكامل',
      'منحة جزئية',
      'قبول جامعي مباشر',
      'تبادل طلابي / زمالة',
    ],
    detailsLabel: 'احكِ لنا قصتك وتجربتك',
    detailsPlaceholder:
      'كيف بدأت البحث؟ ما التحديات التي واجهتك في التقديم أو اللغة أو الأوراق؟ وكيف تجاوزتها؟',
    submitLabel: 'إرسال قصتي',
    backHref: '/',
    backLabel: 'العودة إلى الرئيسية',
  },
  {
    id: 'general',
    label: 'اقتراح منحة أو فكرة',
    shortDesc: 'منحة، ميزة، أو أي شيء',
    icon: Lightbulb,
    heroHeading: 'عندك اقتراح منحة، ميزة، أو أي فكرة؟',
    heroBody:
      'مُلِم مبادرة تتطور باقتراحاتكم. أرسل لنا رابط منحة تود إضافتها، فكرة لتطوير الموقع، أو أي ملاحظة عامة.',
    titleLabel: 'عنوان الاقتراح',
    titlePlaceholder: 'مثال: إضافة منحة جامعة ... / إضافة فلتر جديد في الموقع',
    categoryLabel: 'نوع الاقتراح',
    categories: [
      'اقتراح منحة دراسية جديدة',
      'فكرة لتطوير الموقع',
      'ملاحظة أو تصحيح معلومة',
      'اقتراح عام / أخرى',
    ],
    detailsLabel: 'تفاصيل الاقتراح',
    detailsPlaceholder: 'اكتب كل التفاصيل أو الملاحظات التي تود إيصالها لفريق مُلِم...',
    submitLabel: 'إرسال الاقتراح',
    backHref: '/scholarships',
    backLabel: 'تصفح المنح الدراسية',
  },
];

const VALID_TYPE_IDS = new Set(CONTRIBUTION_TYPES.map((t) => t.id));

const MOLIM_HELP_OPTIONS = [
  { id: 'yes', label: 'نعم، أفادني مُلِم' },
  { id: 'no', label: 'لا، لم أستفد من مُلِم' },
  { id: 'before_molim', label: 'انقبلت قبل وجود مُلِم' },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  telegram: '',
  title: '',
  category: '',
  details: '',
  link: '',
  sessionFormat: 'بث مباشر (Q&A / لقاء تعريفي)',
  preferredTime: '',
  countryYear: '',
  majorLevel: '',
  molimHelped: '',
  molimHelpDetails: '',
  advice: '',
  allowPublish: true,
  honeypot: '',
};

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff4500] focus:ring-2 focus:ring-[#ff4500]/15 transition-colors';

export default function ContributeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawType = searchParams.get('type');
  const selectedType = VALID_TYPE_IDS.has(rawType) ? rawType : 'guide';

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const activeConfig =
    CONTRIBUTION_TYPES.find((t) => t.id === selectedType) || CONTRIBUTION_TYPES[0];
  const ActiveIcon = activeConfig.icon;
  const resolvedCategory = activeConfig.categories.includes(form.category)
    ? form.category
    : activeConfig.categories[0] || '';

  const handleSelectType = (typeId) => {
    const nextConfig = CONTRIBUTION_TYPES.find((t) => t.id === typeId);
    setSubmitted(false);
    setError('');
    setForm((prev) => ({
      ...prev,
      category: nextConfig?.categories[0] || '',
    }));
    router.replace(`/contribute?type=${typeId}`, { scroll: false });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          ...form,
          category: resolvedCategory,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'تعذر إرسال المشاركة، يرجى المحاولة مرة أخرى.');
        return;
      }

      setSubmitted(true);
    } catch {
      setError('حدث خطأ في الاتصال بالخادم، يرجى المحاولة لاحقاً.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSameType = () => {
    setForm({
      ...INITIAL_FORM,
      category: activeConfig.categories[0] || '',
    });
    setSubmitted(false);
    setError('');
  };

  const isNameRequired = selectedType === 'workshop' || selectedType === 'story';

  return (
    <div className="flex flex-col min-h-screen !pt-0 pb-16">
      {/* Hero */}
      <section className="page-hero px-6 py-12 md:py-14 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-amber-300">
            <Sparkles size={14} />
            <span>مركز الاقتراحات والمساهمات</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white">
            شارك وساهم مع مُلِم
          </h1>
          <p className="text-sm md:text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
            مكان واحد لاقتراح الأدلة والتخصصات والمنح، تقديم البثوث والورش، ومشاركة قصص القبول الملهمة.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 -mt-6 space-y-6">
        {/* Type Selector Cards */}
        <section
          aria-label="اختر نوع المشاركة"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
        >
          {CONTRIBUTION_TYPES.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === selectedType;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectType(item.id)}
                aria-pressed={isActive}
                className={`group text-right p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col gap-2 ${
                  isActive
                    ? 'bg-[#0f1f3d] dark:bg-[#ff4500] text-white border-[#0f1f3d] dark:border-[#ff4500] shadow-md -translate-y-0.5'
                    : 'bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/60 shadow-sm'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'bg-[#ff4500]/10 text-[#ff4500]'
                  }`}
                >
                  <Icon size={18} />
                </span>
                <div>
                  <div className="text-xs sm:text-sm font-black leading-snug">
                    {item.label}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 leading-snug ${
                      isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Main Form Card */}
        <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm p-6 md:p-8">
          {submitted ? (
            <div className="py-8 text-center space-y-5 max-w-lg mx-auto">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 mx-auto">
                <CheckCircle2 size={36} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  وصلتنا مشاركتك بنجاح!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  شكراً لمساهمتك في تطوير مُلِم ({activeConfig.label}). سيراجع فريقنا ما أرسلته، وسنتواصل معك إذا لزم الأمر.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button type="button" variant="primary" size="md" onClick={handleResetSameType}>
                  إرسال مشاركة أخرى
                </Button>
                <Button href={activeConfig.backHref} variant="outline" size="md">
                  {activeConfig.backLabel}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Header inside card */}
              <div className="flex items-start gap-3.5 pb-5 border-b border-slate-100 dark:border-white/10">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] shrink-0">
                  <ActiveIcon size={22} />
                </span>
                <div className="space-y-1">
                  <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                    {activeConfig.heroHeading}
                  </h2>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeConfig.heroBody}
                  </p>
                </div>
              </div>

              {/* Honeypot */}
              <input
                type="text"
                name="honeypot"
                value={form.honeypot}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {/* Workshop Format Pills */}
              {selectedType === 'workshop' && (
                <div className="space-y-2">
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                    نوع الجلسة <span className="text-[#ff4500]">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {activeConfig.sessionFormats.map((fmt) => {
                      const active = form.sessionFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, sessionFormat: fmt }))}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#ff4500] text-white border-[#ff4500]'
                              : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-[#ff4500]/50'
                          }`}
                        >
                          {fmt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Title + Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contribute-title"
                    className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                  >
                    {activeConfig.titleLabel} <span className="text-[#ff4500]">*</span>
                  </label>
                  <input
                    id="contribute-title"
                    name="title"
                    type="text"
                    required
                    value={form.title}
                    onChange={handleChange}
                    placeholder={activeConfig.titlePlaceholder}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contribute-category"
                    className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                  >
                    {activeConfig.categoryLabel}
                  </label>
                  <CustomSelect
                    value={resolvedCategory}
                    onChange={(val) => setForm((prev) => ({ ...prev, category: val }))}
                    options={activeConfig.categories.map((cat) => ({
                      value: cat,
                      label: cat,
                    }))}
                    searchable={activeConfig.categories.length > 7}
                    ariaLabel={activeConfig.categoryLabel}
                    triggerClassName="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-sm"
                  />
                </div>
              </div>

              {/* Story-specific fields */}
              {selectedType === 'story' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contribute-country-year"
                        className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                      >
                        الدولة وسنة القبول <span className="text-[#ff4500]">*</span>
                      </label>
                      <input
                        id="contribute-country-year"
                        name="countryYear"
                        type="text"
                        required
                        value={form.countryYear}
                        onChange={handleChange}
                        placeholder="مثال: تركيا - 2025"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contribute-major-level"
                        className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                      >
                        التخصص والمرحلة الدراسية (اختياري)
                      </label>
                      <input
                        id="contribute-major-level"
                        name="majorLevel"
                        type="text"
                        value={form.majorLevel}
                        onChange={handleChange}
                        placeholder="مثال: بكالوريوس هندسة برمجيات"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {/* Did Molim help? */}
                  <div className="space-y-2.5">
                    <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      هل أفادك مُلِم في شيء؟ <span className="text-[#ff4500]">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {MOLIM_HELP_OPTIONS.map((opt) => {
                        const active = form.molimHelped === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                molimHelped: opt.id,
                                molimHelpDetails:
                                  opt.id === 'yes' ? prev.molimHelpDetails : '',
                              }))
                            }
                            aria-pressed={active}
                            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border text-center transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#ff4500] text-white border-[#ff4500]'
                                : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-[#ff4500]/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {form.molimHelped === 'yes' && (
                      <div className="space-y-1.5 pt-1">
                        <label
                          htmlFor="contribute-molim-help-details"
                          className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                        >
                          إيش الأشياء اللي فادك فيها مُلِم؟ <span className="text-[#ff4500]">*</span>
                        </label>
                        <textarea
                          id="contribute-molim-help-details"
                          name="molimHelpDetails"
                          rows={2}
                          required
                          value={form.molimHelpDetails}
                          onChange={handleChange}
                          placeholder="مثال: عرفت عن المنحة من الموقع، استفدت من دليل خطاب النية، أو استشرت المجتمع في تليجرام..."
                          className={INPUT_CLASS}
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Details */}
              <div className="space-y-1.5">
                <label
                  htmlFor="contribute-details"
                  className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                >
                  {activeConfig.detailsLabel} <span className="text-[#ff4500]">*</span>
                </label>
                <textarea
                  id="contribute-details"
                  name="details"
                  rows={5}
                  required
                  value={form.details}
                  onChange={handleChange}
                  placeholder={activeConfig.detailsPlaceholder}
                  className={INPUT_CLASS}
                />
              </div>

              {/* Story advice */}
              {selectedType === 'story' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="contribute-advice"
                    className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                  >
                    أهم نصيحة تقدمها للطلاب المتقدمين (اختياري)
                  </label>
                  <textarea
                    id="contribute-advice"
                    name="advice"
                    rows={2}
                    value={form.advice}
                    onChange={handleChange}
                    placeholder="رسالة قصيرة تختصر فيها أهم ما تعلمته من تجربتك..."
                    className={INPUT_CLASS}
                  />
                </div>
              )}

              {/* Optional link / Workshop preferred time */}
              {(selectedType === 'workshop' || selectedType === 'general') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contribute-link"
                      className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                    >
                      {selectedType === 'workshop'
                        ? 'رابط أعمال أو جلسات سابقة (اختياري)'
                        : 'رابط مرجعي (اختياري)'}
                    </label>
                    <input
                      id="contribute-link"
                      name="link"
                      type="url"
                      dir="ltr"
                      value={form.link}
                      onChange={handleChange}
                      placeholder="https://..."
                      className={INPUT_CLASS}
                    />
                  </div>

                  {selectedType === 'workshop' && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contribute-time"
                        className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                      >
                        الأوقات المناسبة لك (اختياري)
                      </label>
                      <input
                        id="contribute-time"
                        name="preferredTime"
                        type="text"
                        value={form.preferredTime}
                        onChange={handleChange}
                        placeholder="مثال: الجمعة أو السبت مساءً بتوقيت السعودية"
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Contact Info */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <UserCheck size={15} className="text-[#ff4500]" />
                  <span>
                    {selectedType === 'workshop' || selectedType === 'story'
                      ? 'بيانات التواصل'
                      : 'بياناتك (اختيارية — في حال رغبت أن نتواصل معك عند التنفيذ)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contribute-name"
                      className="block text-xs font-bold text-slate-800 dark:text-slate-100"
                    >
                      {selectedType === 'story' ? 'الاسم أو اللقب' : 'الاسم'}{' '}
                      {isNameRequired && <span className="text-[#ff4500]">*</span>}
                    </label>
                    <input
                      id="contribute-name"
                      name="name"
                      type="text"
                      required={isNameRequired}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="الاسم الكامل أو الأول"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contribute-email"
                      className="block text-xs font-bold text-slate-800 dark:text-slate-100"
                    >
                      البريد الإلكتروني
                    </label>
                    <input
                      id="contribute-email"
                      name="email"
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contribute-telegram"
                      className="block text-xs font-bold text-slate-800 dark:text-slate-100"
                    >
                      حساب التليجرام
                    </label>
                    <input
                      id="contribute-telegram"
                      name="telegram"
                      type="text"
                      dir="ltr"
                      value={form.telegram}
                      onChange={handleChange}
                      placeholder="@username"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Story publish consent */}
              {selectedType === 'story' && (
                <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowPublish"
                    checked={form.allowPublish}
                    onChange={handleChange}
                    className="mt-1 accent-[#ff4500] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    أوافق على نشر قصتي في موقع وحسابات مُلِم لإلهام الطلاب (مع إمكانية مراجعتها أو تنسيقها قبل النشر).
                  </span>
                </label>
              )}

              {/* Error banner */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs sm:text-sm font-medium"
                >
                  <AlertCircle size={17} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <Button type="submit" variant="primary" size="md" disabled={submitting}>
                  <Send size={16} />
                  <span>{submitting ? 'جاري الإرسال...' : activeConfig.submitLabel}</span>
                </Button>
                <Link
                  href="/contact"
                  className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#ff4500] no-underline"
                >
                  أو تواصل معنا مباشرة عبر قنوات الدعم
                </Link>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
