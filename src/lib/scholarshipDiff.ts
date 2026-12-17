import { ExtraSection, ParsedScholarship, extractIsoFromFlag } from './parser';

export interface ScholarshipDraft {
  id: string;
  name?: string;
  title?: string;
  name_en?: string;
  country?: string;
  flag?: string;
  degree?: string;
  language?: string;
  description?: string;
  benefits?: string[];
  requirements?: string[];
  majors?: string[] | string;
  open_date?: string;
  deadline?: string;
  documents?: { required?: string[]; optional?: string[] };
  link?: string;
  open?: boolean;
  notes?: string;
  groupLink?: string;
  discussionLink?: string;
  extraSections?: ExtraSection[];
}

export type ScholarshipFieldKey =
  | 'name'
  | 'name_en'
  | 'country'
  | 'degree'
  | 'language'
  | 'open'
  | 'open_date'
  | 'deadline'
  | 'link'
  | 'description'
  | 'benefits'
  | 'requirements'
  | 'requiredFiles'
  | 'optionalFiles'
  | 'majors'
  | 'notes'
  | 'groupLink'
  | 'discussionLink'
  | 'extraSections';

export const FIELD_LABELS: Record<ScholarshipFieldKey, string> = {
  name: 'اسم المنحة (عربي)',
  name_en: 'الاسم بالإنجليزية',
  country: 'الدولة',
  degree: 'المراحل الدراسية',
  language: 'لغة الدراسة',
  open: 'حالة التقديم',
  open_date: 'تاريخ فتح التقديم',
  deadline: 'آخر موعد للتقديم',
  link: 'رابط التقديم الرسمي',
  description: 'الوصف الكامل للمنحة',
  benefits: 'المزايا والتمويل',
  requirements: 'شروط القبول والتقديم',
  requiredFiles: 'المستندات المطلوبة',
  optionalFiles: 'المستندات الاختيارية',
  majors: 'التخصصات المتاحة',
  notes: 'ملاحظات وتفاصيل إضافية',
  groupLink: 'رابط قناة المنحة',
  discussionLink: 'رابط مجموعة المناقشة',
  extraSections: 'الأقسام الإضافية',
};

export interface FieldDiff {
  key: ScholarshipFieldKey;
  label: string;
  category: 'dates' | 'basic' | 'links' | 'details';
  kind: 'scalar' | 'boolean' | 'list' | 'extraSections';
  oldValue: string | boolean | string[] | ExtraSection[];
  newValue: string | boolean | string[] | ExtraSection[];
  addedItems?: string[];
  removedItems?: string[];
  companionFlag?: string;
  changeType: 'added' | 'modified';
}

const FIELD_ORDER: ScholarshipFieldKey[] = [
  'open',
  'open_date',
  'deadline',
  'name',
  'name_en',
  'country',
  'degree',
  'language',
  'link',
  'groupLink',
  'discussionLink',
  'description',
  'benefits',
  'requirements',
  'requiredFiles',
  'optionalFiles',
  'majors',
  'notes',
  'extraSections',
];

const FIELD_CATEGORY: Record<ScholarshipFieldKey, FieldDiff['category']> = {
  open: 'dates',
  open_date: 'dates',
  deadline: 'dates',
  name: 'basic',
  name_en: 'basic',
  country: 'basic',
  degree: 'basic',
  language: 'basic',
  link: 'links',
  groupLink: 'links',
  discussionLink: 'links',
  description: 'details',
  benefits: 'details',
  requirements: 'details',
  requiredFiles: 'details',
  optionalFiles: 'details',
  majors: 'details',
  notes: 'details',
  extraSections: 'details',
};

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeCommaSeparated(value: string): string {
  return value
    .split(/[،,]/)
    .map((part) => normalizeText(part))
    .filter(Boolean)
    .join('، ');
}

function normalizeList(items?: string[] | string): string[] {
  if (!items) return [];
  const raw = Array.isArray(items)
    ? items
    : items
        .split(/[،,]/)
        .map((s) => s.trim())
        .filter(Boolean);
  return raw.map((item) => normalizeText(String(item || ''))).filter(Boolean);
}

function normalizeUrl(url?: string): string {
  return (url || '').trim().replace(/\/+$/, '');
}

