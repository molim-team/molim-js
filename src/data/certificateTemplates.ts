// Approved certificate & recommendation letter templates, departments, eligibility rules, and text helpers
// Based on: الدليل الفني الكامل لنظام إصدار الشهادات وخطابات التوصية (مُلم)

export type Gender = 'male' | 'female';

export type CertTypeId =
  | 'volunteer'
  | 'participation'
  | 'experience'
  | 'recommendation-scholarship'
  | 'recommendation-job'
  | 'custom'
  | 'volunteer-of-month'
  | 'manager-of-month';

export interface CertTypeConfig {
  id: CertTypeId;
  labelAr: string;
  labelEn: string;
  permKey: string;
  minHours: number; // 0 = no hours requirement
  templateBg: string;
  templateBgEn?: string;
  isRecommendation?: boolean;
  maxTextLength?: number;
  needsDepartment: boolean;
  needsHours: boolean;
  needsDates: boolean;
  needsMonth: boolean;
  isCustom: boolean;
  descriptionAr: string;
}

export const CERT_TYPES: CertTypeConfig[] = [
  {
    id: 'volunteer',
    labelAr: 'شهادة تطوع',
    labelEn: 'Volunteer Certificate',
    permKey: 'certificates.issue_volunteer',
    minHours: 40,
    templateBg: '/templates/volunteer-bg.png',
    needsDepartment: true,
    needsHours: true,
    needsDates: true,
    needsMonth: false,
    isCustom: false,
    descriptionAr: 'تُمنح للمتطوع عند إتمام 40 ساعة تطوعية فأكثر ضمن أحد أقسام الفريق.',
  },
  {
    id: 'participation',
    labelAr: 'شهادة مشاركة',
    labelEn: 'Participation Certificate',
    permKey: 'certificates.issue_participation',
    minHours: 40,
    templateBg: '/templates/participation-bg.png',
    needsDepartment: true,
    needsHours: true,
    needsDates: true,
    needsMonth: false,
    isCustom: false,
    descriptionAr: 'تُمنح تقديراً للمشاركة التطوعية في القسم (40 ساعة فأكثر).',
  },
  {
    id: 'experience',
    labelAr: 'شهادة خبرة',
    labelEn: 'Experience Certificate',
    permKey: 'certificates.issue_experience',
    minHours: 300,
    templateBg: '/templates/experience-bg.png',
    needsDepartment: true,
    needsHours: true,
    needsDates: true,
    needsMonth: false,
    isCustom: false,
    descriptionAr: 'تُمنح للمتطوع عند إتمام 300 ساعة عمل تطوعي فأكثر.',
  },
  {
    id: 'recommendation-scholarship',
    labelAr: 'خطاب توصية (منح وقبول جامعي)',
    labelEn: 'Recommendation Letter (Scholarships & Admissions)',
    permKey: 'certificates.issue_recommendation',
    minHours: 40,
    templateBg: '/templates/recommendation-ar-bg.png',
    templateBgEn: '/templates/recommendation-en-bg.png',
    isRecommendation: true,
    maxTextLength: 2500,
    needsDepartment: true,
    needsHours: true,
    needsDates: true,
    needsMonth: false,
    isCustom: false,
    descriptionAr: 'رسالة توصية رسمية للتقديم على المنح الدراسية والقبولات الجامعية (40 ساعة فأكثر).',
  },
  {
    id: 'recommendation-job',
    labelAr: 'خطاب توصية (توظيف ومهني)',
    labelEn: 'Recommendation Letter (Employment)',
    permKey: 'certificates.issue_recommendation',
    minHours: 100,
    templateBg: '/templates/recommendation-ar-bg.png',
    templateBgEn: '/templates/recommendation-en-bg.png',
    isRecommendation: true,
    maxTextLength: 2500,
    needsDepartment: true,
    needsHours: true,
    needsDates: true,
    needsMonth: false,
    isCustom: false,
    descriptionAr: 'رسالة توصية رسمية لأغراض التقديم على الوظائف ودعم طلبات التوظيف (100 ساعة فأكثر).',
  },
  {
    id: 'custom',
    labelAr: 'شهادة بعنوان حر',
    labelEn: 'Custom Certificate',
    permKey: 'certificates.issue_custom',
    minHours: 0,
    templateBg: '/templates/custom-bg.png',
    needsDepartment: false,
    needsHours: false,
    needsDates: false,
    needsMonth: false,
    isCustom: true,
    descriptionAr: 'شهادة بعنوان ونص مخصص يكتبه المسؤول دون شرط ساعات.',
  },
  {
    id: 'volunteer-of-month',
    labelAr: 'شهادة متطوع الشهر',
    labelEn: 'Volunteer of the Month Certificate',
    permKey: 'certificates.issue_volunteer_month',
    minHours: 0,
    templateBg: '/templates/volunteer-of-month-bg.png',
    needsDepartment: false,
    needsHours: false,
    needsDates: false,
    needsMonth: true,
    isCustom: false,
    descriptionAr: 'تكريم أفضل متطوع خلال شهر محدد دون شرط ساعات.',
  },
  {
    id: 'manager-of-month',
    labelAr: 'شهادة إداري الشهر',
    labelEn: 'Manager of the Month Certificate',
    permKey: 'certificates.issue_manager_month',
    minHours: 0,
    templateBg: '/templates/volunteer-of-month-bg.png',
    needsDepartment: false,
    needsHours: false,
    needsDates: false,
    needsMonth: true,
    isCustom: false,
    descriptionAr: 'تكريم أفضل إداري خلال شهر محدد دون شرط ساعات.',
  },
];

export const CERT_TYPE_MAP: Record<CertTypeId, CertTypeConfig> = CERT_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CertTypeId, CertTypeConfig>
);

