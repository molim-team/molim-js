export const ALL_SECTIONS = [
  'overview',
  'scholarships',
  'library',
  'majors',
  'training',
  'partnerships',
  'ambassadors',
  'volunteers',
  'inbox',
  'broadcasts',
  'certificates',
  'access',
] as const;

export type SectionKey = (typeof ALL_SECTIONS)[number];

export interface PermissionItem {
  key: string;
  label: string;
  description?: string;
}

export interface SectionPermissionGroup {
  section: SectionKey;
  label: string;
  description: string;
  permissions: PermissionItem[];
}

export const SECTION_LABELS: Record<SectionKey, string> = {
  overview: 'نظرة عامة',
  scholarships: 'المنح الدراسية',
  library: 'الدلائل والمكتبة',
  majors: 'التخصصات الجامعية',
  training: 'البرامج التدريبية',
  partnerships: 'الشركات والشراكات',
  ambassadors: 'سفراء مُلِم',
  volunteers: 'طلبات التطوع',
  inbox: 'الوارد (الاقتراحات والقصص)',
  broadcasts: 'الإعلانات والبث',
  certificates: 'إصدار الشهادات',
  access: 'الحسابات والرتب والرموز',
};

export const CERT_TYPE_PERMISSIONS: Record<
  string,
  { permKey: string; labelAr: string; labelEn: string }
> = {
  'شهادة تطوع': {
    permKey: 'certificates.issue_volunteer',
    labelAr: 'شهادة تطوع',
    labelEn: 'Volunteer Certificate',
  },
  'شهادة خبرة': {
    permKey: 'certificates.issue_experience',
    labelAr: 'شهادة خبرة',
    labelEn: 'Experience Certificate',
  },
  'شهادة مشاركة': {
    permKey: 'certificates.issue_participation',
    labelAr: 'شهادة مشاركة',
    labelEn: 'Participation Certificate',
  },
  'شهادة متطوع الشهر': {
    permKey: 'certificates.issue_volunteer_month',
    labelAr: 'شهادة متطوع الشهر',
    labelEn: 'Volunteer of the Month Certificate',
  },
  'شهادة إداري الشهر': {
    permKey: 'certificates.issue_manager_month',
    labelAr: 'شهادة إداري الشهر',
    labelEn: 'Manager of the Month Certificate',
  },
  'خطاب توصية (منح وقبول جامعي)': {
    permKey: 'certificates.issue_recommendation',
    labelAr: 'خطاب توصية (منح وقبول جامعي)',
    labelEn: 'Recommendation Letter (Scholarships & Admissions)',
  },
  'خطاب توصية (توظيف ومهني)': {
    permKey: 'certificates.issue_recommendation',
    labelAr: 'خطاب توصية (توظيف ومهني)',
    labelEn: 'Recommendation Letter (Employment)',
  },
};

export const CUSTOM_CERT_PERMISSION = 'certificates.issue_custom';

export function getCertTypePermission(certType: string, certTypeKey?: string): string {
  if (certTypeKey === 'custom') return CUSTOM_CERT_PERMISSION;
  if (
    certTypeKey === 'recommendation-scholarship' ||
    certTypeKey === 'recommendation-job' ||
    certTypeKey === 'recommendation'
  ) {
    return 'certificates.issue_recommendation';
  }
  const matched = CERT_TYPE_PERMISSIONS[certType?.trim()];
  if (matched) return matched.permKey;
  if ((certType || '').includes('توصية') || (certType || '').toLowerCase().includes('recommendation')) {
    return 'certificates.issue_recommendation';
  }
  return CUSTOM_CERT_PERMISSION;
}

