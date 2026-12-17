'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Building2,
  Check,
  Clock,
  Globe2,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Megaphone,
  Mic,
  PenLine,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import PhoneCountrySelect from '../molim-apply/PhoneCountrySelect';
import { COUNTRIES } from '../molim-apply/countries';
import Button from '../../components/ui/Button';
import CustomSelect from '@/components/ui/CustomSelect';

const T = {
  heroEyebrow: 'برنامج سفراء مُلِم · مثّل المبادرة في بلدك ومجتمعك',
  heroTitle: 'سفراء مُلِم',
  heroLead:
    'سفراء مُلِم هم حلقة الوصل بين المبادرة والطلاب في مختلف الدول والمدن، سواء كنت طالبًا في المرحلة الثانوية أو الجامعية أو خريجًا. إذا كان لديك شغف بمساعدة الطلاب، وتستطيع التعريف بمُلِم والمنح الدراسية في محيطك أو مدرستك أو جامعتك أو عبر الفعاليات والمنصات، فمكانك معنا.',
  ctaStart: 'سجّل كسفير الآن',
  ctaVolunteer: 'تطوّع في الأقسام عن بُعد',
  statTracks: 'مسارات للسفارة',
  statReach: 'حضوري + رقمي',
  statImpact: 'شهادة وخبرة قيادية',
  introTitle: 'قبل أن تبدأ التقديم',
  intro1a: 'البرنامج مفتوح للجميع دون اشتراط مرحلة دراسية محددة.',
  intro1b: 'يمكنك تمثيل مُلِم في مدرستك أو جامعتك أو مدينتك أو عبر الأنشطة الشبابية والمنصات الرقمية.',
  intro2a: 'وضّح لنا',
  intro2b: 'أين وكيف تستطيع التقديم',
  intro2c:
    'بشكل محدد: الأماكن أو الفئات أو المنصات التي يمكنك الوصول إليها، وما خطتك لإيصال فرص مُلِم للطلاب.',
  intro3:
    'التنسيق مع السفراء يتم عبر تليجرام، لذا تأكد من كتابة اسم مستخدم تليجرام صحيح والاشتراك في القناة.',
  step: 'الخطوة',
  sec1: 'البيانات الشخصية',
  sec1Desc: 'بياناتك الأساسية للتواصل معك ومتابعة طلبك.',
  fullName: 'الاسم الثلاثي',
  fullNameHint: 'اكتب الاسم كما في الهوية أو جواز السفر.',
  email: 'البريد الإلكتروني',
  emailHint: 'سيُستخدم لإرسال نتيجة القبول والتواصل الرسمي معك.',
  phone: 'رقم الهاتف',
  phoneHint: 'اختر رمز الدولة أولًا، ثم اكتب رقم الهاتف دون رمز الدولة.',
  nationality: 'الجنسية',
  nationalityPlaceholder: 'مثال: سعودي',
  sec2: 'الدولة والموقع والوضع الدراسي',
  sec2Desc: 'حدد الدولة والمدينة التي تتواجد فيها ووضعك الدراسي أو المهني الحالي.',
  country: 'اسم الدولة',
  countryPlaceholder: 'مثال: السعودية، مصر، الأردن، تركيا...',
  city: 'المدينة',
  cityPlaceholder: 'مثال: الرياض، القاهرة، عمّان...',
  institution: 'المدرسة / الجامعة / الجهة التعليمية (اختياري)',
  institutionHint: 'إن كنت طالبًا في مدرسة أو جامعة أو تنتمي لجهة تعليمية اكتب اسمها هنا.',
  institutionPlaceholder: 'مثال: ثانوية الملك عبدالعزيز، جامعة الملك سعود...',
  major: 'المسار الدراسي أو التخصص (اختياري)',
  majorPlaceholder: 'مثال: علمي، أدبي، هندسة برمجيات، طب...',
  academicLevel: 'المرحلة الدراسية / الوضع الحالي',
  sec3: 'مسار السفارة وأماكن التقديم',
  sec3Desc: 'اختر المسار الأقرب لدورك، وحدد الأماكن التي تستطيع تقديم مُلِم فيها.',
  trackLabel: 'اختر مسار السفارة',
  venuesLabel: 'الأماكن التي تقدر تقدم وتعرّف بمُلِم فيها',
  venuesHint: 'يمكنك اختيار أكثر من مكان يناسب وضعك وإمكانياتك.',
  venueDetails: 'تفاصيل إضافية عن المكان أو الجهات المتاحة',
  venueDetailsHint:
    'اختياري: اذكر أسماء المدارس أو الأندية الطلابية أو المراكز أو الفعاليات التي يمكنك التنسيق معها.',
  venueDetailsPlaceholder:
    'مثال: أستطيع التنسيق مع إدارة مدرستي أو نادي طلابي أو تقديم جلسات تعريفية أونلاين لطلاب بلدي...',
  sec4: 'المهارات والقدرات',
  sec4Desc: 'اختر حتى',
  sec4Desc2: 'مهارات تتقنها وتساعدك في دورك كسفير.',
  selected: 'تم اختيار',
  of: 'من',
  sec5: 'خبراتك وخطتك كسفير',
  sec5Desc: 'هذا الجزء هو الأهم في تقييم طلبك، شاركنا رؤيتك بوضوح.',
  experience: 'هل لديك خبرات في التطوع أو الأنشطة الطلابية أو تنظيم الفعاليات؟',
  experienceHint: 'اذكر مشاركتك في أنشطة مدرسية أو أندية طلابية أو مبادرات أو أي نشاط مجتمعي.',
  previous: 'هل سبق لك العمل ضمن فريق تطوعي أو قيادة مبادرة طلابية؟',
  choose: 'اختر...',
  yes: 'نعم',
  no: 'لا',
  reason: 'لماذا تريد أن تكون سفيرًا لمُلِم؟ وما خطتك لتعريف الطلاب بالمبادرة؟',
  reasonHint:
    'حدّثنا عن دافعك، وكيف ستصل للطلاب في بلدك أو محيطك خلال الأشهر الأولى.',
  reasonWarn: 'تجنّب الإجابات العامة أو المختصرة جدًا. اكتب 40 حرفًا على الأقل.',
  reasonPlaceholder:
    'مثال: أرغب بتمثيل مُلِم في بلدي لأن كثيرًا من الطلاب يواجهون صعوبة في الوصول للمنح الموثوقة، وأخطط لـ...',
  sec6: 'التفرغ والتواصل',
  sec6Desc: 'حدد وقتك الأسبوعي وبيانات التواصل عبر تليجرام.',
  hours: 'كم وقت تستطيع تخصيصه أسبوعيًا لنشاط السفارة؟',
  telegram: 'اسم المستخدم لحساب التليجرام',
  telegramHint: 'التواصل والتنسيق مع فريق السفراء يتم عبر تليجرام.',
  telegramExample: 'مثال: @molim_user',
  check1: 'اشتركت في',
  check2: 'قناة مُلِم على تليجرام',
  check3: 'وأؤكد أن حسابي يعمل.',
  social: 'رابط حساباتك على السوشيال ميديا',
  socialHint: 'اختياري (LinkedIn / X / Instagram / YouTube).',
  notes: 'ملاحظات أو أفكار إضافية',
  channelBadge: 'قناة مُلِم على تليجرام',
  channelTitle: 'اشتركوا في القناة قبل إرسال الطلب',
  channelDesc:
    'كل إعلانات المنح والفرص وتحديثات برنامج السفراء تُنشر أولًا على قناة مُلِم.',
  channelBtn: 'افتح القناة واشترك',
  submit: 'إرسال طلب الانضمام للسفراء',
  submitting: 'جاري الإرسال...',
  submitNote: 'بإرسال الطلب، أنت توافق على تمثيل مُلِم بمهنية والالتزام بسياسات المبادرة.',
  successTitle: 'وصلنا طلبك للانضمام إلى سفراء مُلِم',
  successDesc:
    'شكرًا لاهتمامك بتمثيل مُلِم في بلدك ومجتمعك. سيراجع فريقنا طلبك ويتواصل معك عبر البريد الإلكتروني أو تليجرام قريبًا.',
  successAbout: 'تعرّف على قصة مُلِم',
  successScholarships: 'استكشف المنح المفتوحة',
};