export interface DepartmentItem {
  id: string;
  labelAr: string;
  labelEn: string;
  archived?: boolean;
}

// Section 4: 10 active departments + 2 archived legacy departments (التصميم، المونتاج)
export const DEPARTMENTS: DepartmentItem[] = [
  { id: 'it', labelAr: 'تقنية المعلومات', labelEn: 'Information Technology (IT)' },
  { id: 'content', labelAr: 'الكتابة والتحرير', labelEn: 'Content Writing & Editing' },
  { id: 'marketing', labelAr: 'التسويق', labelEn: 'Marketing' },
  { id: 'grants', labelAr: 'البحث عن المنح', labelEn: 'Grant Research' },
  { id: 'support', labelAr: 'الدعم', labelEn: 'Support' },
  { id: 'community', labelAr: 'إدارة المجموعات', labelEn: 'Community Management' },
  { id: 'broadcast', labelAr: 'البثوث المباشرة والورش', labelEn: 'Live Broadcast Management' },
  { id: 'tasks', labelAr: 'إدارة المهام', labelEn: 'Task Management' },
  { id: 'hr', labelAr: 'الموارد البشرية', labelEn: 'Human Resources' },
  { id: 'pr', labelAr: 'العلاقات العامة', labelEn: 'Public Relations' },
  // Archived legacy departments kept in template library per Section 4
  { id: 'design', labelAr: 'التصميم', labelEn: 'Graphic Design', archived: true },
  { id: 'video', labelAr: 'المونتاج', labelEn: 'Video Editing', archived: true },
];

export const ACTIVE_DEPARTMENTS = DEPARTMENTS.filter((d) => !d.archived);

export interface MonthOption {
  index: number; // 0-11
  ar: string;
  en: string;
}

export const MONTHS: MonthOption[] = [
  { index: 0, ar: 'يناير', en: 'January' },
  { index: 1, ar: 'فبراير', en: 'February' },
  { index: 2, ar: 'مارس', en: 'March' },
  { index: 3, ar: 'أبريل', en: 'April' },
  { index: 4, ar: 'مايو', en: 'May' },
  { index: 5, ar: 'يونيو', en: 'June' },
  { index: 6, ar: 'يوليو', en: 'July' },
  { index: 7, ar: 'أغسطس', en: 'August' },
  { index: 8, ar: 'سبتمبر', en: 'September' },
  { index: 9, ar: 'أكتوبر', en: 'October' },
  { index: 10, ar: 'نوفمبر', en: 'November' },
  { index: 11, ar: 'ديسمبر', en: 'December' },
];

export interface GenderedTemplateSet {
  ar: { male: string; female: string };
  en: { male: string; female: string };
}