export const PERMISSION_GROUPS: SectionPermissionGroup[] = [
  {
    section: 'overview',
    label: SECTION_LABELS.overview,
    description: 'الصفحة الرئيسية والإحصائيات العامة للمنصة',
    permissions: [
      { key: 'overview.view', label: 'عرض النظرة العامة والإحصائيات' },
    ],
  },
  {
    section: 'scholarships',
    label: SECTION_LABELS.scholarships,
    description: 'إدارة المنح الدراسية وتحديث حالتها وإشعار المشتركين',
    permissions: [
      { key: 'scholarships.view', label: 'عرض قائمة المنح' },
      { key: 'scholarships.create', label: 'إضافة منحة جديدة' },
      { key: 'scholarships.edit', label: 'تعديل المنح الحالية' },
      { key: 'scholarships.toggle_open', label: 'فتح / إغلاق التقديم للمنحة' },
      { key: 'scholarships.delete', label: 'حذف المنح' },
      { key: 'scholarships.notify', label: 'إرسال إشعار منحة للمشتركين' },
    ],
  },
  {
    section: 'library',
    label: SECTION_LABELS.library,
    description: 'إدارة الأدلة التعليمية وملفات PDF والتصنيفات',
    permissions: [
      { key: 'library.view', label: 'عرض الأدلة والمكتبة' },
      { key: 'library.create', label: 'إضافة دليل جديد' },
      { key: 'library.edit', label: 'تعديل الأدلة' },
      { key: 'library.delete', label: 'حذف الأدلة' },
      { key: 'library.upload', label: 'رفع ملفات PDF / مستندات' },
      { key: 'library.categories', label: 'إضافة وتعديل التصنيفات' },
    ],
  },
  {
    section: 'majors',
    label: SECTION_LABELS.majors,
    description: 'إدارة موسوعة التخصصات الجامعية',
    permissions: [
      { key: 'majors.view', label: 'عرض التخصصات' },
      { key: 'majors.create', label: 'إضافة تخصص جديد' },
      { key: 'majors.edit', label: 'تعديل التخصصات' },
      { key: 'majors.delete', label: 'حذف التخصصات' },
    ],
  },
  {
    section: 'training',
    label: SECTION_LABELS.training,
    description: 'إدارة البرامج التدريبية والفيديوهات والوحدات والاختبارات',
    permissions: [
      { key: 'training.view', label: 'عرض البرامج التدريبية' },
      { key: 'training.create', label: 'إنشاء برنامج تدريبي جديد' },
      { key: 'training.edit', label: 'تعديل بيانات البرنامج الأساسية' },
      { key: 'training.manage_media', label: 'إدارة الفيديوهات والبثوث والروابط' },
      { key: 'training.manage_modules', label: 'إدارة الوحدات والمحتوى الداخلي' },
      { key: 'training.manage_questions', label: 'إدارة أسئلة الاختبار التقييمي' },
      { key: 'training.delete', label: 'حذف البرامج التدريبية' },
    ],
  },
  {
    section: 'partnerships',
    label: SECTION_LABELS.partnerships,
    description: 'إدارة الشركاء المعتمدين ومراجعة طلبات الشراكة الواردة',
    permissions: [
      { key: 'partnerships.view', label: 'عرض الشركاء والطلبات' },
      { key: 'partnerships.create', label: 'إضافة شركة / شريك جديد' },
      { key: 'partnerships.edit', label: 'تعديل بيانات الشركاء' },
      { key: 'partnerships.delete', label: 'حذف الشركاء' },
      { key: 'partnerships.requests', label: 'مراجعة وتحديث حالة طلبات الشراكة' },
    ],
  },
  {
    section: 'ambassadors',
    label: SECTION_LABELS.ambassadors,
    description: 'مراجعة طلبات برنامج سفراء مُلِم وتصنيفها وإرسال رسائل القبول والرد',
    permissions: [
      { key: 'ambassadors.view', label: 'عرض طلبات السفراء وتصنيفاتها' },
      { key: 'ambassadors.review', label: 'تحديث حالة طلبات السفراء والملاحظات' },
      { key: 'ambassadors.email', label: 'إرسال رسائل بريد إلكتروني للسفراء' },
      { key: 'ambassadors.delete', label: 'حذف طلبات السفراء' },
    ],
  },
  {
    section: 'volunteers',
    label: SECTION_LABELS.volunteers,
    description: 'مراجعة طلبات المتطوعين الجدد وتصنيفها حسب الخبرة وإرسال رسائل القبول والرد',
    permissions: [
      { key: 'volunteers.view', label: 'عرض طلبات التطوع وتصنيفاتها' },
      { key: 'volunteers.review', label: 'تحديث حالة طلبات التطوع والملاحظات' },
      { key: 'volunteers.email', label: 'إرسال رسائل بريد إلكتروني للمتطوعين' },
      { key: 'volunteers.delete', label: 'حذف طلبات التطوع' },
    ],
  },
  {
    section: 'inbox',
    label: SECTION_LABELS.inbox,
    description: 'مراجعة مساهمات المستخدمين واعتماد قصص المقبولين',
    permissions: [
      { key: 'inbox.view', label: 'عرض الوارد والاقتراحات' },
      { key: 'inbox.review', label: 'تحديث حالات الاقتراحات' },
      { key: 'inbox.publish_stories', label: 'اعتماد ونشر / إلغاء نشر قصص المقبولين' },
      { key: 'inbox.convert', label: 'تحويل الاقتراحات إلى أدلة أو تخصصات' },
    ],
  },
  {
    section: 'broadcasts',
    label: SECTION_LABELS.broadcasts,
    description: 'إرسال النشرات والإعلانات البريدية للجمهور',
    permissions: [
      { key: 'broadcasts.view', label: 'عرض صفحة البث والإحصائيات' },
      { key: 'broadcasts.test', label: 'إرسال إيميل تجريبي فقط' },
      { key: 'broadcasts.send_custom', label: 'الإرسال لقائمة إيميلات مخصصة' },
      { key: 'broadcasts.send_subscribers', label: 'البث لمشتركي الإشعارات' },
      { key: 'broadcasts.send_all', label: 'البث لجميع المسجلين في المنصة' },
    ],
  },
  {
    section: 'certificates',
    label: SECTION_LABELS.certificates,
    description: 'إصدار وإرسال الشهادات حسب نوع الشهادة وعرض السجل',
    permissions: [
      { key: 'certificates.view', label: 'عرض سجل الشهادات المصدرة' },
      { key: 'certificates.issue_volunteer', label: 'إصدار شهادة تطوع' },
      { key: 'certificates.issue_experience', label: 'إصدار شهادة خبرة' },
      { key: 'certificates.issue_participation', label: 'إصدار شهادة مشاركة (عادية)' },
      { key: 'certificates.issue_volunteer_month', label: 'إصدار شهادة متطوع الشهر' },
      { key: 'certificates.issue_manager_month', label: 'إصدار شهادة إداري الشهر' },
      { key: 'certificates.issue_recommendation', label: 'إصدار خطابات التوصية (المنح والوظائف)' },
      { key: 'certificates.issue_custom', label: 'إصدار شهادة بعنوان حر (مخصصة)' },
    ],
  },
  {
    section: 'access',
    label: SECTION_LABELS.access,
    description: 'إدارة حسابات المسؤولين والرتب ورموز الدعوة',
    permissions: [
      { key: 'access.view', label: 'عرض الحسابات ورموز الدعوة' },
      { key: 'access.invites', label: 'توليد وتعطيل رموز الدعوة' },
      { key: 'access.manage_users', label: 'تعديل الرتب والصلاحيات وتفعيل/إيقاف الحسابات' },
      { key: 'access.reset_password', label: 'تغيير كلمات مرور الحسابات' },
    ],
  },
];