const TRACKS = [
  {
    id: 'campus',
    title: 'سفير مدرسي وجامعي',
    desc: 'تمثيل مُلِم في مدرستك أو جامعتك والتنسيق مع الأندية الطلابية',
    icon: GraduationCap,
  },
  {
    id: 'community',
    title: 'سفير مجتمعي ومحلي',
    desc: 'نشر الفرص في مدينتك والمراكز الشبابية والمبادرات المحلية',
    icon: MapPin,
  },
  {
    id: 'events',
    title: 'سفير فعاليات وورش',
    desc: 'تقديم جلسات تعريفية وحضور المعارض والمؤتمرات',
    icon: Mic,
  },
  {
    id: 'digital',
    title: 'سفير رقمي وإعلامي',
    desc: 'صناعة محتوى تعريفي وتوجيه الطلاب في بلدك عبر المنصات',
    icon: Megaphone,
  },
];

const VENUES = [
  'داخل المدرسة الثانوية',
  'داخل الحرم الجامعي',
  'الأندية والجمعيات الطلابية',
  'المراكز الشبابية والثقافية',
  'المؤتمرات والمعارض التعليمية',
  'لقاءات وورش أونلاين',
  'مجموعات وقنوات طلابية',
];

const SKILL_GROUPS = [
  {
    id: 'communication',
    title: 'التواصل والتمثيل',
    icon: Mic,
    skills: [
      'الإلقاء والتقديم',
      'التواصل وبناء العلاقات',
      'الإرشاد والتوجيه الطلابي',
      'إدارة الحوارات واللقاءات',
    ],
  },
  {
    id: 'organization',
    title: 'التنظيم والقيادة',
    icon: Building2,
    skills: [
      'تنظيم الفعاليات',
      'القيادة وإدارة الفرق',
      'التنسيق مع الجهات والمؤسسات',
      'التخطيط وإدارة الوقت',
    ],
  },
  {
    id: 'media',
    title: 'المحتوى والإعلام',
    icon: Sparkles,
    skills: [
      'صناعة المحتوى',
      'التسويق المجتمعي والرقمي',
      'التصوير والمونتاج',
      'التصميم الجرافيكي',
      'الكتابة الإبداعية',
    ],
  },
];

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.skills);