// ─── Volunteer Certificate Texts (شهادة التطوع — 12 departments × 4 variants) ───
export const VOLUNTEER_TEMPLATES: Record<string, GenderedTemplateSet> = {
  marketing: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم التسويق خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في دعم الأنشطة التسويقية، والمساهمة في الترويج لمبادرات الفريق، وتعزيز وصول رسالته إلى الجمهور المستهدف. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم التسويق خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في دعم الأنشطة التسويقية، والمساهمة في الترويج لمبادرات الفريق، وتعزيز وصول رسالته إلى الجمهور المستهدف. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Marketing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to supporting marketing initiatives, promoting the team's programs, and strengthening the reach of its mission to the target audience. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Marketing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to supporting marketing initiatives, promoting the team's programs, and strengthening the reach of its mission to the target audience. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  design: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم التصميم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في إعداد وتصميم المواد البصرية، ودعم الهوية البصرية للفريق، والمساهمة في تقديم محتوى يعكس رسالته بصورة احترافية. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم التصميم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في إعداد وتصميم المواد البصرية، ودعم الهوية البصرية للفريق، والمساهمة في تقديم محتوى يعكس رسالته بصورة احترافية. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Graphic Design Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to developing visual materials, supporting the team's visual identity, and creating content that professionally reflects its mission. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Graphic Design Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to developing visual materials, supporting the team's visual identity, and creating content that professionally reflects its mission. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  video: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم المونتاج خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في تحرير وإنتاج المحتوى المرئي، وتحسين جودة المواد الإعلامية، والمساهمة في إيصال رسائل الفريق بصورة جذابة واحترافية. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم المونتاج خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في تحرير وإنتاج المحتوى المرئي، وتحسين جودة المواد الإعلامية، والمساهمة في إيصال رسائل الفريق بصورة جذابة واحترافية. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Video Editing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to editing and producing visual content, enhancing the quality of media materials, and presenting the team's messages in an engaging and professional manner. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Video Editing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to editing and producing visual content, enhancing the quality of media materials, and presenting the team's messages in an engaging and professional manner. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  content: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم الكتابة والتحرير خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في إعداد وتحرير المحتوى، وصياغة المواد الكتابية، والمساهمة في تقديم رسائل الفريق بصورة واضحة واحترافية ومتسقة مع أهدافه. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم الكتابة والتحرير خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في إعداد وتحرير المحتوى، وصياغة المواد الكتابية، والمساهمة في تقديم رسائل الفريق بصورة واضحة واحترافية ومتسقة مع أهدافه. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Content Writing & Editing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to developing and editing written content, crafting communication materials, and presenting the team's messages in a clear, professional, and consistent manner aligned with its objectives. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Content Writing & Editing Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to developing and editing written content, crafting communication materials, and presenting the team's messages in a clear, professional, and consistent manner aligned with its objectives. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  community: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم إدارة المجتمعات خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في إدارة المجتمعات الرقمية، والتفاعل مع الأعضاء، وتنظيم التواصل، والمساهمة في بناء بيئة تفاعلية داعمة لأهداف الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم إدارة المجتمعات خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في إدارة المجتمعات الرقمية، والتفاعل مع الأعضاء، وتنظيم التواصل، والمساهمة في بناء بيئة تفاعلية داعمة لأهداف الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Community Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to managing digital communities, engaging with members, facilitating communication, and fostering an inclusive and supportive environment aligned with the team's objectives. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Community Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to managing digital communities, engaging with members, facilitating communication, and fostering an inclusive and supportive environment aligned with the team's objectives. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  it: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم تقنية المعلومات IT خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في دعم الجوانب التقنية، والمساهمة في حل المشكلات الفنية، وتحسين الأدوات والأنظمة التقنية التي تدعم أعمال الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم تقنية المعلومات IT خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في دعم الجوانب التقنية، والمساهمة في حل المشكلات الفنية، وتحسين الأدوات والأنظمة التقنية التي تدعم أعمال الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Information Technology (IT) Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to supporting technical operations, addressing technical challenges, and improving the digital tools and systems that support the team's work. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Information Technology (IT) Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to supporting technical operations, addressing technical challenges, and improving the digital tools and systems that support the team's work. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  broadcast: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم إدارة البثوث الحية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في التخطيط للبثوث الحية وتنظيمها ومتابعة تنفيذها، وضمان سير العمليات المرتبطة بها بكفاءة، بما يدعم وصول محتوى الفريق إلى جمهوره. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم إدارة البثوث الحية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في التخطيط للبثوث الحية وتنظيمها ومتابعة تنفيذها، وضمان سير العمليات المرتبطة بها بكفاءة، بما يدعم وصول محتوى الفريق إلى جمهوره. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Live Broadcast Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to planning, coordinating, and overseeing live broadcasts, ensuring efficient execution and supporting the effective delivery of the team's content to its audience. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Live Broadcast Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to planning, coordinating, and overseeing live broadcasts, ensuring efficient execution and supporting the effective delivery of the team's content to its audience. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  support: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم الدعم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته في التعامل مع استفسارات الطلاب والرد عليها، وتقديم المعلومات والتوجيهات اللازمة لهم، والمساهمة في تعزيز جودة التواصل وتقديم الدعم الفعّال للطلاب. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم الدعم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها في التعامل مع استفسارات الطلاب والرد عليها، وتقديم المعلومات والتوجيهات اللازمة لهم، والمساهمة في تعزيز جودة التواصل وتقديم الدعم الفعّال للطلاب. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: 'In recognition of his valuable contribution and dedicated volunteer service in the Support Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment and professionalism in responding to student inquiries, providing the necessary information and guidance, and contributing to effective communication and quality support for students. We extend our sincere appreciation and wish him continued success in his future endeavors.',
      female: 'In recognition of her valuable contribution and dedicated volunteer service in the Support Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment and professionalism in responding to student inquiries, providing the necessary information and guidance, and contributing to effective communication and quality support for students. We extend our sincere appreciation and wish her continued success in her future endeavors.',
    },
  },
  grants: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم البحث عن المنح خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لدقته والتزامه في البحث المنهجي عن المنح والفرص التعليمية، والتحقق من معلوماتها ومتطلباتها ومواعيدها، وتقديمها للطلاب بصورة واضحة وموثوقة. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم البحث عن المنح خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لدقتها والتزامها في البحث المنهجي عن المنح والفرص التعليمية، والتحقق من معلوماتها ومتطلباتها ومواعيدها، وتقديمها للطلاب بصورة واضحة وموثوقة. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: 'In recognition of his valuable contribution and dedicated volunteer service in the Grant Research Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We appreciate his accuracy and dedication in systematically researching scholarships and educational opportunities, verifying their information, requirements, and deadlines, and presenting them to students clearly and reliably. We extend our sincere appreciation and wish him continued success in his future endeavors.',
      female: 'In recognition of her valuable contribution and dedicated volunteer service in the Grant Research Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We appreciate her accuracy and dedication in systematically researching scholarships and educational opportunities, verifying their information, requirements, and deadlines, and presenting them to students clearly and reliably. We extend our sincere appreciation and wish her continued success in her future endeavors.',
    },
  },
  tasks: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم إدارة المهام خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه وتنظيمه وحرصه على متابعة المهام وتنسيقها، ومراقبة سير الأعمال والمواعيد النهائية، والمساهمة في تعزيز كفاءة الفريق وتحقيق أهدافه في الوقت المحدد. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم إدارة المهام خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها وتنظيمها وحرصها على متابعة المهام وتنسيقها، ومراقبة سير الأعمال والمواعيد النهائية، والمساهمة في تعزيز كفاءة الفريق وتحقيق أهدافه في الوقت المحدد. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: 'In recognition of his valuable contribution and dedicated volunteer service in the Task Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, organization, and diligence in coordinating and monitoring tasks, tracking workflows and deadlines, and contributing to greater team efficiency and the timely achievement of its objectives. We extend our sincere appreciation and wish him continued success in his future endeavors.',
      female: 'In recognition of her valuable contribution and dedicated volunteer service in the Task Management Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, organization, and diligence in coordinating and monitoring tasks, tracking workflows and deadlines, and contributing to greater team efficiency and the timely achievement of its objectives. We extend our sincere appreciation and wish her continued success in her future endeavors.',
    },
  },
  pr: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم العلاقات العامة خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته وإسهاماته الفاعلة في بناء وتعزيز علاقات الفريق مع الجهات والأفراد، ودعم التواصل الخارجي، والمساهمة في تعزيز صورة الفريق وحضوره المجتمعي بصورة إيجابية واحترافية. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم العلاقات العامة خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها وإسهاماتها الفاعلة في بناء وتعزيز علاقات الفريق مع الجهات والأفراد، ودعم التواصل الخارجي، والمساهمة في تعزيز صورة الفريق وحضوره المجتمعي بصورة إيجابية واحترافية. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: "In recognition of his valuable contribution and dedicated volunteer service in the Public Relations Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment, professionalism, and active contributions to building and strengthening relationships with external organizations and individuals, supporting external communications, and enhancing the team's public presence and professional image. We extend our sincere appreciation and wish him continued success in his future endeavors.",
      female: "In recognition of her valuable contribution and dedicated volunteer service in the Public Relations Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment, professionalism, and active contributions to building and strengthening relationships with external organizations and individuals, supporting external communications, and enhancing the team's public presence and professional image. We extend our sincere appreciation and wish her continued success in her future endeavors.",
    },
  },
  hr: {
    ar: {
      male: 'تقديراً لمساهمته القيّمة وجهوده المخلصة في العمل التطوعي ضمن قسم الموارد البشرية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامه واحترافيته في متابعة شؤون المتطوعين وتنظيم بياناتهم، وتنسيق عمليات الاستقطاب والتقييم، والمساهمة في تعزيز الانضباط الإداري ودعم بيئة العمل في الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح في مسيرته القادمة.',
      female: 'تقديراً لمساهمتها القيّمة وجهودها المخلصة في العمل التطوعي ضمن قسم الموارد البشرية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة تطوعية. وذلك تقديراً لالتزامها واحترافيتها في متابعة شؤون المتطوعين وتنظيم بياناتهم، وتنسيق عمليات الاستقطاب والتقييم، والمساهمة في تعزيز الانضباط الإداري ودعم بيئة العمل في الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح في مسيرتها القادمة.',
    },
    en: {
      male: 'In recognition of his valuable contribution and dedicated volunteer service in the Human Resources Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate his commitment and professionalism in managing volunteer records, coordinating recruitment and follow-up processes, and contributing to organizational efficiency and a supportive team environment. We extend our sincere appreciation and wish him continued success in his future endeavors.',
      female: 'In recognition of her valuable contribution and dedicated volunteer service in the Human Resources Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} volunteer hours. We deeply appreciate her commitment and professionalism in managing volunteer records, coordinating recruitment and follow-up processes, and contributing to organizational efficiency and a supportive team environment. We extend our sincere appreciation and wish her continued success in her future endeavors.',
    },
  },
};

