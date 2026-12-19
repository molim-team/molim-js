'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  Clock,
  Clapperboard,
  Code2,
  Handshake,
  HeartHandshake,
  Layers,
  LifeBuoy,
  ListChecks,
  Megaphone,
  Palette,
  PenLine,
  Radio,
  Search,
  Send,
  Sparkles,
  UserSearch,
  Users,
} from 'lucide-react';
import PhoneCountrySelect from './PhoneCountrySelect';
import { COUNTRIES } from './countries';
import Button from '../../components/ui/Button';
import CustomSelect from '@/components/ui/CustomSelect';

// النصوص الثابتة للصفحة (في متغيرات حتى لا تتكسر الأسطر العربية)
const T = {
  heroEyebrow: 'فريق مُلِم التطوعي · لا تحتاج خبرة سابقة',
  heroTitle: 'تطوّع مع مُلِم',
  heroLead:
    'مُلِم مبادرة طلابية تطوعية بالكامل، تجمع طلابًا من تخصصات وخلفيات مختلفة لمساعدة الطلاب على الوصول إلى المنح والفرص التعليمية. هنا يمكنك تصميم محتوى يصل إلى آلاف الطلاب، تطوير أدوات رقمية، البحث عن فرص موثوقة، أو دعم طالب في أول خطوة نحو حلمه.',
  ctaStart: 'قدّم طلبك الآن',
  ctaGuide: 'الدليل العام للتطوع',
  statDepts: 'قسمًا تطوعيًا',
  statSkills: 'مهارة تحتاجها الأقسام',
  statRemote: 'عمل عن بُعد عبر تليجرام',
  introTitle: 'قبل أن تبدأ',
  intro1a: 'لا تحتاج خبرة سابقة لتكون جزءًا من الفريق.',
  intro1b: 'بعض الأقسام تتيح لك البدء والتعلم من الصفر، وأقسام أخرى تحتاج معرفة أساسية، والدليل يوضح الفرق.',
  intro2a: 'حدّثنا عن',
  intro2b: 'دافعك الحقيقي',
  intro2c:
    'بوضوح: لماذا مُلِم؟ وماذا ستقدم للفريق وللمجتمع الطلابي؟ العبارات المختصرة أو غير الواضحة قد تؤدي إلى رفض الطلب.',
  intro3:
    'العمل في مُلِم يتم عن بُعد عبر تليجرام، لذا تحتاج إلى حساب تليجرام فعّال واسم مستخدم صحيح للتواصل معك.',
  guideTitle: 'الدليل العام للتطوع — الإصدار الأول',
  guideDesc: 'الأقسام الاثنا عشر، الحقوق والواجبات، الساعات والشهادات، وطريقة العمل · PDF',
  guideOpen: 'افتح الدليل',
  aboutCalloutTitle: 'تعرّف على الأقسام ونظام التطوع قبل التقديم',
  aboutCalloutDesc:
    'اطّلع على تفاصيل الأقسام والإدارات الـ 12، ونظام التطوع، وحقوق وواجبات المتطوع، والساعات والشهادات المعتمدة.',
  aboutDeptsBtn: 'الأقسام والإدارات (12)',
  aboutVolBtn: 'نظام التطوع والحقوق والشهادات',
  step: 'الخطوة',
  sec1: 'البيانات الشخصية',
  sec1Desc: 'بياناتك للتواصل معك ومتابعة طلبك فقط.',
  fullName: 'الاسم الثلاثي',
  fullNameHint: 'اكتب الاسم كما في الهوية أو جواز السفر.',
  email: 'البريد الإلكتروني',
  emailHint:
    'اكتب بريدك الإلكتروني الصالح الذي تستطيع استلام الرسائل عليه، لأن القبول يصل على شكل رسالة إلى بريدك الإلكتروني.',
  phone: 'رقم الهاتف',
  phoneHint:
    'اختر رمز الدولة أولًا (يمكنك البحث بالاسم أو بالرمز)، ثم اكتب رقم الهاتف دون رمز الدولة.',
  nationality: 'الجنسية',
  nationalityPlaceholder: 'مثال: سعودي',
  residence: 'بلد الإقامة',
  residencePlaceholder: 'مثال: السعودية',
  sec2: 'القسم الذي ترغب بالانضمام إليه',
  sec2Desc: 'اختر قسمًا واحدًا فقط، ويمكنك قراءة وصف كل قسم في الدليل.',
  sec3: 'المهارات والخبرات',
  sec3Desc: 'اختر حتى',
  sec3Desc2: 'مهارات تجيدها أو ترغب بتطويرها معنا.',
  selected: 'تم اختيار',
  of: 'من',
  sec4: 'عنك ودافعك للتطوع',
  sec4Desc: 'هذا الجزء هو الأهم في تقييم طلبك، خذ وقتك في الإجابة.',
  experience: 'هل لديك خبرات أو مشاريع عملت عليها من قبل؟',
  experienceHint:
    'اذكر مشاريعك، أعمالك التطوعية، الدورات، أو أي عمل يوضح مهاراتك، ولا بأس إن كانت تجربتك بسيطة.',
  previous: 'هل سبق لك العمل مع فريق تطوعي من قبل؟',
  choose: 'اختر...',
  yes: 'نعم',
  no: 'لا',
  reason: 'لماذا تريد التطوع في فريق مُلِم؟',
  reasonHint:
    'حدّثنا عن دافعك الحقيقي، وما يمكنك تقديمه لفريق مُلِم وللمجتمع الطلابي، حتى لو لم تكن لديك خبرة سابقة. اكتب عبارات واضحة ومحددة، فالعبارات الغامضة قد تؤدي إلى رفض الطلب.',
  reasonWarn: 'تجنّب الإجابات العامة أو المختصرة جدًا. اكتب 40 حرفًا على الأقل.',
  reasonPlaceholder:
    'مثال: أرغب بالانضمام لأنني أؤمن بأن كل طالب يستحق فرصة تعليمية، وأستطيع المساهمة في...',
  sec5: 'التفرغ والتواصل',
  sec5Desc: 'حدد وقتك الأسبوعي وطريقة الوصول إليك.',
  hours: 'كم وقت تستطيع تخصيصه أسبوعيًا للعمل مع فريق مُلِم؟',
  telegram: 'اسم المستخدم لحساب التليجرام',
  telegramHint:
    'عمل فريق مُلِم يتم عبر تليجرام، لذا سيكون من الإلزامي تثبيت تطبيق تليجرام وعمل حساب فيه. اكتب اسم المستخدم (اليوزر) بشكل صحيح، وسيتم التواصل معك عبر الحساب الذي ستضعه هنا.',
  telegramExample: 'مثال: @molim_user',
  check1: 'اشتركت في',
  check2: 'قناة مُلِم على تليجرام',
  check3: 'وأؤكد أن حسابي يعمل.',
  social: 'رابط حساباتك على السوشيال ميديا',
  socialHint: 'اختياري، ويمكنك إضافة أكثر من رابط.',
  notes: 'ملاحظات مقدّم الطلب',
  channelBadge: 'قناة مُلِم على تليجرام',
  channelTitle: 'اشتركوا في القناة قبل إرسال الطلب',
  channelDesc:
    'كل إعلانات المنح والفرص وتحديثات الفريق تُنشر أولًا على قناة مُلِم. اشترك فيها، وأكّد اشتراكك حتى نضمن وصول رسالة القبول إليك.',
  channelBtn: 'افتح القناة واشترك',
  submit: 'إرسال طلب التطوع',
  submitting: 'جاري الإرسال...',
  submitNote: 'بإرسال الطلب، أنت توافق على الالتزام بسياسات فريق مُلِم الموضحة في دليل المتطوع.',
  successTitle: 'وصلنا طلبك، أهلًا بك في مُلِم',
  successDesc:
    'شكرًا لاهتمامك بالتطوع مع فريق مُلِم. سيتم مراجعة طلبك، وإذا تم قبولك فستصلك رسالة على بريدك الإلكتروني. تابع حسابك على تليجرام أيضًا لأن العمل يتم هناك.',
  successGuide: 'قراءة دليل المتطوع',
  successTeam: 'التعرّف على فريق مُلِم',
  btnOpenGuide: 'افتح الدليل واقرأه',
};