function normalizeExtraSections(sections?: ExtraSection[]): ExtraSection[] {
  if (!Array.isArray(sections)) return [];
  return sections
    .map((sec): ExtraSection | null => {
      const title = normalizeText(sec?.title || '');
      if (!title) return null;
      const items = Array.isArray(sec.items)
        ? sec.items.map((it) => normalizeText(String(it || ''))).filter(Boolean)
        : [];
      const content = (sec.content || '').trim();
      if (sec.type === 'list' && items.length > 0) {
        return { title, type: 'list' as const, items };
      }
      if (content) {
        return { title, type: 'text' as const, content };
      }
      if (items.length > 0) {
        return { title, type: 'list' as const, items };
      }
      return null;
    })
    .filter((x): x is ExtraSection => x !== null);
}

function slugifyEn(nameEn: string): string {
  return nameEn
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function computeScholarshipDiff(
  current: ScholarshipDraft,
  parsed: ParsedScholarship,
  options?: { openExplicit?: boolean }
): FieldDiff[] {
  const diffs: FieldDiff[] = [];

  const checkScalar = (
    key: ScholarshipFieldKey,
    oldRaw: string | undefined,
    newRaw: string | undefined,
    normalizer: (v: string) => string = normalizeText
  ) => {
    const newTrimmed = (newRaw || '').trim();
    if (!newTrimmed) return; // Never propose overwriting existing data with empty value

    const oldTrimmed = (oldRaw || '').trim();
    if (normalizer(oldTrimmed) === normalizer(newTrimmed)) return;

    diffs.push({
      key,
      label: FIELD_LABELS[key],
      category: FIELD_CATEGORY[key],
      kind: 'scalar',
      oldValue: oldTrimmed,
      newValue: newTrimmed,
      changeType: oldTrimmed ? 'modified' : 'added',
    });
  };

  // 1. Open status (only if explicitly stated in the new text)
  const isOpenExplicit = options?.openExplicit ?? parsed.openExplicit === true;
  if (isOpenExplicit && Boolean(parsed.open) !== Boolean(current.open)) {
    diffs.push({
      key: 'open',
      label: FIELD_LABELS.open,
      category: 'dates',
      kind: 'boolean',
      oldValue: Boolean(current.open),
      newValue: Boolean(parsed.open),
      changeType: 'modified',
    });
  }

  // 2. Dates
  checkScalar('open_date', current.open_date, parsed.open_date);
  checkScalar('deadline', current.deadline, parsed.deadline);

  // 3. Basic info
  checkScalar('name', current.name || current.title, parsed.name);
  checkScalar('name_en', current.name_en, parsed.name_en);

  // Country: compare ISO flag codes first to avoid false positives ("السعودية" vs "المملكة العربية السعودية")
  const newCountry = (parsed.country || '').trim();
  if (newCountry) {
    const oldCountry = (current.country || '').trim();
    const oldIso = extractIsoFromFlag(current.flag);
    const newIso = extractIsoFromFlag(parsed.flag);
    const sameIso = Boolean(oldIso && newIso && oldIso === newIso);

    if (!sameIso && normalizeText(oldCountry) !== normalizeText(newCountry)) {
      diffs.push({
        key: 'country',
        label: FIELD_LABELS.country,
        category: 'basic',
        kind: 'scalar',
        oldValue: oldCountry,
        newValue: newCountry,
        companionFlag: parsed.flag || undefined,
        changeType: oldCountry ? 'modified' : 'added',
      });
    }
  }

  checkScalar('degree', current.degree, parsed.degree, normalizeCommaSeparated);
  checkScalar('language', current.language, parsed.language, normalizeCommaSeparated);

  // 4. Links
  checkScalar('link', current.link, parsed.link, normalizeUrl);
  checkScalar('groupLink', current.groupLink, parsed.groupLink, normalizeUrl);
  checkScalar('discussionLink', current.discussionLink, parsed.discussionLink, normalizeUrl);

  // 5. Description & Notes
  checkScalar('description', current.description, parsed.description);
  checkScalar('notes', current.notes, parsed.notes);

  // 6. List fields
  const checkList = (
    key: 'benefits' | 'requirements' | 'requiredFiles' | 'optionalFiles' | 'majors',
    oldRaw: string[] | string | undefined,
    newRaw: string[] | undefined
  ) => {
    const newItems = normalizeList(newRaw);
    if (newItems.length === 0) return;

    const oldItems = normalizeList(oldRaw);
    const sameOrderAndContent =
      oldItems.length === newItems.length &&
      oldItems.every((item, idx) => item === newItems[idx]);

    if (sameOrderAndContent) return;

    const oldSet = new Set(oldItems);
    const newSet = new Set(newItems);
    const addedItems = newItems.filter((item) => !oldSet.has(item));
    const removedItems = oldItems.filter((item) => !newSet.has(item));

    diffs.push({
      key,
      label: FIELD_LABELS[key],
      category: 'details',
      kind: 'list',
      oldValue: oldItems,
      newValue: newItems,
      addedItems,
      removedItems,
      changeType: oldItems.length > 0 ? 'modified' : 'added',
    });
  };

  checkList('benefits', current.benefits, parsed.benefits);
  checkList('requirements', current.requirements, parsed.requirements);
  checkList('requiredFiles', current.documents?.required, parsed.requiredFiles);
  checkList('optionalFiles', current.documents?.optional, parsed.optionalFiles);
  checkList('majors', current.majors, parsed.majors);

  // 7. Extra sections
  const newExtra = normalizeExtraSections(parsed.extraSections);
  if (newExtra.length > 0) {
    const oldExtra = normalizeExtraSections(current.extraSections);
    if (JSON.stringify(oldExtra) !== JSON.stringify(newExtra)) {
      diffs.push({
        key: 'extraSections',
        label: FIELD_LABELS.extraSections,
        category: 'details',
        kind: 'extraSections',
        oldValue: oldExtra,
        newValue: newExtra,
        changeType: oldExtra.length > 0 ? 'modified' : 'added',
      });
    }
  }

  // Sort deterministically by FIELD_ORDER
  const orderMap = new Map(FIELD_ORDER.map((k, idx) => [k, idx]));
  diffs.sort((a, b) => (orderMap.get(a.key) ?? 99) - (orderMap.get(b.key) ?? 99));

  return diffs;
}

export function applySelectedDiffs(
  current: ScholarshipDraft,
  diffs: FieldDiff[],
  selectedKeys: Set<ScholarshipFieldKey>
): ScholarshipDraft {
  const next: ScholarshipDraft = {
    ...current,
    documents: {
      required: [...(current.documents?.required || [])],
      optional: [...(current.documents?.optional || [])],
    },
  };

  for (const diff of diffs) {
    if (!selectedKeys.has(diff.key)) continue;

    switch (diff.key) {
      case 'name':
        next.name = String(diff.newValue || '');
        break;
      case 'name_en':
        next.name_en = String(diff.newValue || '');
        break;
      case 'country':
        next.country = String(diff.newValue || '');
        if (diff.companionFlag) {
          next.flag = diff.companionFlag;
        }
        break;
      case 'degree':
        next.degree = String(diff.newValue || '');
        break;
      case 'language':
        next.language = String(diff.newValue || '');
        break;
      case 'open':
        next.open = Boolean(diff.newValue);
        break;
      case 'open_date':
        next.open_date = String(diff.newValue || '');
        break;
      case 'deadline':
        next.deadline = String(diff.newValue || '');
        break;
      case 'link':
        next.link = String(diff.newValue || '');
        break;
      case 'groupLink':
        next.groupLink = String(diff.newValue || '');
        break;
      case 'discussionLink':
        next.discussionLink = String(diff.newValue || '');
        break;
      case 'description':
        next.description = String(diff.newValue || '');
        break;
      case 'notes':
        next.notes = String(diff.newValue || '');
        break;
      case 'benefits':
        next.benefits = [...(diff.newValue as string[])];
        break;
      case 'requirements':
        next.requirements = [...(diff.newValue as string[])];
        break;
      case 'majors':
        next.majors = [...(diff.newValue as string[])];
        break;
      case 'requiredFiles':
        next.documents = {
          ...(next.documents || {}),
          required: [...(diff.newValue as string[])],
        };
        break;
      case 'optionalFiles':
        next.documents = {
          ...(next.documents || {}),
          optional: [...(diff.newValue as string[])],
        };
        break;
      case 'extraSections':
        next.extraSections = (diff.newValue as ExtraSection[]).map((s) => ({
          ...s,
          items: s.items ? [...s.items] : undefined,
        }));
        break;
    }
  }

  return next;
}

export function mergeParsedIntoNewScholarship(
  current: ScholarshipDraft,
  parsed: ParsedScholarship,
  options: {
    preserveManualId: boolean;
    resolveCountryOption?: (country: string, flag: string) => { country: string; flag: string };
  }
): {
  next: ScholarshipDraft;
  filledFields: Array<{ key: ScholarshipFieldKey; label: string; count?: number }>;
} {
  const filledFields: Array<{ key: ScholarshipFieldKey; label: string; count?: number }> = [];
  const next: ScholarshipDraft = {
    ...current,
    documents: {
      required: [...(current.documents?.required || [])],
      optional: [...(current.documents?.optional || [])],
    },
  };

  if (parsed.name.trim()) {
    next.name = parsed.name.trim();
    filledFields.push({ key: 'name', label: FIELD_LABELS.name });
  }
  if (parsed.name_en.trim()) {
    next.name_en = parsed.name_en.trim();
    filledFields.push({ key: 'name_en', label: FIELD_LABELS.name_en });
  }

  if (!options.preserveManualId) {
    const derivedId = slugifyEn(parsed.name_en || '') || parsed.id || '';
    if (derivedId) {
      next.id = derivedId;
    }
  }

  if (parsed.country.trim()) {
    if (options.resolveCountryOption) {
      const resolved = options.resolveCountryOption(parsed.country.trim(), parsed.flag || '');
      next.country = resolved.country;
      next.flag = resolved.flag;
    } else {
      next.country = parsed.country.trim();
      if (parsed.flag) next.flag = parsed.flag;
    }
    filledFields.push({ key: 'country', label: FIELD_LABELS.country });
  }

  if (parsed.degree.trim()) {
    next.degree = parsed.degree.trim();
    filledFields.push({ key: 'degree', label: FIELD_LABELS.degree });
  }
  if (parsed.language.trim()) {
    next.language = parsed.language.trim();
    filledFields.push({ key: 'language', label: FIELD_LABELS.language });
  }
  if (parsed.openExplicit) {
    next.open = Boolean(parsed.open);
    filledFields.push({ key: 'open', label: FIELD_LABELS.open });
  }
  if (parsed.open_date.trim()) {
    next.open_date = parsed.open_date.trim();
    filledFields.push({ key: 'open_date', label: FIELD_LABELS.open_date });
  }
  if (parsed.deadline.trim()) {
    next.deadline = parsed.deadline.trim();
    filledFields.push({ key: 'deadline', label: FIELD_LABELS.deadline });
  }
  if (parsed.link.trim()) {
    next.link = parsed.link.trim();
    filledFields.push({ key: 'link', label: FIELD_LABELS.link });
  }
  if (parsed.groupLink.trim()) {
    next.groupLink = parsed.groupLink.trim();
    filledFields.push({ key: 'groupLink', label: FIELD_LABELS.groupLink });
  }
  if (parsed.discussionLink.trim()) {
    next.discussionLink = parsed.discussionLink.trim();
    filledFields.push({ key: 'discussionLink', label: FIELD_LABELS.discussionLink });
  }
  if (parsed.description.trim()) {
    next.description = parsed.description.trim();
    filledFields.push({ key: 'description', label: FIELD_LABELS.description });
  }
  if (parsed.notes.trim()) {
    next.notes = parsed.notes.trim();
    filledFields.push({ key: 'notes', label: FIELD_LABELS.notes });
  }

  const benefits = normalizeList(parsed.benefits);
  if (benefits.length > 0) {
    next.benefits = benefits;
    filledFields.push({ key: 'benefits', label: FIELD_LABELS.benefits, count: benefits.length });
  }

  const requirements = normalizeList(parsed.requirements);
  if (requirements.length > 0) {
    next.requirements = requirements;
    filledFields.push({
      key: 'requirements',
      label: FIELD_LABELS.requirements,
      count: requirements.length,
    });
  }

  const requiredFiles = normalizeList(parsed.requiredFiles);
  if (requiredFiles.length > 0) {
    next.documents = { ...(next.documents || {}), required: requiredFiles };
    filledFields.push({
      key: 'requiredFiles',
      label: FIELD_LABELS.requiredFiles,
      count: requiredFiles.length,
    });
  }

  const optionalFiles = normalizeList(parsed.optionalFiles);
  if (optionalFiles.length > 0) {
    next.documents = { ...(next.documents || {}), optional: optionalFiles };
    filledFields.push({
      key: 'optionalFiles',
      label: FIELD_LABELS.optionalFiles,
      count: optionalFiles.length,
    });
  }

  const majors = normalizeList(parsed.majors);
  if (majors.length > 0) {
    next.majors = majors;
    filledFields.push({ key: 'majors', label: FIELD_LABELS.majors, count: majors.length });
  }

  const extraSections = normalizeExtraSections(parsed.extraSections);
  if (extraSections.length > 0) {
    next.extraSections = extraSections;
    filledFields.push({
      key: 'extraSections',
      label: FIELD_LABELS.extraSections,
      count: extraSections.length,
    });
  }

  return { next, filledFields };
}