// ─── Participation Certificate Texts (شهادة المشاركة — 12 departments × 4 variants) ───
export const PARTICIPATION_TEMPLATES: Record<string, GenderedTemplateSet> = {
  marketing: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم التسويق خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في دعم الأنشطة التسويقية والترويج لمبادرات الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم التسويق خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في دعم الأنشطة التسويقية والترويج لمبادرات الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Marketing Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in supporting marketing activities and promoting the team's initiatives. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Marketing Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in supporting marketing activities and promoting the team's initiatives. We thank her for her contribution and wish her continued success.",
    },
  },
  design: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم التصميم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في إعداد المواد البصرية ودعم الهوية البصرية للفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم التصميم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في إعداد المواد البصرية ودعم الهوية البصرية للفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Graphic Design Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in preparing visual materials and supporting the team's visual identity. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Graphic Design Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in preparing visual materials and supporting the team's visual identity. We thank her for her contribution and wish her continued success.",
    },
  },
  video: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم المونتاج خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في تحرير وإنتاج المحتوى المرئي ودعم المواد الإعلامية للفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم المونتاج خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في تحرير وإنتاج المحتوى المرئي ودعم المواد الإعلامية للفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Video Editing Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in editing and producing visual content to support the team's media materials. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Video Editing Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in editing and producing visual content to support the team's media materials. We thank her for her contribution and wish her continued success.",
    },
  },
  content: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم الكتابة والتحرير خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في إعداد وتحرير المحتوى وصياغة المواد الكتابية للفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم الكتابة والتحرير خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في إعداد وتحرير المحتوى وصياغة المواد الكتابية للفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Content Writing & Editing Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in preparing, editing, and drafting written content for the team. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Content Writing & Editing Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in preparing, editing, and drafting written content for the team. We thank her for her contribution and wish her continued success.',
    },
  },
  community: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم إدارة المجتمعات خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في إدارة المجتمعات الرقمية وتنظيم التواصل مع الأعضاء. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم إدارة المجتمعات خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في إدارة المجتمعات الرقمية وتنظيم التواصل مع الأعضاء. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Community Management Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in managing digital communities and facilitating member communication. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Community Management Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in managing digital communities and facilitating member communication. We thank her for her contribution and wish her continued success.',
    },
  },
  it: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم تقنية المعلومات (IT) خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في دعم الجوانب التقنية والأدوات الرقمية للفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم تقنية المعلومات (IT) خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في دعم الجوانب التقنية والأدوات الرقمية للفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Information Technology (IT) Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in supporting the team's technical operations and digital tools. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Information Technology (IT) Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in supporting the team's technical operations and digital tools. We thank her for her contribution and wish her continued success.",
    },
  },
  broadcast: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم إدارة البثوث الحية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في تنظيم البثوث الحية ومتابعة تنفيذ أنشطة القسم. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم إدارة البثوث الحية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في تنظيم البثوث الحية ومتابعة تنفيذ أنشطة القسم. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Live Broadcast Management Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in coordinating live broadcasts and supporting department activities. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Live Broadcast Management Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in coordinating live broadcasts and supporting department activities. We thank her for her contribution and wish her continued success.',
    },
  },
  support: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم الدعم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في الرد على استفسارات الطلاب وتقديم المعلومات والتوجيهات اللازمة لهم. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم الدعم خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في الرد على استفسارات الطلاب وتقديم المعلومات والتوجيهات اللازمة لهم. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Support Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in responding to student inquiries and providing helpful guidance. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Support Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in responding to student inquiries and providing helpful guidance. We thank her for her contribution and wish her continued success.',
    },
  },
  grants: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم البحث عن المنح خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في البحث عن المنح والفرص التعليمية وتقديمها للطلاب. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم البحث عن المنح خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في البحث عن المنح والفرص التعليمية وتقديمها للطلاب. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Grant Research Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in researching scholarships and educational opportunities for students. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Grant Research Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in researching scholarships and educational opportunities for students. We thank her for her contribution and wish her continued success.',
    },
  },
  tasks: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم إدارة المهام خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في تنظيم ومتابعة المهام ودعم سير العمل في الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم إدارة المهام خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في تنظيم ومتابعة المهام ودعم سير العمل في الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Task Management Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in organizing and tracking tasks to support the team's workflow. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Task Management Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in organizing and tracking tasks to support the team's workflow. We thank her for her contribution and wish her continued success.",
    },
  },
  pr: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم العلاقات العامة خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في دعم التواصل الخارجي وتعزيز علاقات الفريق. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم العلاقات العامة خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في دعم التواصل الخارجي وتعزيز علاقات الفريق. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: 'In appreciation of his volunteer participation with Molim Team in the Public Relations Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in supporting external communications and building team relationships. We thank him for his contribution and wish him continued success.',
      female: 'In appreciation of her volunteer participation with Molim Team in the Public Relations Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in supporting external communications and building team relationships. We thank her for her contribution and wish her continued success.',
    },
  },
  hr: {
    ar: {
      male: 'تقديراً لمشاركته التطوعية في فريق ملم ضمن قسم الموارد البشرية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونه في متابعة شؤون المتطوعين وتنظيم بياناتهم ودعم بيئة العمل. مع خالص الشكر والتقدير، ونتمنى له دوام التوفيق والنجاح.',
      female: 'تقديراً لمشاركتها التطوعية في فريق ملم ضمن قسم الموارد البشرية خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وتعاونها في متابعة شؤون المتطوعين وتنظيم بياناتهم ودعم بيئة العمل. مع خالص الشكر والتقدير، ونتمنى لها دوام التوفيق والنجاح.',
    },
    en: {
      male: "In appreciation of his volunteer participation with Molim Team in the Human Resources Department from {{startDateEn}} to {{endDateEn}}, and his cooperation in managing volunteer records and supporting the team's work environment. We thank him for his contribution and wish him continued success.",
      female: "In appreciation of her volunteer participation with Molim Team in the Human Resources Department from {{startDateEn}} to {{endDateEn}}, and her cooperation in managing volunteer records and supporting the team's work environment. We thank her for her contribution and wish her continued success.",
    },
  },
};