const ACADEMIC_LEVELS = [
  'طالب ثانوي',
  'طالب جامعي (بكالوريوس)',
  'دراسات عليا (ماجستير / دكتوراه)',
  'خريج',
  'أخرى',
];

const WEEKLY_HOURS = [
  '2-4 ساعات',
  '4-6 ساعات',
  '6-8 ساعات',
  'أكثر من 8 ساعات',
];

const MAX_SKILLS = 5;
const REQUEST_TIMEOUT_MS = 20000;
const CHANNEL_URL = 'https://t.me/Molim_Team';

function normalizeTelegram(raw) {
  const clean = String(raw || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^t\.me\//i, '')
    .replace(/^@/, '');
  return clean ? `@${clean}` : '';
}

function isValidTelegram(raw) {
  const clean = String(raw || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^t\.me\//i, '')
    .replace(/^@/, '');
  return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(clean);
}

export default function AmbassadorsPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    phoneCountry: '',
    nationality: '',
    country: '',
    city: '',
    institution: '',
    major: '',
    academicLevel: '',
    representationTrack: '',
    presentationVenues: [],
    venueDetails: '',
    skills: [],
    experience: '',
    previousVolunteering: '',
    reasonToJoin: '',
    weeklyHours: '',
    telegramLink: '',
    subscribedChannel: false,
    socialLinks: '',
    notes: '',
    honeypot: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    if (type === 'checkbox') {
      if (name === 'skills') {
        const current = formData.skills;
        if (checked && current.length >= MAX_SKILLS) return;
        setFormData((previous) => ({
          ...previous,
          skills: checked
            ? [...previous.skills, value]
            : previous.skills.filter((skill) => skill !== value),
        }));
        setFieldErrors((previous) => ({ ...previous, skills: '' }));
        return;
      }

      if (name === 'presentationVenues') {
        setFormData((previous) => ({
          ...previous,
          presentationVenues: checked
            ? [...previous.presentationVenues, value]
            : previous.presentationVenues.filter((venue) => venue !== value),
        }));
        setFieldErrors((previous) => ({ ...previous, presentationVenues: '' }));
        return;
      }

      setFormData((previous) => ({ ...previous, [name]: checked }));
      if (name === 'subscribedChannel') {
        setFieldErrors((previous) => ({ ...previous, subscribedChannel: '' }));
      }
      return;
    }

    setFormData((previous) => ({ ...previous, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((previous) => ({ ...previous, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    const selectedCountry = COUNTRIES.find((c) => c.code === formData.phoneCountry);
    const phoneDigits = formData.phone.replace(/[\s\-()]/g, '');

    if (!selectedCountry) {
      errors.phone = 'اختر رمز الدولة أولًا.';
    } else if (!/^\d{6,15}$/.test(phoneDigits)) {
      errors.phone = 'اكتب رقم هاتف صحيحًا (من 6 إلى 15 رقمًا) دون رمز الدولة.';
    }

    if (!formData.representationTrack) {
      errors.representationTrack = 'اختر مسار السفارة الذي يناسبك.';
    }

    if (formData.presentationVenues.length === 0) {
      errors.presentationVenues = 'اختر مكانًا واحدًا على الأقل تستطيع التقديم فيه.';
    }

    if (formData.skills.length === 0) {
      errors.skills = 'اختر مهارة واحدة على الأقل من القائمة.';
    }

    if (formData.reasonToJoin.trim().length < 40) {
      errors.reasonToJoin = 'اكتب دافعك وخطتك بوضوح (40 حرفًا على الأقل).';
    }

    if (!isValidTelegram(formData.telegramLink)) {
      errors.telegramLink = 'اكتب اسم مستخدم تليجرام صحيحًا، مثل: @molim_user';
    }

    if (!formData.subscribedChannel) {
      errors.subscribedChannel = 'يجب تأكيد الاشتراك في قناة مُلِم على تليجرام.';
    }

    return errors;
  };

  const attemptSubmit = async (payload) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let res;
    try {
      res = await fetch('/api/ambassadors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      return {
        ok: false,
        retryable: true,
        message:
          err.name === 'AbortError'
            ? 'استغرق الطلب وقتًا طويلًا.'
            : 'تعذر الاتصال بالخادم.',
      };
    }
    clearTimeout(timeoutId);

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (res.ok) return { ok: true };

    return {
      ok: false,
      retryable: res.status >= 500,
      message: (data && data.error) || 'حدث خطأ أثناء إرسال الطلب.',
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitStatus(null);
    setErrorMessage('');

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      window.setTimeout(() => {
        const firstError = document.querySelector('[data-field-error="true"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const selectedCountry = COUNTRIES.find((c) => c.code === formData.phoneCountry);
    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.replace(/[\s\-()]/g, ''),
      countryCode: selectedCountry ? selectedCountry.dial : '',
      nationality: formData.nationality.trim(),
      country: formData.country.trim(),
      city: formData.city.trim(),
      institution: formData.institution.trim(),
      major: formData.major.trim(),
      academicLevel: formData.academicLevel,
      representationTrack: formData.representationTrack,
      presentationVenues: formData.presentationVenues,
      venueDetails: formData.venueDetails.trim(),
      skills: formData.skills,
      experience: formData.experience.trim(),
      previousVolunteering: formData.previousVolunteering,
      reasonToJoin: formData.reasonToJoin.trim(),
      weeklyHours: formData.weeklyHours,
      telegramLink: normalizeTelegram(formData.telegramLink),
      subscribedChannel: formData.subscribedChannel,
      socialLinks: formData.socialLinks.trim(),
      notes: formData.notes.trim(),
      honeypot: formData.honeypot,
    };

    let lastResult = null;
    try {
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        lastResult = await attemptSubmit(payload);
        if (lastResult.ok || !lastResult.retryable) break;
        await new Promise((resolve) => setTimeout(resolve, 1200));
      }

      if (lastResult.ok) {
        setSubmitStatus('success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSubmitStatus('error');
        setErrorMessage(lastResult.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToForm = (event) => {
    event.preventDefault();
    const element = document.getElementById('ambassador-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (submitStatus === 'success') {
    return (
      <div className="vo-page" dir="rtl">
        <div className="vo-container vo-success-wrap">
          <div className="vo-success">
            <div className="vo-success__icon" aria-hidden="true">
              <BadgeCheck size={34} strokeWidth={2} />
            </div>
            <h1 className="vo-success__title">{T.successTitle}</h1>
            <p className="vo-success__desc">{T.successDesc}</p>
            <div className="vo-success__actions">
              <Button href="/about" variant="primary" size="md">
                {T.successAbout}
              </Button>
              <Button href="/scholarships" variant="outline" size="md">
                {T.successScholarships}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="vo-page" dir="rtl">
      {/* ===== الهيرو ===== */}
      <section className="vo-hero" aria-labelledby="ambassadors-title">
        <div className="vo-hero__glow vo-hero__glow--start" aria-hidden="true" />
        <div className="vo-hero__glow vo-hero__glow--end" aria-hidden="true" />

        <div className="vo-hero__inner">
          <span className="vo-hero__eyebrow">
            <Globe2 size={14} aria-hidden="true" />
            {T.heroEyebrow}
          </span>

          <h1 id="ambassadors-title" className="vo-hero__title">
            {T.heroTitle}
          </h1>

          <p className="vo-hero__subtitle">{T.heroLead}</p>

          <div className="vo-hero__actions">
            <Button href="#ambassador-form" variant="primary" size="md" onClick={scrollToForm}>
              <Send size={16} />
              {T.ctaStart}
            </Button>
            <Button href="/molim-apply" variant="outline" size="md">
              <Users size={16} />
              {T.ctaVolunteer}
            </Button>
          </div>

          <div className="vo-hero__stats">
            <div className="vo-stat">
              <strong>4</strong>
              <span>{T.statTracks}</span>
            </div>
            <div className="vo-stat">
              <strong>ميداني + رقمي</strong>
              <span>{T.statReach}</span>
            </div>
            <div className="vo-stat">
              <strong>معتمد</strong>
              <span>{T.statImpact}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="vo-container">
        {/* ===== قبل أن تبدأ ===== */}
        <div className="vo-notice">
          <div className="vo-notice__title">
            <HeartHandshake size={18} aria-hidden="true" />
            {T.introTitle}
          </div>
          <ul>
            <li>
              <strong>{T.intro1a}</strong> {T.intro1b}
            </li>
            <li>
              {T.intro2a} <strong>{T.intro2b}</strong> {T.intro2c}
            </li>
            <li>{T.intro3}</li>
          </ul>
        </div>

        {/* ===== النموذج ===== */}
        <form onSubmit={handleSubmit} id="ambassador-form" className="scroll-mt-24">
          <input
            type="text"
            name="honeypot"
            className="honeypot-field"
            autoComplete="off"
            tabIndex="-1"
            value={formData.honeypot}
            onChange={handleChange}
          />

          <div className="vo-stack">
            {/* ===== 1. البيانات الشخصية ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Users size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 1</span>
                  <h2 className="vo-head__title">{T.sec1}</h2>
                  <p className="vo-head__desc">{T.sec1Desc}</p>
                </div>
              </div>

              <label className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.fullName}
                </span>
                <span className="vo-hint">{T.fullNameHint}</span>
                <input
                  type="text"
                  name="fullName"
                  required
                  className="vo-input"
                  value={formData.fullName}
                  onChange={handleChange}
                  maxLength="200"
                  autoComplete="name"
                />
              </label>

              <label className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.email}
                </span>
                <span className="vo-hint">{T.emailHint}</span>
                <input
                  type="email"
                  name="email"
                  required
                  className="vo-input"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength="200"
                  autoComplete="email"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  placeholder="name@example.com"
                />
              </label>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.phone}
                </span>
                <span className="vo-hint">{T.phoneHint}</span>
                <div className="vo-phone-row">
                  <PhoneCountrySelect
                    value={formData.phoneCountry}
                    onChange={(code) => {
                      setFormData((previous) => ({ ...previous, phoneCountry: code }));
                      setFieldErrors((previous) => ({ ...previous, phone: '' }));
                    }}
                    invalid={Boolean(fieldErrors.phone)}
                  />
                  <input
                    type="tel"
                    name="phone"
                    required
                    className={`vo-input ${fieldErrors.phone ? 'is-invalid' : ''}`}
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength="25"
                    autoComplete="tel-national"
                    inputMode="tel"
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                    placeholder="5X XXX XXXX"
                  />
                </div>
                {fieldErrors.phone && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.phone}
                  </span>
                )}
              </div>

              <label className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.nationality}
                </span>
                <input
                  type="text"
                  name="nationality"
                  required
                  className="vo-input"
                  value={formData.nationality}
                  onChange={handleChange}
                  maxLength="100"
                  placeholder={T.nationalityPlaceholder}
                />
              </label>
            </section>

            {/* ===== 2. الدولة والجامعة والموقع ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Globe2 size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 2</span>
                  <h2 className="vo-head__title">{T.sec2}</h2>
                  <p className="vo-head__desc">{T.sec2Desc}</p>
                </div>
              </div>

              <div className="vo-grid-2">
                <label className="vo-field">
                  <span className="vo-field__label">
                    <span className="vo-req">*</span> {T.country}
                  </span>
                  <input
                    type="text"
                    name="country"
                    required
                    className="vo-input"
                    value={formData.country}
                    onChange={handleChange}
                    maxLength="100"
                    placeholder={T.countryPlaceholder}
                  />
                </label>

                <label className="vo-field">
                  <span className="vo-field__label">
                    <span className="vo-req">*</span> {T.city}
                  </span>
                  <input
                    type="text"
                    name="city"
                    required
                    className="vo-input"
                    value={formData.city}
                    onChange={handleChange}
                    maxLength="100"
                    placeholder={T.cityPlaceholder}
                  />
                </label>
              </div>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.academicLevel}
                </span>
                <CustomSelect
                  value={formData.academicLevel}
                  onChange={(val) => setFormData((prev) => ({ ...prev, academicLevel: val }))}
                  options={ACADEMIC_LEVELS.map((level) => ({ value: level, label: level }))}
                  placeholder={T.choose}
                  searchable={false}
                  ariaLabel={T.academicLevel}
                  triggerClassName="vo-input"
                />
              </div>

              <div className="vo-grid-2">
                <label className="vo-field">
                  <span className="vo-field__label">{T.institution}</span>
                  <span className="vo-hint">{T.institutionHint}</span>
                  <input
                    type="text"
                    name="institution"
                    className="vo-input"
                    value={formData.institution}
                    onChange={handleChange}
                    maxLength="200"
                    placeholder={T.institutionPlaceholder}
                  />
                </label>

                <label className="vo-field">
                  <span className="vo-field__label">{T.major}</span>
                  <input
                    type="text"
                    name="major"
                    className="vo-input"
                    value={formData.major}
                    onChange={handleChange}
                    maxLength="150"
                    placeholder={T.majorPlaceholder}
                  />
                </label>
              </div>
            </section>

            {/* ===== 3. مسار السفارة وأماكن التقديم ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <MapPin size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 3</span>
                  <h2 className="vo-head__title">{T.sec3}</h2>
                  <p className="vo-head__desc">{T.sec3Desc}</p>
                </div>
              </div>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.trackLabel}
                </span>
                <div className="vo-dept-grid">
                  {TRACKS.map((track) => {
                    const Icon = track.icon;
                    const isSelected = formData.representationTrack === track.title;
                    return (
                      <label
                        key={track.id}
                        className={`vo-dept ${isSelected ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="representationTrack"
                          value={track.title}
                          checked={isSelected}
                          onChange={handleChange}
                          required
                          className="vo-dept__radio"
                        />
                        <span className="vo-dept__icon" aria-hidden="true">
                          <Icon size={17} />
                        </span>
                        <span className="vo-dept__copy">
                          <strong>{track.title}</strong>
                          <small>{track.desc}</small>
                        </span>
                        <span className="vo-dept__check" aria-hidden="true">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      </label>
                    );
                  })}
                </div>
                {fieldErrors.representationTrack && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.representationTrack}
                  </span>
                )}
              </div>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.venuesLabel}
                </span>
                <span className="vo-hint">{T.venuesHint}</span>
                <div className="vo-pills">
                  {VENUES.map((venue, index) => {
                    const checked = formData.presentationVenues.includes(venue);
                    return (
                      <div key={venue} className="vo-pill-wrap">
                        <input
                          type="checkbox"
                          id={`venue-${index}`}
                          name="presentationVenues"
                          value={venue}
                          className="vo-pill-checkbox"
                          onChange={handleChange}
                          checked={checked}
                        />
                        <label htmlFor={`venue-${index}`} className="vo-pill">
                          {venue}
                        </label>
                      </div>
                    );
                  })}
                </div>
                {fieldErrors.presentationVenues && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.presentationVenues}
                  </span>
                )}
              </div>

              <label className="vo-field">
                <span className="vo-field__label">{T.venueDetails}</span>
                <span className="vo-hint">{T.venueDetailsHint}</span>
                <textarea
                  name="venueDetails"
                  className="vo-input vo-textarea vo-textarea--sm"
                  value={formData.venueDetails}
                  onChange={handleChange}
                  maxLength="1500"
                  placeholder={T.venueDetailsPlaceholder}
                />
              </label>
            </section>

            {/* ===== 4. المهارات ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Sparkles size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 4</span>
                  <h2 className="vo-head__title">{T.sec4}</h2>
                  <p className="vo-head__desc">
                    {T.sec4Desc} {MAX_SKILLS} {T.sec4Desc2}
                  </p>
                </div>
              </div>

              <div className="vo-skill-groups">
                {SKILL_GROUPS.map((group) => {
                  const GroupIcon = group.icon;
                  return (
                    <div className="vo-skill-group" key={group.id}>
                      <div className="vo-skill-group__title">
                        <GroupIcon size={14} aria-hidden="true" />
                        {group.title}
                      </div>
                      <div className="vo-pills">
                        {group.skills.map((skill) => {
                          const index = ALL_SKILLS.indexOf(skill);
                          const checked = formData.skills.includes(skill);
                          const disabled = !checked && formData.skills.length >= MAX_SKILLS;
                          return (
                            <div key={skill} className="vo-pill-wrap">
                              <input
                                type="checkbox"
                                id={`amb-skill-${index}`}
                                name="skills"
                                value={skill}
                                className="vo-pill-checkbox"
                                onChange={handleChange}
                                checked={checked}
                                disabled={disabled}
                              />
                              <label
                                htmlFor={`amb-skill-${index}`}
                                className={`vo-pill ${disabled ? 'is-disabled' : ''}`}
                              >
                                {skill}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="vo-count">
                <Check size={13} aria-hidden="true" />
                <span>
                  {T.selected} {formData.skills.length} {T.of} {MAX_SKILLS}
                </span>
              </div>
              {fieldErrors.skills && (
                <span className="vo-error" data-field-error="true">
                  {fieldErrors.skills}
                </span>
              )}
            </section>

            {/* ===== 5. عنك وخطتك كسفير ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <PenLine size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 5</span>
                  <h2 className="vo-head__title">{T.sec5}</h2>
                  <p className="vo-head__desc">{T.sec5Desc}</p>
                </div>
              </div>

              <label className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.experience}
                </span>
                <span className="vo-hint">{T.experienceHint}</span>
                <textarea
                  name="experience"
                  required
                  className="vo-input vo-textarea"
                  value={formData.experience}
                  onChange={handleChange}
                  maxLength="2000"
                  minLength="10"
                />
              </label>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.previous}
                </span>
                <CustomSelect
                  value={formData.previousVolunteering}
                  onChange={(val) => setFormData((prev) => ({ ...prev, previousVolunteering: val }))}
                  options={[
                    { value: 'نعم', label: T.yes },
                    { value: 'لا', label: T.no },
                  ]}
                  placeholder={T.choose}
                  searchable={false}
                  ariaLabel={T.previous}
                  triggerClassName="vo-input"
                />
              </div>

              <div className="vo-field">
                <label className="vo-field__label" htmlFor="reasonToJoin">
                  <span className="vo-req">*</span> {T.reason}
                </label>
                <span className="vo-hint">{T.reasonHint}</span>
                <div className="vo-warning">
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>{T.reasonWarn}</span>
                </div>
                <textarea
                  id="reasonToJoin"
                  name="reasonToJoin"
                  required
                  className="vo-input vo-textarea"
                  value={formData.reasonToJoin}
                  onChange={handleChange}
                  maxLength="2000"
                  minLength="40"
                  placeholder={T.reasonPlaceholder}
                />
                {fieldErrors.reasonToJoin && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.reasonToJoin}
                  </span>
                )}
              </div>
            </section>

            {/* ===== 6. التفرغ والتواصل ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Clock size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 6</span>
                  <h2 className="vo-head__title">{T.sec6}</h2>
                  <p className="vo-head__desc">{T.sec6Desc}</p>
                </div>
              </div>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.hours}
                </span>
                <div className="vo-pills">
                  {WEEKLY_HOURS.map((hour, index) => (
                    <div key={hour} className="vo-pill-wrap">
                      <input
                        type="radio"
                        id={`amb-hours-${index}`}
                        name="weeklyHours"
                        value={hour}
                        required
                        className="vo-pill-radio"
                        onChange={handleChange}
                        checked={formData.weeklyHours === hour}
                      />
                      <label htmlFor={`amb-hours-${index}`} className="vo-pill">
                        {hour}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vo-field">
                <label className="vo-field__label" htmlFor="amb-telegramLink">
                  <span className="vo-req">*</span> {T.telegram}
                </label>
                <span className="vo-hint">{T.telegramHint}</span>
                <input
                  id="amb-telegramLink"
                  type="text"
                  name="telegramLink"
                  required
                  className={`vo-input ${fieldErrors.telegramLink ? 'is-invalid' : ''}`}
                  value={formData.telegramLink}
                  onChange={handleChange}
                  maxLength="100"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  placeholder={T.telegramExample}
                />
                {fieldErrors.telegramLink && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.telegramLink}
                  </span>
                )}
              </div>

              <div className="vo-field">
                <label className={`vo-check ${fieldErrors.subscribedChannel ? 'is-invalid' : ''}`}>
                  <input
                    type="checkbox"
                    name="subscribedChannel"
                    checked={formData.subscribedChannel}
                    onChange={handleChange}
                  />
                  <span>
                    <span className="vo-req">*</span> {T.check1}{' '}
                    <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                      {T.check2}
                    </a>{' '}
                    {T.check3}
                  </span>
                </label>
                {fieldErrors.subscribedChannel && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.subscribedChannel}
                  </span>
                )}
              </div>

              <label className="vo-field">
                <span className="vo-field__label">{T.social}</span>
                <span className="vo-hint">{T.socialHint}</span>
                <textarea
                  name="socialLinks"
                  className="vo-input vo-textarea"
                  value={formData.socialLinks}
                  onChange={handleChange}
                  maxLength="2000"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  placeholder="LinkedIn / X / Instagram ..."
                />
              </label>

              <label className="vo-field">
                <span className="vo-field__label">{T.notes}</span>
                <textarea
                  name="notes"
                  className="vo-input vo-textarea vo-textarea--sm"
                  value={formData.notes}
                  onChange={handleChange}
                  maxLength="2000"
                />
              </label>
            </section>
          </div>

          {/* ===== اشتركوا في القناة ===== */}
          <section className="vo-channel">
            <div className="vo-channel__copy">
              <span className="vo-channel__badge">
                <Send size={12} aria-hidden="true" />
                {T.channelBadge}
              </span>
              <h2 className="vo-channel__title">{T.channelTitle}</h2>
              <p className="vo-channel__desc">{T.channelDesc}</p>
            </div>
            <div className="vo-channel__actions">
              <a
                className="vo-channel__btn"
                href={CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Send size={15} aria-hidden="true" />
                {T.channelBtn}
              </a>
            </div>
          </section>

          <div className="vo-submit-wrap">
            <button type="submit" className="vo-submit" disabled={isSubmitting}>
              {isSubmitting ? (
                T.submitting
              ) : (
                <>
                  <Award size={18} aria-hidden="true" />
                  {T.submit}
                </>
              )}
            </button>
            <p className="vo-submit-note">{T.submitNote}</p>
          </div>

          {submitStatus === 'error' && (
            <div className="vo-error-box" role="alert">
              {errorMessage}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