export const PERMISSION_GROUP_MAP: Record<SectionKey, SectionPermissionGroup> =
  PERMISSION_GROUPS.reduce(
    (acc, group) => {
      acc[group.section] = group;
      return acc;
    },
    {} as Record<SectionKey, SectionPermissionGroup>
  );

export const ALL_GRANULAR_KEYS: string[] = PERMISSION_GROUPS.flatMap((g) =>
  g.permissions.map((p) => p.key)
);

export interface RolePreset {
  key: string;
  label: string;
  description: string;
  permissions: string[];
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    key: 'super_admin',
    label: 'المشرف العام',
    description: 'صلاحية كاملة على كل الأقسام وإدارة الحسابات والرتب',
    permissions: ['*'],
  },
  {
    key: 'content_lead',
    label: 'مدير المحتوى',
    description: 'صلاحية كاملة على المنح والمكتبة والتخصصات والتدريب',
    permissions: ['overview', 'scholarships', 'library', 'majors', 'training'],
  },
  {
    key: 'scholarships_editor',
    label: 'محرر المنح (إضافة وتعديل فقط)',
    description: 'إضافة وتحديث وفتح/إغلاق المنح بدون حذف',
    permissions: [
      'overview',
      'scholarships.view',
      'scholarships.create',
      'scholarships.edit',
      'scholarships.toggle_open',
    ],
  },
  {
    key: 'scholarships_manager',
    label: 'مسؤول المنح الكامل',
    description: 'إدارة كاملة للمنح بما فيها الحذف وإرسال الإشعارات',
    permissions: ['overview', 'scholarships'],
  },
  {
    key: 'library_editor',
    label: 'مسؤول المكتبة',
    description: 'إدارة الأدلة ورفع ملفات PDF',
    permissions: ['overview', 'library'],
  },
  {
    key: 'training_manager',
    label: 'مسؤول التدريب',
    description: 'إدارة البرامج التدريبية والفيديوهات والوحدات والاختبارات',
    permissions: ['overview', 'training'],
  },
  {
    key: 'partnerships_manager',
    label: 'مسؤول الشراكات',
    description: 'إدارة الشركاء وطلبات الشراكة الواردة',
    permissions: ['overview', 'partnerships', 'inbox.view', 'inbox.review'],
  },
  {
    key: 'hr_certificates',
    label: 'الموارد البشرية والشهادات',
    description: 'إصدار جميع الشهادات ومتابعة الوارد',
    permissions: ['overview', 'certificates', 'inbox'],
  },
  {
    key: 'basic_cert_issuer',
    label: 'مصدر شهادات مشاركة وتطوع فقط',
    description: 'إصدار شهادات المشاركة والتطوع فقط بدون خبرة أو تكريم',
    permissions: [
      'overview',
      'certificates.view',
      'certificates.issue_volunteer',
      'certificates.issue_participation',
    ],
  },
  {
    key: 'broadcast_manager',
    label: 'الإعلام والبث',
    description: 'إرسال النشرات والإعلانات البريدية',
    permissions: ['overview', 'broadcasts'],
  },
  {
    key: 'inbox_reviewer',
    label: 'مراجع الوارد والقصص',
    description: 'مراجعة المساهمات واعتماد قصص المقبولين',
    permissions: ['overview', 'inbox', 'ambassadors', 'volunteers'],
  },
];