// ─── Experience Certificate Texts (شهادة الخبرة — Section 8 & Page 28) ───
export const EXPERIENCE_TEMPLATE: GenderedTemplateSet = {
  ar: {
    male: 'يشهد فريق ملم بأن المتطوع قد عمل ضمن الفريق في قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة عمل. وقد أظهر خلال هذه الفترة التزاماً وتعاوناً في إنجاز المهام الموكلة ودعم أنشطة الفريق، متمنين دوام التوفيق والنجاح.',
    female: 'يشهد فريق ملم بأن المتطوعة قد عملت ضمن الفريق في قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، بإجمالي {{hours}} ساعة عمل. وقد أظهرت خلال هذه الفترة التزاماً وتعاوناً في إنجاز المهام الموكلة ودعم أنشطة الفريق، متمنين دوام التوفيق والنجاح.',
  },
  en: {
    male: "This is to certify that the member worked with Molim Team in the {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} working hours. During this period, he demonstrated commitment and cooperation in fulfilling assigned tasks and supporting the team's activities. We wish him continued success.",
    female: "This is to certify that the member worked with Molim Team in the {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} working hours. During this period, she demonstrated commitment and cooperation in fulfilling assigned tasks and supporting the team's activities. We wish her continued success.",
  },
};

// ─── Volunteer of the Month Texts (شهادة متطوع الشهر — Section 10 & Page 27) ───
export const VOLUNTEER_OF_MONTH_TEMPLATE: GenderedTemplateSet = {
  ar: {
    male: 'وذلك تقديراً لجهوده المتميزة وعطائه الفعال والدؤوب في العمل التطوعي، ونظير تميزه الاستثنائي وكفاءته العالية التي أهلته بكل استحقاق لنيل لقب أفضل متطوع لشهر «{{monthAr}}»، حيث ساهم بشكل كبير وملموس في دعم مسيرة المنصة وتحقيق أهداف الفريق وترك أثر إيجابي ملهم يحتذى به في كافة المهام الموكلة إليه. شاكرين له هذا العطاء المستمر مع تمنياتنا له بالتوفيق والنجاح الدائم في مسيرته القادمة.',
    female: 'وذلك تقديراً لجهودها المتميزة وعطائها الفعال والدؤوب في العمل التطوعي، ونظير تميزها الاستثنائي وكفاءتها العالية التي أهلتها بكل استحقاق لنيل لقب أفضل متطوعة لشهر «{{monthAr}}»، حيث ساهمت بشكل كبير وملموس في دعم مسيرة المنصة وتحقيق أهداف الفريق وتركت أثراً إيجابياً ملهماً يُحتذى به في كافة المهام الموكلة إليها. شاكرين لها هذا العطاء المستمر مع تمنياتنا لها بالتوفيق والنجاح الدائم في مسيرتها القادمة.',
  },
  en: {
    male: "In recognition of his outstanding efforts, dedicated contribution to volunteer work, and exceptional competence that rightfully earned him the title of Volunteer of the Month for {{monthEn}}. He has made a significant and tangible impact in supporting the platform's journey, achieving the team's goals, and setting an inspiring example in all assigned tasks. We thank him for his continuous dedication and wish him lasting success in his future endeavors.",
    female: "In recognition of her outstanding efforts, dedicated contribution to volunteer work, and exceptional competence that rightfully earned her the title of Volunteer of the Month for {{monthEn}}. She has made a significant and tangible impact in supporting the platform's journey, achieving the team's goals, and setting an inspiring example in all assigned tasks. We thank her for her continuous dedication and wish her lasting success in her future endeavors.",
  },
};