const DEPARTMENTS = [
  {
    id: 'design',
    title: 'التصميم',
    desc: 'تصميم المنشورات والهوية البصرية',
    icon: Palette,
  },
  {
    id: 'video',
    title: 'المونتاج',
    desc: 'تحرير الفيديو والمحتوى المرئي',
    icon: Clapperboard,
  },
  {
    id: 'it',
    title: 'تقنية المعلومات IT',
    desc: 'تطوير الموقع والأدوات الرقمية',
    icon: Code2,
  },
  {
    id: 'marketing',
    title: 'التسويق',
    desc: 'إدارة السوشيال ميديا والوصول للطلاب',
    icon: Megaphone,
  },
  {
    id: 'research',
    title: 'البحث عن المنح',
    desc: 'البحث والتحقق من الفرص التعليمية',
    icon: Search,
  },
  {
    id: 'writing',
    title: 'الكتابة والتحرير',
    desc: 'صياغة المحتوى ومراجعته لغويًا',
    icon: PenLine,
  },
  {
    id: 'support',
    title: 'الدعم',
    desc: 'مساعدة الطلاب والإجابة على الاستفسارات',
    icon: LifeBuoy,
  },
  {
    id: 'community',
    title: 'إدارة المجموعات',
    desc: 'الإشراف على مجتمعات تليجرام',
    icon: Users,
  },
  {
    id: 'streaming',
    title: 'البثوث والورش',
    desc: 'تقديم اللقاءات والورش المباشرة',
    icon: Radio,
  },
  {
    id: 'pr',
    title: 'العلاقات العامة',
    desc: 'بناء الشراكات وتمثيل الفريق',
    icon: Handshake,
  },
  {
    id: 'management',
    title: 'إدارة المهام',
    desc: 'تنظيم سير العمل ومتابعة المشاريع',
    icon: ListChecks,
  },
  {
    id: 'hr',
    title: 'الموارد البشرية HR',
    desc: 'فرز الطلبات وتقييم المتقدمين',
    icon: UserSearch,
  },
];