/**
 * Checks whether a permission list grants a specific permission key
 * (either a section key like 'scholarships' or a granular key like 'scholarships.create').
 * Backward-compatible: having 'scholarships' grants all 'scholarships.*' keys;
 * having '*' grants everything.
 */
export function checkPermission(
  permissions: string[] | undefined | null,
  permKey: string
): boolean {
  if (!Array.isArray(permissions) || permissions.length === 0) return false;
  if (permissions.includes('*')) return true;
  if (permissions.includes(permKey)) return true;

  // If checking a granular key like 'scholarships.create', parent section 'scholarships' grants it
  const dotIdx = permKey.indexOf('.');
  if (dotIdx > 0) {
    const section = permKey.slice(0, dotIdx);
    if (permissions.includes(section)) return true;
  } else {
    // If checking a section key like 'scholarships', having any 'scholarships.*' grants section access
    const prefix = `${permKey}.`;
    if (permissions.some((p) => p.startsWith(prefix))) return true;
  }

  return false;
}

/**
 * Checks if user has access to view/open a dashboard section at all.
 */
export function hasSectionAccess(
  permissions: string[] | undefined | null,
  section: string
): boolean {
  return checkPermission(permissions, section);
}

/**
 * Checks if user has at least one of the listed permissions.
 */
export function hasAnyPermission(
  permissions: string[] | undefined | null,
  keys: string[]
): boolean {
  return keys.some((k) => checkPermission(permissions, k));
}