// ─── Manager / Administrator of the Month Texts (شهادة إداري الشهر — Section 11 & Page 27) ───
export const MANAGER_OF_MONTH_TEMPLATE: GenderedTemplateSet = {
  ar: {
    male: 'وذلك تقديراً لجهوده المتميزة وعطائه الفعّال والدؤوب في العمل التطوعي، ونظير تميزه الاستثنائي وكفاءته العالية التي أهلته بكل استحقاق لنيل لقب أفضل إداري لشهر «{{monthAr}}»، حيث ساهم بشكل كبير وملموس في دعم مسيرة المنصة وتحقيق أهداف الفريق وترك أثر إيجابي ملهم يحتذى به في كافة المهام الموكلة إليه. شاكرين له هذا العطاء المستمر مع تمنياتنا له بالتوفيق والنجاح الدائم في مسيرته القادمة.',
    female: 'وذلك تقديراً لجهودها المتميزة وعطائها الفعّال والدؤوب في العمل التطوعي، ونظير تميزها الاستثنائي وكفاءتها العالية التي أهلتها بكل استحقاق لنيل لقب أفضل إدارية لشهر «{{monthAr}}»، حيث ساهمت بشكل كبير وملموس في دعم مسيرة المنصة وتحقيق أهداف الفريق وتركت أثراً إيجابياً ملهماً يحتذى به في كافة المهام الموكلة إليها. شاكرين لها هذا العطاء المستمر مع تمنياتنا لها بالتوفيق والنجاح الدائم في مسيرتها القادمة.',
  },
  en: {
    male: "In recognition of his outstanding leadership, dedicated volunteer efforts, and exceptional competence that rightfully earned him the title of Administrator of the Month for {{monthEn}}. He has made a significant and tangible impact in supporting the platform's growth, achieving the team's objectives, and setting an inspiring standard across all assigned responsibilities. We thank him for his continuous dedication and wish him lasting success in his future endeavors.",
    female: "In recognition of her outstanding leadership, dedicated volunteer efforts, and exceptional competence that rightfully earned her the title of Administrator of the Month for {{monthEn}}. She has made a significant and tangible impact in supporting the platform's growth, achieving the team's objectives, and setting an inspiring standard across all assigned responsibilities. We thank her for her continuous dedication and wish her lasting success in her future endeavors.",
  },
};

// ─── Recommendation Letter Texts — Scholarships & Admissions (40+ hours) ───
export const RECOMMENDATION_SCHOLARSHIP_TEMPLATE: GenderedTemplateSet = {
  ar: {
    male: `يسرّ إدارة فريق مُلم التطوعي أن توصي بكل ثقة وتقدير بالطالب **{{nameAr}}**، الذي تطوّع معنا ضمن قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وأتمّ خلالها ما مجموعه {{hours}} ساعة تطوعية فاعلة.

طوال فترة عمله معنا، أظهر {{nameAr}} التزاماً استثنائياً، ومبادرة عالية، وقدرة لافتة على التعلّم السريع والعمل الجماعي، إلى جانب حرصه الدائم على إنجاز المهام الموكلة إليه بأعلى معايير الدقة والجودة، مما كان له أثر ملموس في دعم رسالة منصة مُلم وخدمة الطلاب العرب الطموحين.

بناءً على أدائه المتميز وشغفه بالتطوير الأكاديمي والمهني، فإننا نوصي بشدة بقبوله في برامج المنح الدراسية والقبول الجامعي التي يتقدم إليها، وكلنا ثقة بأنه سيكون إضافة نوعية ومتميزة أينما حلّ.

لأي استفسارات إضافية، يسعدنا تواصلكم معنا عبر بيانات التواصل الرسمية الموضحة أدناه.`,
    female: `يسرّ إدارة فريق مُلم التطوعي أن توصي بكل ثقة وتقدير بالطالبة **{{nameAr}}**، التي تطوّعت معنا ضمن قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وأتمّت خلالها ما مجموعه {{hours}} ساعة تطوعية فاعلة.

طوال فترة عملها معنا، أظهرت {{nameAr}} التزاماً استثنائياً، ومبادرة عالية، وقدرة لافتة على التعلّم السريع والعمل الجماعي، إلى جانب حرصها الدائم على إنجاز المهام الموكلة إليها بأعلى معايير الدقة والجودة، مما كان له أثر ملموس في دعم رسالة منصة مُلم وخدمة الطلاب العرب الطموحين.

بناءً على أدائها المتميز وشغفها بالتطوير الأكاديمي والمهني، فإننا نوصي بشدة بقبولها في برامج المنح الدراسية والقبول الجامعي التي تتقدم إليها، وكلنا ثقة بأنها ستكون إضافة نوعية ومتميزة أينما حلّت.

لأي استفسارات إضافية، يسعدنا تواصلكم معنا عبر بيانات التواصل الرسمية الموضحة أدناه.`,
  },
  en: {
    male: `It is with great pleasure and confidence that the Molim Volunteer Team recommends **{{nameEn}}**, who volunteered with us in the {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} verified volunteer hours.

Throughout his time with Molim, {{nameEn}} consistently demonstrated exceptional dedication, strong initiative, and an impressive ability to collaborate effectively while delivering high-quality work on schedule. His contributions played a meaningful role in advancing Molim's mission of empowering Arab students to access global educational opportunities.

Given his strong work ethic, intellectual curiosity, and commitment to excellence, we strongly recommend him for admission and scholarship opportunities. We are confident that he will bring significant value to any academic institution he joins.

Please feel free to contact us using the official details below should you require any additional information.`,
    female: `It is with great pleasure and confidence that the Molim Volunteer Team recommends **{{nameEn}}**, who volunteered with us in the {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} verified volunteer hours.

Throughout her time with Molim, {{nameEn}} consistently demonstrated exceptional dedication, strong initiative, and an impressive ability to collaborate effectively while delivering high-quality work on schedule. Her contributions played a meaningful role in advancing Molim's mission of empowering Arab students to access global educational opportunities.

Given her strong work ethic, intellectual curiosity, and commitment to excellence, we strongly recommend her for admission and scholarship opportunities. We are confident that she will bring significant value to any academic institution she joins.

Please feel free to contact us using the official details below should you require any additional information.`,
  },
};