const SKILL_GROUPS = [
  {
    id: 'media',
    title: 'الإنتاج المرئي والصوتي',
    icon: Clapperboard,
    skills: [
      'مونتاج الفيديو',
      'تحريك العناصر والموشن جرافيك',
      'إضافة الترجمة والتفريغ النصي',
      'الهندسة الصوتية وتحسين الصوت',
    ],
  },
  {
    id: 'tech',
    title: 'التقنية والتطوير',
    icon: Code2,
    skills: ['تطوير المواقع', 'إدارة قواعد البيانات', 'تطوير البوتات', 'الفحص التقني وإصلاح الأخطاء'],
  },
  {
    id: 'education',
    title: 'البحث والتعليم',
    icon: BookOpen,
    skills: ['البحث عن المنح والفرص التعليمية', 'الترجمة', 'إعداد الأدلة والملفات التعليمية', 'تنسيق المستندات'],
  },
  {
    id: 'growth',
    title: 'التسويق والعلاقات',
    icon: Megaphone,
    skills: [
      'التسويق الرقمي',
      'التسويق الميداني',
      'بناء الشراكات والعلاقات العامة (PR)',
      'كتابة مقترحات التعاون الرسمية',
      'التفاوض والإقناع',
      'التقديم والإلقاء',
      'إدارة الحوارات واللقاءات المباشرة',
    ],
  },
  {
    id: 'operations',
    title: 'الإدارة والمجتمع',
    icon: Users,
    skills: [
      'إدارة المجتمعات',
      'الإرشاد الطلابي للمنح',
      'إدارة المشاريع وتنسيق المهام',
      'إدارة البيانات والسجلات',
      'فرز الطلبات وتقييم المتقدمين (HR)',
      'الدعم الفني وحل المشكلات',
    ],
  },
];

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.skills);
const MAX_SKILLS = 5;
const HOURS = ['25 ساعة', '20 ساعة', '15 ساعة', '10 ساعات', '5 ساعات'];
const TELEGRAM_PATTERN = '^(@?[A-Za-z][A-Za-z0-9_]{4,31}|(https?:\\/\\/)?t\\.me\\/[A-Za-z][A-Za-z0-9_]{4,31})$';
const CHANNEL_URL = 'https://t.me/Molim_Grants';
const GUIDE_URL = '/molim-volunteer-guide.pdf';