/**
 * Expands wildcards ('*') and section-level keys ('scholarships') into explicit granular keys
 * for accurate UI editing.
 */
export function expandPermissions(permissions: string[] | undefined | null): Set<string> {
  const result = new Set<string>();
  if (!Array.isArray(permissions)) return result;
  if (permissions.includes('*')) {
    ALL_GRANULAR_KEYS.forEach((k) => result.add(k));
    return result;
  }
  for (const p of permissions) {
    if (p.includes('.')) {
      result.add(p);
    } else if (p in PERMISSION_GROUP_MAP) {
      const group = PERMISSION_GROUP_MAP[p as SectionKey];
      group.permissions.forEach((item) => result.add(item.key));
    }
  }
  return result;
}

/**
 * Compacts a Set of granular keys back into a clean string[] for storage:
 * - If all granular keys across all sections are present -> ['*']
 * - If all granular keys in a section are present -> [section]
 * - Otherwise keeps the exact granular keys
 */
export function compactPermissions(expanded: Set<string>): string[] {
  if (ALL_GRANULAR_KEYS.every((k) => expanded.has(k))) {
    return ['*'];
  }
  const out: string[] = [];
  for (const group of PERMISSION_GROUPS) {
    const groupKeys = group.permissions.map((p) => p.key);
    const selectedInGroup = groupKeys.filter((k) => expanded.has(k));
    if (selectedInGroup.length === 0) continue;
    if (selectedInGroup.length === groupKeys.length) {
      out.push(group.section);
    } else {
      out.push(...selectedInGroup);
    }
  }
  return out;
}

/**
 * Toggles a single granular permission (e.g. 'scholarships.delete') cleanly.
 * Automatically adds '<section>.view' when enabling any non-view permission in that section,
 * and removes all non-view permissions in that section if '<section>.view' is turned off.
 */
export function toggleGranularPermission(
  currentPermissions: string[] | undefined | null,
  permKey: string
): string[] {
  const expanded = expandPermissions(currentPermissions);
  const dotIdx = permKey.indexOf('.');
  const section = dotIdx > 0 ? (permKey.slice(0, dotIdx) as SectionKey) : null;
  const viewKey = section ? `${section}.view` : null;

  if (expanded.has(permKey)) {
    expanded.delete(permKey);
    // If turning off .view, also turn off other sub-permissions in the same section
    if (section && permKey === viewKey && section in PERMISSION_GROUP_MAP) {
      PERMISSION_GROUP_MAP[section].permissions.forEach((p) => expanded.delete(p.key));
    }
  } else {
    expanded.add(permKey);
    // Turning on any action in a section implies view access to that section
    if (viewKey && section && PERMISSION_GROUP_MAP[section]?.permissions.some((p) => p.key === viewKey)) {
      expanded.add(viewKey);
    }
  }

  return compactPermissions(expanded);
}

/**
 * Toggles an entire section on or off.
 */
export function toggleSectionPermissions(
  currentPermissions: string[] | undefined | null,
  section: SectionKey
): string[] {
  const expanded = expandPermissions(currentPermissions);
  const group = PERMISSION_GROUP_MAP[section];
  if (!group) return compactPermissions(expanded);

  const groupKeys = group.permissions.map((p) => p.key);
  const allSelected = groupKeys.every((k) => expanded.has(k));

  if (allSelected) {
    groupKeys.forEach((k) => expanded.delete(k));
  } else {
    groupKeys.forEach((k) => expanded.add(k));
  }

  return compactPermissions(expanded);
}

/**
 * Returns selected/total count of granular permissions for a given section.
 */
export function getSectionSelectionState(
  permissions: string[] | undefined | null,
  section: SectionKey
): { selected: number; total: number; all: boolean; some: boolean } {
  const group = PERMISSION_GROUP_MAP[section];
  if (!group) return { selected: 0, total: 0, all: false, some: false };
  const expanded = expandPermissions(permissions);
  const total = group.permissions.length;
  const selected = group.permissions.filter((p) => expanded.has(p.key)).length;
  return {
    selected,
    total,
    all: selected === total && total > 0,
    some: selected > 0 && selected < total,
  };
}