// ─── Recommendation Letter Texts — Employment & Career (100+ hours) ───
export const RECOMMENDATION_JOB_TEMPLATE: GenderedTemplateSet = {
  ar: {
    male: `تشهد إدارة فريق مُلم التطوعي وتوصي بكل ثقة بالأستاذ **{{nameAr}}**، الذي عمل معنا ضمن قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وأتمّ خلالها ما مجموعه {{hours}} ساعة عمل تطوعي موثقة.

خلال فترة انضمامه للفريق، أثبت {{nameAr}} كفاءة مهنية عالية، وانضباطاً لافتاً في الالتزام بالمواعيد، وقدرة ممتازة على إدارة المسؤوليات والعمل تحت الضغط بروح الفريق الواحد. كما تميّز بمهاراته العملية، وسرعة استيعابه، ومساهمته الفاعلة في تطوير مخرجات القسم وتحقيق أهداف المبادرة باحترافية عالية.

انطلاقاً من خبرتنا المباشرة في العمل معه، نوصي بشدة بتوظيفه والاستفادة من قدراته، ونؤكد أنه سيشكّل قيمة مضافة حقيقية لأي فريق عمل أو مؤسسة ينضم إليها.

لأي استفسار أو تحقق إضافي، يسعدنا تواصلكم معنا عبر القنوات الرسمية الموضحة أدناه.`,
    female: `تشهد إدارة فريق مُلم التطوعي وتوصي بكل ثقة بالأستاذة **{{nameAr}}**، التي عملت معنا ضمن قسم {{departmentAr}} خلال الفترة من {{startDateAr}} إلى {{endDateAr}}، وأتمّت خلالها ما مجموعه {{hours}} ساعة عمل تطوعي موثقة.

خلال فترة انضمامها للفريق، أثبتت {{nameAr}} كفاءة مهنية عالية، وانضباطاً لافتاً في الالتزام بالمواعيد، وقدرة ممتازة على إدارة المسؤوليات والعمل تحت الضغط بروح الفريق الواحد. كما تميّزت بمهاراتها العملية، وسرعة استيعابها، ومساهمتها الفاعلة في تطوير مخرجات القسم وتحقيق أهداف المبادرة باحترافية عالية.

انطلاقاً من خبرتنا المباشرة في العمل معها، نوصي بشدة بتوظيفها والاستفادة من قدراتها، ونؤكد أنها ستشكّل قيمة مضافة حقيقية لأي فريق عمل أو مؤسسة تنضم إليها.

لأي استفسار أو تحقق إضافي، يسعدنا تواصلكم معنا عبر القنوات الرسمية الموضحة أدناه.`,
  },
  en: {
    male: `The Molim Volunteer Team is pleased to strongly recommend **{{nameEn}}** for prospective employment opportunities. He contributed significantly to our {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} verified hours of dedicated service.

During his tenure with Molim, {{nameEn}} consistently exhibited strong professionalism, reliability, and ownership of his responsibilities. He excelled at managing tasks efficiently, meeting tight deadlines, and collaborating seamlessly across teams while maintaining high standards of quality and integrity.

Based on our direct experience working with him, we wholeheartedly recommend him for any professional role aligned with his skills and career ambitions. We are certain he will be a valuable asset to your organization.

Should you require further details or verification, please do not hesitate to reach out via the official contact details below.`,
    female: `The Molim Volunteer Team is pleased to strongly recommend **{{nameEn}}** for prospective employment opportunities. She contributed significantly to our {{departmentEn}} Department from {{startDateEn}} to {{endDateEn}}, completing a total of {{hours}} verified hours of dedicated service.

During her tenure with Molim, {{nameEn}} consistently exhibited strong professionalism, reliability, and ownership of her responsibilities. She excelled at managing tasks efficiently, meeting tight deadlines, and collaborating seamlessly across teams while maintaining high standards of quality and integrity.

Based on our direct experience working with her, we wholeheartedly recommend her for any professional role aligned with her skills and career ambitions. We are certain she will be a valuable asset to your organization.

Should you require further details or verification, please do not hesitate to reach out via the official contact details below.`,
  },
};

// ─── Formatting & Resolution Helpers ─────────────────────────────────────────

export function formatIsoDateAr(isoDate: string): string {
  if (!isoDate) return '(تاريخ البدء)';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return isoDate;
  const m = MONTHS[month];
  return m ? `${day} ${m.ar} ${year}` : isoDate;
}

export function formatIsoDateEn(isoDate: string): string {
  if (!isoDate) return '(Date)';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return isoDate;
  const m = MONTHS[month];
  return m ? `${m.en} ${day}, ${year}` : isoDate;
}

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentMonthIndex(): number {
  return new Date().getMonth();
}

export interface TemplateVariables {
  nameAr?: string;
  nameEn?: string;
  departmentId: string;
  gender: Gender;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  hours: string;
  monthIndex: number; // 0-11
  boldVariables?: boolean;
}