// عدد محاولات إعادة الإرسال التلقائية بعد المحاولة الأولى (يعني 3 محاولات إجمالاً)
const MAX_RETRIES = 2;
// مهلة كل محاولة قبل اعتبارها معلّقة (بالمللي ثانية)
const REQUEST_TIMEOUT_MS = 20000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeTelegram(value) {
  const clean = String(value || '').trim().replace(/^https?:\/\//i, '').replace(/^t\.me\//i, '');
  if (!clean) return '';
  return clean.startsWith('@') ? clean : `@${clean}`;
}

function isValidTelegram(value) {
  const clean = String(value || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^t\.me\//i, '')
    .replace(/^@/, '');
  return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(clean);
}

export default function MolimApply() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    phoneCountry: '',
    nationality: '',
    residence: '',
    department: '',
    skills: [],
    experience: '',
    previousVolunteering: '',
    reasonToVolunteer: '',
    weeklyHours: '',
    telegramLink: '',
    subscribedChannel: false,
    socialLinks: '',
    notes: '',
    honeypot: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' or 'error'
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
    const selectedCountry = COUNTRIES.find((country) => country.code === formData.phoneCountry);
    const phoneDigits = formData.phone.replace(/[\s\-()]/g, '');

    if (!selectedCountry) {
      errors.phone = 'اختر رمز الدولة أولًا.';
    } else if (!/^\d{6,15}$/.test(phoneDigits)) {
      errors.phone = 'اكتب رقم هاتف صحيحًا (من 6 إلى 15 رقمًا) دون رمز الدولة.';
    }

    if (!formData.department) {
      errors.department = 'اختر القسم الذي ترغب بالانضمام إليه.';
    }

    if (formData.skills.length === 0) {
      errors.skills = 'اختر مهارة واحدة على الأقل من القائمة.';
    }

    if (formData.reasonToVolunteer.trim().length < 40) {
      errors.reasonToVolunteer = 'اكتب دافعك بوضوح (40 حرفًا على الأقل) بدل العبارات المختصرة.';
    }

    if (!isValidTelegram(formData.telegramLink)) {
      errors.telegramLink = 'اكتب اسم مستخدم تليجرام صحيحًا، مثل: @molim_user';
    }

    if (!formData.subscribedChannel) {
      errors.subscribedChannel = 'يجب تأكيد الاشتراك في قناة مُلِم على تليجرام.';
    }

    return errors;
  };

  // محاولة إرسال واحدة، ترجع { ok: true } أو { ok: false, retryable, message }
  const attemptSubmit = async (payload) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let res;
    try {
      res = await fetch('/api/molim-apply', {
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
    } catch (parseErr) {
      data = null;
    }

    if (res.ok) return { ok: true };

    // أخطاء السيرفر (5xx) غالبًا مؤقتة، وأخطاء الطلب (4xx) غير قابلة لإعادة المحاولة.
    const retryable = res.status >= 500;

    return {
      ok: false,
      retryable,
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

    const selectedCountry = COUNTRIES.find((country) => country.code === formData.phoneCountry);
    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.replace(/[\s\-()]/g, ''),
      countryCode: selectedCountry ? selectedCountry.dial : '',
      nationality: formData.nationality.trim(),
      residence: formData.residence.trim(),
      department: formData.department,
      skills: formData.skills,
      experience: formData.experience.trim(),
      previousVolunteering: formData.previousVolunteering,
      reasonToVolunteer: formData.reasonToVolunteer.trim(),
      weeklyHours: formData.weeklyHours,
      telegramLink: normalizeTelegram(formData.telegramLink),
      subscribedChannel: formData.subscribedChannel,
      socialLinks: formData.socialLinks.trim(),
      notes: formData.notes.trim(),
      honeypot: formData.honeypot,
    };

    let lastResult = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      lastResult = await attemptSubmit(payload);

      if (lastResult.ok) break;
      if (!lastResult.retryable) break;

      if (attempt < MAX_RETRIES) {
        await wait(1500 * (attempt + 1));
      }
    }

    setIsSubmitting(false);

    if (lastResult && lastResult.ok) {
      setSubmitStatus('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setSubmitStatus('error');
      setErrorMessage(
        lastResult && lastResult.message
          ? lastResult.retryable
            ? lastResult.message + ' حاولنا عدة مرات ولم ننجح، الرجاء المحاولة مرة أخرى بعد قليل.'
            : lastResult.message
          : 'حدث خطأ أثناء إرسال الطلب، الرجاء المحاولة مرة أخرى.'
      );
    }
  };

  if (submitStatus === 'success') {
    return (
      <div className="vo-page" dir="rtl">
        <div className="vo-success">
          <span className="vo-success__icon" aria-hidden="true">
            <BadgeCheck size={44} />
          </span>
          <h1>{T.successTitle}</h1>
          <p>{T.successDesc}</p>
          <div className="vo-success__actions">
            <Button href={GUIDE_URL} external variant="primary" size="md" className="!rounded-full">
              <BookOpen size={16} />
              {T.successGuide}
            </Button>
            <Button href="/team" variant="outline" size="md" className="!rounded-full">
              {T.successTeam}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const scrollToForm = (event) => {
    event.preventDefault();
    document.getElementById('apply-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="vo-page" dir="rtl">
      {/* ===== الهيرو ===== */}
      <section className="vo-hero" aria-labelledby="apply-title">
        <div className="vo-hero__glow vo-hero__glow--start" aria-hidden="true" />
        <div className="vo-hero__glow vo-hero__glow--end" aria-hidden="true" />

        <div className="vo-hero__inner">
          <span className="vo-hero__eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            {T.heroEyebrow}
          </span>

          <h1 id="apply-title" className="vo-hero__title">
            {T.heroTitle}
          </h1>

          <p className="vo-hero__subtitle">{T.heroLead}</p>

          <div className="vo-hero__actions">
            <Button href="#apply-form" variant="primary" size="md" onClick={scrollToForm}>
              <Send size={16} />
              {T.ctaStart}
            </Button>
            <Button href={GUIDE_URL} external variant="outline" size="md">
              <BookOpen size={16} />
              {T.ctaGuide}
            </Button>
          </div>

          <div className="vo-hero__stats">
            <div className="vo-stat">
              <strong>12</strong>
              <span>{T.statDepts}</span>
            </div>
            <div className="vo-stat">
              <strong>25</strong>
              <span>{T.statSkills}</span>
            </div>
            <div className="vo-stat">
              <strong>100%</strong>
              <span>{T.statRemote}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="vo-container">
        {/* ===== توجيه إلى الأقسام ونظام التطوع في صفحة عن مُلِم ===== */}
        <div className="vo-about-banner" role="region" aria-label="دليل الأقسام ونظام التطوع">
          <div className="vo-about-banner__head">
            <span className="vo-about-banner__icon" aria-hidden="true">
              <Award size={20} />
            </span>
            <div className="vo-about-banner__copy">
              <strong>{T.aboutCalloutTitle}</strong>
              <p>{T.aboutCalloutDesc}</p>
            </div>
          </div>
          <div className="vo-about-banner__actions">
            <Button href="/about#departments" variant="secondary" size="sm">
              <Layers size={15} />
              <span>{T.aboutDeptsBtn}</span>
              <ArrowLeft size={14} />
            </Button>
            <Button href="/about#volunteering" variant="outline" size="sm">
              <Award size={15} />
              <span>{T.aboutVolBtn}</span>
              <ArrowLeft size={14} />
            </Button>
          </div>
        </div>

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

        {/* ===== الدليل ===== */}
        <a className="vo-guide" href={GUIDE_URL} target="_blank" rel="noopener noreferrer">
          <span className="vo-guide__icon" aria-hidden="true">
            <BookOpen size={21} />
          </span>
          <span className="vo-guide__copy">
            <strong>{T.guideTitle}</strong>
            <small>{T.guideDesc}</small>
          </span>
          <span className="vo-guide__cta">{T.guideOpen}</span>
        </a>

        {/* ===== النموذج ===== */}
        <form onSubmit={handleSubmit} id="apply-form" className="scroll-mt-24">
          {/* Honeypot Field */}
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
                  <span className="vo-head__step">
                    {T.step} 1
                  </span>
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

              <div className="vo-grid-2">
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

                <label className="vo-field">
                  <span className="vo-field__label">
                    <span className="vo-req">*</span> {T.residence}
                  </span>
                  <input
                    type="text"
                    name="residence"
                    required
                    className="vo-input"
                    value={formData.residence}
                    onChange={handleChange}
                    maxLength="100"
                    placeholder={T.residencePlaceholder}
                  />
                </label>
              </div>
            </section>

            {/* ===== 2. القسم ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Layers size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 2</span>
                  <h2 className="vo-head__title">{T.sec2}</h2>
                  <p className="vo-head__desc">{T.sec2Desc}</p>
                </div>
              </div>

              <div className="vo-dept-grid">
                {DEPARTMENTS.map((department) => {
                  const Icon = department.icon;
                  const isSelected = formData.department === department.title;
                  return (
                    <label
                      key={department.id}
                      className={`vo-dept ${isSelected ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="department"
                        value={department.title}
                        checked={isSelected}
                        onChange={handleChange}
                        required
                        className="vo-dept__radio"
                      />
                      <span className="vo-dept__icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <span className="vo-dept__copy">
                        <strong>{department.title}</strong>
                        <small>{department.desc}</small>
                      </span>
                      <span className="vo-dept__check" aria-hidden="true">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    </label>
                  );
                })}
              </div>
              {fieldErrors.department && (
                <span className="vo-error" data-field-error="true">
                  {fieldErrors.department}
                </span>
              )}
            </section>

            {/* ===== 3. المهارات ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Sparkles size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 3</span>
                  <h2 className="vo-head__title">{T.sec3}</h2>
                  <p className="vo-head__desc">
                    {T.sec3Desc} {MAX_SKILLS} {T.sec3Desc2}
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
                                id={`skill-${index}`}
                                name="skills"
                                value={skill}
                                className="vo-pill-checkbox"
                                onChange={handleChange}
                                checked={checked}
                                disabled={disabled}
                              />
                              <label
                                htmlFor={`skill-${index}`}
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

            {/* ===== 4. عنك ودافعك ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <PenLine size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 4</span>
                  <h2 className="vo-head__title">{T.sec4}</h2>
                  <p className="vo-head__desc">{T.sec4Desc}</p>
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
                <label className="vo-field__label" htmlFor="reasonToVolunteer">
                  <span className="vo-req">*</span> {T.reason}
                </label>
                <span className="vo-hint">{T.reasonHint}</span>
                <div className="vo-warning">
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>{T.reasonWarn}</span>
                </div>
                <textarea
                  id="reasonToVolunteer"
                  name="reasonToVolunteer"
                  required
                  className="vo-input vo-textarea"
                  value={formData.reasonToVolunteer}
                  onChange={handleChange}
                  maxLength="2000"
                  minLength="40"
                  placeholder={T.reasonPlaceholder}
                />
                {fieldErrors.reasonToVolunteer && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.reasonToVolunteer}
                  </span>
                )}
              </div>
            </section>

            {/* ===== 5. التفرغ والتواصل ===== */}
            <section className="vo-card">
              <div className="vo-head">
                <span className="vo-head__icon" aria-hidden="true">
                  <Clock size={19} />
                </span>
                <div className="vo-head__text">
                  <span className="vo-head__step">{T.step} 5</span>
                  <h2 className="vo-head__title">{T.sec5}</h2>
                  <p className="vo-head__desc">{T.sec5Desc}</p>
                </div>
              </div>

              <div className="vo-field">
                <span className="vo-field__label">
                  <span className="vo-req">*</span> {T.hours}
                </span>
                <div className="vo-pills">
                  {HOURS.map((hour, index) => (
                    <div key={hour} className="vo-pill-wrap">
                      <input
                        type="radio"
                        id={`hour-${index}`}
                        name="weeklyHours"
                        value={hour}
                        required
                        className="vo-pill-checkbox"
                        onChange={handleChange}
                        checked={formData.weeklyHours === hour}
                      />
                      <label htmlFor={`hour-${index}`} className="vo-pill vo-pill--hours">
                        {hour}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vo-field">
                <label className="vo-field__label" htmlFor="telegramLink">
                  <span className="vo-req">*</span> {T.telegram}
                </label>
                <span className="vo-hint">{T.telegramHint}</span>
                <input
                  id="telegramLink"
                  type="text"
                  name="telegramLink"
                  required
                  className="vo-input"
                  value={formData.telegramLink}
                  onChange={handleChange}
                  maxLength="100"
                  pattern={TELEGRAM_PATTERN}
                  title="اكتب اسم المستخدم بصيغة @username أو رابط t.me/username"
                  placeholder="@username"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  autoComplete="off"
                />
                <span className="vo-hint vo-hint--example">{T.telegramExample}</span>
                {fieldErrors.telegramLink && (
                  <span className="vo-error" data-field-error="true">
                    {fieldErrors.telegramLink}
                  </span>
                )}
              </div>

              <div className="vo-field">
                <label className="vo-check-row">
                  <input
                    type="checkbox"
                    name="subscribedChannel"
                    checked={formData.subscribedChannel}
                    onChange={handleChange}
                    required
                  />
                  <span>
                    {T.check1}{' '}
                    <a
                      href={CHANNEL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                    >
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
                  placeholder="LinkedIn / Behance / GitHub ..."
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
                  <Send size={18} aria-hidden="true" />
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