export function getRawTemplate(
  certTypeId: CertTypeId,
  departmentId: string,
  gender: Gender
): { ar: string; en: string } {
  if (certTypeId === 'custom') {
    return { ar: '', en: '' };
  }
  if (certTypeId === 'volunteer') {
    const set = VOLUNTEER_TEMPLATES[departmentId] || VOLUNTEER_TEMPLATES.it;
    return { ar: set.ar[gender], en: set.en[gender] };
  }
  if (certTypeId === 'participation') {
    const set = PARTICIPATION_TEMPLATES[departmentId] || PARTICIPATION_TEMPLATES.it;
    return { ar: set.ar[gender], en: set.en[gender] };
  }
  if (certTypeId === 'experience') {
    return { ar: EXPERIENCE_TEMPLATE.ar[gender], en: EXPERIENCE_TEMPLATE.en[gender] };
  }
  if (certTypeId === 'recommendation-scholarship') {
    return {
      ar: RECOMMENDATION_SCHOLARSHIP_TEMPLATE.ar[gender],
      en: RECOMMENDATION_SCHOLARSHIP_TEMPLATE.en[gender],
    };
  }
  if (certTypeId === 'recommendation-job') {
    return {
      ar: RECOMMENDATION_JOB_TEMPLATE.ar[gender],
      en: RECOMMENDATION_JOB_TEMPLATE.en[gender],
    };
  }
  if (certTypeId === 'volunteer-of-month') {
    return { ar: VOLUNTEER_OF_MONTH_TEMPLATE.ar[gender], en: VOLUNTEER_OF_MONTH_TEMPLATE.en[gender] };
  }
  if (certTypeId === 'manager-of-month') {
    return { ar: MANAGER_OF_MONTH_TEMPLATE.ar[gender], en: MANAGER_OF_MONTH_TEMPLATE.en[gender] };
  }
  return { ar: '', en: '' };
}

export function resolveCertificateTexts(
  certTypeId: CertTypeId,
  vars: TemplateVariables,
  customRawOverride?: { ar?: string; en?: string }
): { ar: string; en: string } {
  const raw = getRawTemplate(certTypeId, vars.departmentId, vars.gender);
  const rawAr = customRawOverride?.ar ?? raw.ar;
  const rawEn = customRawOverride?.en ?? raw.en;

  const dept = DEPARTMENTS.find((d) => d.id === vars.departmentId) || DEPARTMENTS[0];
  const month = MONTHS[vars.monthIndex] || MONTHS[getCurrentMonthIndex()];

  const wrap = (val: string) => (vars.boldVariables && val ? `**${val}**` : val);

  const nameArVal = vars.nameAr?.trim() ? vars.nameAr.trim() : '(اسم المتطوع)';
  const nameEnVal = vars.nameEn?.trim() ? vars.nameEn.trim() : '(Volunteer Name)';
  const startAr = vars.startDate ? wrap(formatIsoDateAr(vars.startDate)) : '(تاريخ البدء)';
  const endAr = vars.endDate ? wrap(formatIsoDateAr(vars.endDate)) : '(تاريخ الانتهاء)';
  const startEn = vars.startDate ? wrap(formatIsoDateEn(vars.startDate)) : '(Start Date)';
  const endEn = vars.endDate ? wrap(formatIsoDateEn(vars.endDate)) : '(End Date)';
  const hoursVal = vars.hours ? wrap(String(vars.hours).trim()) : '(عدد الساعات)';
  const hoursEnVal = vars.hours ? wrap(String(vars.hours).trim()) : '(Hours)';
  const deptAr = wrap(dept.labelAr);
  const deptEn = wrap(dept.labelEn);
  const monthAr = wrap(month.ar);
  const monthEn = wrap(month.en);

  const ar = rawAr
    .replace(/\{\{nameAr\}\}/g, nameArVal)
    .replace(/\{\{startDateAr\}\}/g, startAr)
    .replace(/\{\{endDateAr\}\}/g, endAr)
    .replace(/\{\{hours\}\}/g, hoursVal)
    .replace(/\{\{departmentAr\}\}/g, deptAr)
    .replace(/\{\{monthAr\}\}/g, monthAr);

  const en = rawEn
    .replace(/\{\{nameEn\}\}/g, nameEnVal)
    .replace(/\{\{startDateEn\}\}/g, startEn)
    .replace(/\{\{endDateEn\}\}/g, endEn)
    .replace(/\{\{hours\}\}/g, hoursEnVal)
    .replace(/\{\{departmentEn\}\}/g, deptEn)
    .replace(/\{\{monthEn\}\}/g, monthEn);

  return { ar, en };
}

export function checkHoursEligibility(
  certTypeId: CertTypeId,
  hoursStr: string
): { eligible: boolean; minHours: number; currentHours: number; reason?: string } {
  const config = CERT_TYPE_MAP[certTypeId];
  if (!config || config.minHours <= 0) {
    return { eligible: true, minHours: 0, currentHours: Number(hoursStr) || 0 };
  }
  const parsed = Number(hoursStr);
  if (!hoursStr.trim() || Number.isNaN(parsed) || parsed < 0) {
    return {
      eligible: false,
      minHours: config.minHours,
      currentHours: 0,
      reason: `يتطلب هذا النوع إدخال عدد الساعات (${config.minHours} ساعة فأكثر).`,
    };
  }
  if (parsed < config.minHours) {
    return {
      eligible: false,
      minHours: config.minHours,
      currentHours: parsed,
      reason: `غير مؤهل: عدد الساعات الحالي (${parsed}) أقل من الحد الأدنى المطلوب (${config.minHours} ساعة).`,
    };
  }
  return { eligible: true, minHours: config.minHours, currentHours: parsed };
}
