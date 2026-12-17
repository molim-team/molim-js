'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Globe,
  Link2,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import { COUNTRIES } from '../../molim-apply/countries';
import { formatDaysLeft, getDaysLeft, getIsOpen } from '@/lib/scholarshipUtils';
import { ExtraSection, ParsedScholarship, extractIsoFromFlag } from '@/lib/parser';
import {
  FieldDiff,
  ScholarshipFieldKey,
  applySelectedDiffs,
  mergeParsedIntoNewScholarship,
} from '@/lib/scholarshipDiff';
import SmartScholarshipParserPanel from './SmartScholarshipParserPanel';

export interface ScholarshipItem {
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
  majors?: string[];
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

interface ScholarshipsTabProps {
  token: string;
  permissions: string[];
  items: ScholarshipItem[];
  sha: string;
  onUpdated: (items: ScholarshipItem[], newSha: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface CountryOption {
  code: string;
  ar: string;
  en: string;
  flagUrl: string;
}

const COUNTRY_OPTIONS: CountryOption[] = (COUNTRIES as Array<{ code: string; ar: string; en: string }>).map((c) => {
  // Fix known code mismatch in shared dataset (Hungary is hu, Poland is pl)
  const code = c.en === 'Hungary' ? 'hu' : c.code.toLowerCase();
  return {
    code,
    ar: c.ar,
    en: c.en,
    flagUrl: `https://flagcdn.com/w40/${code}.png`,
  };
});

const DEGREE_OPTIONS = [
  'بكالوريوس',
  'ماجستير',
  'دكتوراه',
  'دبلوم',
  'زمالة وأبحاث',
  'تبادل طلابي',
  'سنة لغة / تحضيرية',
];

const LANGUAGE_OPTIONS = [
  'الإنجليزية',
  'العربية',
  'التركية',
  'الصينية',
  'الألمانية',
  'الفرنسية',
  'الإسبانية',
  'الروسية',
  'اليابانية',
  'الكورية',
  'الإيطالية',
];

function resolveCountryToOption(
  country: string,
  flag: string
): { country: string; flag: string } {
  const iso = extractIsoFromFlag(flag);
  if (iso) {
    const byCode = COUNTRY_OPTIONS.find((c) => c.code === iso);
    if (byCode) {
      return { country: byCode.ar, flag: byCode.flagUrl };
    }
  }
  const clean = country.trim().toLowerCase();
  if (clean) {
    const byName = COUNTRY_OPTIONS.find(
      (c) => c.ar.toLowerCase() === clean || c.en.toLowerCase() === clean
    );
    if (byName) {
      return { country: byName.ar, flag: byName.flagUrl };
    }
  }
  return { country, flag };
}

function slugifyEnglishName(nameEn: string): string {
  return nameEn
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function FlagBadge({ flag, country }: { flag?: string; country?: string }) {
  const val = (flag || '').trim();
  if (val.startsWith('http') || val.startsWith('/')) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={val}
        alt={country || 'علم الدولة'}
        className="w-7 h-5 object-cover rounded border border-slate-200 dark:border-white/15 shrink-0"
        loading="lazy"
      />
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-7 h-5 text-base leading-none shrink-0">
      {val || '🌍'}
    </span>
  );
}

/** Searchable country + flag selector with custom fallback */
function CountryFlagPicker({
  country,
  flag,
  onChange,
}: {
  country: string;
  flag: string;
  onChange: (nextCountry: string, nextFlag: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter(
      (c) =>
        c.ar.toLowerCase().includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.code.includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-2" ref={boxRef}>
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold">الدولة وعلم الدولة</label>
        <button
          type="button"
          onClick={() => setManualMode((v) => !v)}
          className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
        >
          {manualMode ? 'الاختيار من القائمة' : 'إدخال يدوي (دول متعددة / مخصص)'}
        </button>
      </div>

      {manualMode ? (
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            value={country}
            onChange={(e) => onChange(e.target.value, flag)}
            placeholder="اسم الدولة أو المنطقة"
            className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
          <div className="flex items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center justify-center shrink-0">
              <FlagBadge flag={flag} country={country} />
            </div>
            <input
              type="text"
              value={flag}
              onChange={(e) => onChange(country, e.target.value)}
              placeholder="🌍 أو رابط"
              className="w-full min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs"
              dir="ltr"
            />
          </div>
        </div>
      ) : (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm flex items-center justify-between gap-2 text-right hover:border-slate-300 dark:hover:border-white/20"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <FlagBadge flag={flag} country={country} />
              <span className="truncate font-medium">
                {country || 'اختر الدولة من القائمة...'}
              </span>
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="absolute z-40 mt-1.5 w-full rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-xl overflow-hidden">
              <div className="p-2 border-b border-slate-100 dark:border-white/10">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ابحث باسم الدولة بالعربي أو الإنجليزي (مثال: تركيا / Turkey)..."
                    className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                  />
                </div>
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                {filteredCountries.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    لا توجد دولة مطابقة — يمكنك استخدام «إدخال يدوي» بالأعلى
                  </div>
                ) : (
                  filteredCountries.map((c) => {
                    const selected = country === c.ar || flag === c.flagUrl;
                    return (
                      <button
                        key={`${c.code}-${c.ar}`}
                        type="button"
                        onClick={() => {
                          onChange(c.ar, c.flagUrl);
                          setOpen(false);
                          setQuery('');
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-right text-xs hover:bg-slate-50 dark:hover:bg-white/5 ${
                          selected ? 'bg-[#ff4500]/10 font-bold text-[#ff4500]' : ''
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <FlagBadge flag={c.flagUrl} country={c.ar} />
                          <span className="truncate">{c.ar}</span>
                          <span className="text-[11px] text-slate-400 truncate" dir="ltr">
                            ({c.en})
                          </span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Multi-select chip group synced with a comma-separated string */
function MultiChipField({
  label,
  options,
  value,
  onChange,
  allowCustomInput,
  placeholder,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (next: string) => void;
  allowCustomInput?: boolean;
  placeholder?: string;
}) {
  const parts = useMemo(
    () =>
      value
        .split(/[،,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    [value]
  );

  const toggle = (opt: string) => {
    const exists = parts.includes(opt);
    const nextParts = exists ? parts.filter((p) => p !== opt) : [...parts, opt];
    onChange(nextParts.join('، '));
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = parts.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                active
                  ? 'bg-[#ff4500] text-white border-[#ff4500]'
                  : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {allowCustomInput && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs"
        />
      )}
    </div>
  );
}

/** Clean calendar picker with fallback for text statuses like "مفتوحة طوال العام" */
function DatePickerField({
  label,
  value,
  onChange,
  badge,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  badge?: React.ReactNode;
}) {
  const trimmed = value.trim();
  const isIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const [preferTextMode, setPreferTextMode] = useState(false);
  const textMode = Boolean(trimmed && !isIsoDate) || preferTextMode;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <span>{label}</span>
          {badge}
        </label>
        <button
          type="button"
          onClick={() => {
            if (textMode) {
              setPreferTextMode(false);
              if (trimmed && !isIsoDate) onChange('');
            } else {
              setPreferTextMode(true);
            }
          }}
          className="text-[11px] font-semibold text-slate-500 hover:text-[#ff4500]"
        >
          {textMode ? 'استخدام التقويم' : 'كتابة نص (مثل: طوال العام)'}
        </button>
      </div>
      {textMode ? (
        <div className="flex gap-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="مثال: مفتوحة طوال العام أو يُعلن لاحقاً"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs"
              title="مسح"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={isIsoDate ? value : ''}
              onChange={(e) => onChange(e.target.value)}
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              dir="ltr"
            />
          </div>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-rose-500"
              title="مسح التاريخ"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Structured item-by-item list editor with "+ إضافة" button */
function StructuredListEditor({
  title,
  items,
  placeholder,
  addButtonLabel,
  onChange,
  badge,
}: {
  title: string;
  items: string[];
  placeholder: string;
  addButtonLabel: string;
  onChange: (next: string[]) => void;
  badge?: React.ReactNode;
}) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    onChange([...items, clean]);
    setDraft('');
  };

  const updateAt = (idx: number, val: string) => {
    const next = items.map((it, i) => (i === idx ? val : it));
    onChange(next);
  };

  const removeAt = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="inline-flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <span>{title}</span>
          {badge}
        </h4>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-white/10 text-slate-500">
          {items.length} عنصر
        </span>
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-bold flex items-center justify-center shrink-0 text-slate-500">
                {idx + 1}
              </span>
              <input
                type="text"
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
              />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 shrink-0"
                title="حذف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-white dark:bg-[#0f172a] text-sm"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1a3a6e] text-white text-xs font-bold shrink-0 hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          {addButtonLabel}
        </button>
      </div>
    </div>
  );
}

function getScholarshipStatus(s: ScholarshipItem) {
  const isOpen = getIsOpen(s);
  const daysLeft = getDaysLeft(s.deadline || '');
  const daysUntilOpen = getDaysLeft(s.open_date || '');
  const isOpeningSoon =
    !isOpen && daysUntilOpen !== null && daysUntilOpen >= 1 && daysUntilOpen <= 7;
  const isEndingSoon =
    isOpen && daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;

  return { isOpen, daysLeft, daysUntilOpen, isOpeningSoon, isEndingSoon };
}

const emptyScholarship = (): ScholarshipItem => ({
  id: '',
  name: '',
  name_en: '',
  country: '',
  flag: '',
  degree: 'بكالوريوس، ماجستير، دكتوراه',
  language: 'الإنجليزية',
  description: '',
  benefits: [],
  requirements: [],
  majors: [],
  open_date: '',
  deadline: '',
  documents: { required: [], optional: [] },
  link: '',
  open: true,
  notes: '',
  groupLink: 'https://t.me/molim_team',
  discussionLink: 'https://t.me/molim_grants',
  extraSections: [],
});

export default function ScholarshipsTab({
  token,
  permissions,
  items,
  sha,
  onUpdated,
  onNotify,
}: ScholarshipsTabProps) {
  const canCreate = checkPermission(permissions, 'scholarships.create');
  const canEdit = checkPermission(permissions, 'scholarships.edit');
  const canToggleOpen = checkPermission(permissions, 'scholarships.toggle_open');
  const canDelete = checkPermission(permissions, 'scholarships.delete');
  const canNotify = checkPermission(permissions, 'scholarships.notify');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'opening_soon' | 'open' | 'ending_soon' | 'closed'
  >('all');
  const [editing, setEditing] = useState<ScholarshipItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifyingId, setNotifyingId] = useState<string | null>(null);
  const [preApplySnapshot, setPreApplySnapshot] = useState<ScholarshipItem | null>(null);
  const [highlightedFields, setHighlightedFields] = useState<Set<ScholarshipFieldKey>>(new Set());

  const cloneDraft = (item: ScholarshipItem): ScholarshipItem => ({
    ...item,
    benefits: [...(item.benefits || [])],
    requirements: [...(item.requirements || [])],
    majors: Array.isArray(item.majors) ? [...item.majors] : [],
    documents: {
      required: [...(item.documents?.required || [])],
      optional: [...(item.documents?.optional || [])],
    },
    extraSections: Array.isArray(item.extraSections)
      ? item.extraSections.map((s) => ({
          ...s,
          items: s.items ? [...s.items] : undefined,
        }))
      : [],
  });

  const fieldHighlightBadge = (key: ScholarshipFieldKey) => {
    if (!highlightedFields.has(key)) return null;
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
        <Sparkles className="w-2.5 h-2.5" />
        {isNew ? 'تم استخراجه' : 'تم تحديثه'}
      </span>
    );
  };

  const handleApplyParsedForAdd = (
    parsed: ParsedScholarship,
    meta: { engine: string; provider?: string; warnings: string[] }
  ) => {
    if (!editing) return [];
    setPreApplySnapshot(cloneDraft(editing));
    const { next, filledFields } = mergeParsedIntoNewScholarship(editing, parsed, {
      preserveManualId: idManuallyEdited,
      resolveCountryOption: resolveCountryToOption,
    });
    setEditing({
      ...next,
      majors: Array.isArray(next.majors) ? next.majors : [],
    });
    setHighlightedFields(new Set(filledFields.map((f) => f.key)));
    if (meta.warnings.length > 0) {
      onNotify(`تم استخراج ${filledFields.length} حقل مع بعض الملاحظات — راجع الحقول بالأسفل`, 'success');
    } else {
      onNotify(`تم تفريغ ${filledFields.length} حقل تلقائياً في النموذج ✅`, 'success');
    }
    return filledFields;
  };

  const handleApplyEditDiffs = (diffs: FieldDiff[], selectedKeys: Set<ScholarshipFieldKey>) => {
    if (!editing) return;
    setPreApplySnapshot(cloneDraft(editing));
    const updated = applySelectedDiffs(editing, diffs, selectedKeys);
    if (selectedKeys.has('country') && updated.country) {
      const resolved = resolveCountryToOption(updated.country, updated.flag || '');
      updated.country = resolved.country;
      updated.flag = resolved.flag;
    }
    setEditing({
      ...updated,
      majors: Array.isArray(updated.majors) ? updated.majors : [],
    });
    setHighlightedFields(new Set(selectedKeys));
    onNotify(`تم تطبيق ${selectedKeys.size} تعديلات على النموذج — راجعها ثم احفظ ✅`, 'success');
  };

  const handleUndoLastApply = () => {
    if (!preApplySnapshot) return;
    setEditing(preApplySnapshot);
    setPreApplySnapshot(null);
    setHighlightedFields(new Set());
    onNotify('تم التراجع عن التغييرات التلقائية واستعادة القيم السابقة', 'success');
  };

  const statusCounts = useMemo(() => {
    let open = 0;
    let closed = 0;
    let openingSoon = 0;
    let endingSoon = 0;
    for (const s of items) {
      const st = getScholarshipStatus(s);
      if (st.isOpen) open++;
      else closed++;
      if (st.isOpeningSoon) openingSoon++;
      if (st.isEndingSoon) endingSoon++;
    }
    return { all: items.length, open, closed, openingSoon, endingSoon };
  }, [items]);

  const filtered = items.filter((s) => {
    const title = (s.name || s.title || '').toLowerCase();
    const country = (s.country || '').toLowerCase();
    const q = search.trim().toLowerCase();
    const matchesQ = !q || title.includes(q) || country.includes(q) || (s.id || '').toLowerCase().includes(q);
    const st = getScholarshipStatus(s);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'open' && st.isOpen) ||
      (statusFilter === 'closed' && !st.isOpen) ||
      (statusFilter === 'opening_soon' && st.isOpeningSoon) ||
      (statusFilter === 'ending_soon' && st.isEndingSoon);
    return matchesQ && matchesStatus;
  });

  const persistAll = async (
    nextItems: ScholarshipItem[],
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete' | 'toggle_open'
  ) => {
    setSaving(true);
    try {
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'scholarships',
        operation,
        sha,
        data: nextItems,
        commitMessage: commitMsg,
      });
      onUpdated(nextItems, res.newSha || sha);
      onNotify('تم حفظ المنح بنجاح ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEditing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const finalId =
      editing.id.trim() ||
      slugifyEnglishName(editing.name_en || '') ||
      `scholarship-${Date.now()}`;

    if (!(editing.name || editing.title || '').trim()) {
      onNotify('يرجى إدخال اسم المنحة بالعربية', 'error');
      return;
    }

    const cleanExtraSections = (editing.extraSections || [])
      .map((sec): ExtraSection | null => {
        const title = (sec.title || '').trim();
        if (!title) return null;
        if (sec.type === 'list') {
          const itemsList = (sec.items || []).map((it) => it.trim()).filter(Boolean);
          return itemsList.length > 0 ? { title, type: 'list' as const, items: itemsList } : null;
        }
        const content = (sec.content || '').trim();
        return content ? { title, type: 'text' as const, content } : null;
      })
      .filter((s): s is ExtraSection => s !== null);

    const normalized: ScholarshipItem = {
      ...editing,
      id: finalId,
      benefits: (editing.benefits || []).map((s) => s.trim()).filter(Boolean),
      requirements: (editing.requirements || []).map((s) => s.trim()).filter(Boolean),
      majors: (Array.isArray(editing.majors) ? editing.majors : []).map((s) => s.trim()).filter(Boolean),
      documents: {
        ...(editing.documents || {}),
        required: (editing.documents?.required || []).map((s) => s.trim()).filter(Boolean),
        optional: (editing.documents?.optional || []).map((s) => s.trim()).filter(Boolean),
      },
      ...(cleanExtraSections.length > 0 ? { extraSections: cleanExtraSections } : { extraSections: undefined }),
    };

    const next = isNew
      ? [normalized, ...items]
      : items.map((item) => (item.id === normalized.id ? normalized : item));

    const ok = await persistAll(
      next,
      `${isNew ? 'Add' : 'Update'} scholarship: ${normalized.name || normalized.id}`,
      isNew ? 'create' : 'edit'
    );
    if (ok) {
      setEditing(null);
      setIsNew(false);
      setIdManuallyEdited(false);
      setPreApplySnapshot(null);
      setHighlightedFields(new Set());
    }
  };

  const handleDelete = async (id: string) => {
    if (!canDelete) return;
    if (!confirm('هل أنت متأكد من حذف هذه المنحة؟')) return;
    const next = items.filter((i) => i.id !== id);
    await persistAll(next, `Delete scholarship: ${id}`, 'delete');
  };

  const handleToggleOpen = async (item: ScholarshipItem) => {
    if (!canToggleOpen) return;
    const next = items.map((i) =>
      i.id === item.id ? { ...i, open: !i.open } : i
    );
    await persistAll(next, `Toggle scholarship ${item.id} open=${!item.open}`, 'toggle_open');
  };

  const handleSendNotification = async (item: ScholarshipItem) => {
    if (!confirm(`إرسال إشعار بالمنحة "${item.name || item.title}" للمشتركين؟`)) return;
    setNotifyingId(item.id);
    try {
      await masterFetch('/api/master-admin/github', token, {
        action: 'notify-scholarship',
        scholarship: item,
      });
      onNotify('تم إرسال إشعار المنحة بنجاح 📣', 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setNotifyingId(null);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSaveEditing}
        className="space-y-6 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">
            {isNew ? 'إضافة منحة جديدة' : `تعديل: ${editing.name || editing.id}`}
          </h3>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setIsNew(false);
              setIdManuallyEdited(false);
              setPreApplySnapshot(null);
              setHighlightedFields(new Set());
            }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 font-semibold"
          >
            إلغاء
          </button>
        </div>

        {/* Smart Hybrid Parser Panel (Top of Add & Edit Form) */}
        <SmartScholarshipParserPanel
          key={`${isNew ? 'new' : editing.id || 'edit'}`}
          token={token}
          mode={isNew ? 'add' : 'edit'}
          currentScholarship={editing}
          onApplyAdd={handleApplyParsedForAdd}
          onApplyEditDiffs={handleApplyEditDiffs}
          onUndoLastApply={handleUndoLastApply}
          canUndo={preApplySnapshot !== null}
          onNotify={onNotify}
        />

        {/* Section 1: Basic Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#ff4500] uppercase tracking-wide">
            <Globe className="w-4 h-4" />
            <span>1. البيانات الأساسية</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold mb-1">
                <span>اسم المنحة (عربي)</span>
                {fieldHighlightBadge('name')}
              </label>
              <input
                type="text"
                value={editing.name || editing.title || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="مثال: منحة الحكومة التركية"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                required
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold mb-1">
                <span>الاسم بالإنجليزية (يولّد المعرف تلقائياً)</span>
                {fieldHighlightBadge('name_en')}
              </label>
              <input
                type="text"
                value={editing.name_en || ''}
                onChange={(e) => {
                  const nextEn = e.target.value;
                  const nextId =
                    isNew && !idManuallyEdited
                      ? slugifyEnglishName(nextEn)
                      : editing.id;
                  setEditing({ ...editing, name_en: nextEn, id: nextId });
                }}
                placeholder="Turkish Government Scholarship"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                المعرف (ID تلقائي من الاسم الإنجليزي)
              </label>
              <input
                type="text"
                value={editing.id}
                disabled={!isNew}
                onChange={(e) => {
                  setIdManuallyEdited(true);
                  setEditing({ ...editing, id: e.target.value });
                }}
                placeholder="turkish-government-scholarship"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm disabled:opacity-60"
                dir="ltr"
                required
              />
            </div>

            <div className="space-y-1">
              {fieldHighlightBadge('country')}
              <CountryFlagPicker
                country={editing.country || ''}
                flag={editing.flag || ''}
                onChange={(nextCountry, nextFlag) =>
                  setEditing({ ...editing, country: nextCountry, flag: nextFlag })
                }
              />
            </div>
          </div>

          {/* Degrees & Languages */}
          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1">
              {fieldHighlightBadge('degree')}
              <MultiChipField
                label="الدرجات العلمية المتاحة"
                options={DEGREE_OPTIONS}
                value={editing.degree || ''}
                onChange={(next) => setEditing({ ...editing, degree: next })}
                allowCustomInput
                placeholder="أو اكتب درجات إضافية..."
              />
            </div>

            <div className="space-y-1">
              {fieldHighlightBadge('language')}
              <MultiChipField
                label="لغة الدراسة (اختر من الأساسيات أو اكتب التفاصيل)"
                options={LANGUAGE_OPTIONS}
                value={editing.language || ''}
                onChange={(next) => setEditing({ ...editing, language: next })}
                allowCustomInput
                placeholder="مثال: الإنجليزية للتخصصات العلمية، العربية للأدبية"
              />
            </div>
          </div>

          {/* Dates, Official Link & Open Toggle */}
          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <DatePickerField
              label="تاريخ فتح التقديم"
              value={editing.open_date || ''}
              onChange={(next) => setEditing({ ...editing, open_date: next })}
              badge={fieldHighlightBadge('open_date')}
            />
            <DatePickerField
              label="آخر موعد للتقديم"
              value={editing.deadline || ''}
              onChange={(next) => setEditing({ ...editing, deadline: next })}
              badge={fieldHighlightBadge('deadline')}
            />
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold mb-1">
                <span>رابط التقديم الرسمي</span>
                {fieldHighlightBadge('link')}
              </label>
              <input
                type="url"
                value={editing.link || ''}
                onChange={(e) => setEditing({ ...editing, link: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <input
                id="sch-open"
                type="checkbox"
                checked={editing.open === true}
                onChange={(e) => setEditing({ ...editing, open: e.target.checked })}
                className="w-4 h-4 accent-[#ff4500]"
              />
              <label htmlFor="sch-open" className="inline-flex items-center gap-1.5 text-sm font-semibold">
                <span>المنحة مفتوحة حالياً للتقديم</span>
                {fieldHighlightBadge('open')}
              </label>
            </div>
          </div>
        </div>

        {/* Section 2: Full Description */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <span>2. الوصف الكامل للمنحة</span>
            {fieldHighlightBadge('description')}
          </label>
          <textarea
            rows={4}
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            placeholder="اكتب وصفاً شاملاً وواضحاً عن المنحة، الجهة المانحة، وأبرز ما يميزها..."
            className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm leading-relaxed"
          />
        </div>

        {/* Section 3: Structured Lists */}
        <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="text-xs font-extrabold text-[#ff4500]">
            3. التفاصيل المرتبة (أضف كل نقطة لوحدها بزر الإضافة أو Enter)
          </div>

          <StructuredListEditor
            title="المزايا والتمويل"
            items={editing.benefits || []}
            placeholder="مثال: رسوم دراسية كاملة / راتب شهري / سكن جامعي..."
            addButtonLabel="إضافة ميزة"
            onChange={(next) => setEditing({ ...editing, benefits: next })}
            badge={fieldHighlightBadge('benefits')}
          />

          <StructuredListEditor
            title="شروط القبول والتقديم"
            items={editing.requirements || []}
            placeholder="مثال: شهادة ثانوية بمعدل لا يقل عن 80%..."
            addButtonLabel="إضافة شرط"
            onChange={(next) => setEditing({ ...editing, requirements: next })}
            badge={fieldHighlightBadge('requirements')}
          />

          <StructuredListEditor
            title="المستندات المطلوبة (الإجبارية)"
            items={editing.documents?.required || []}
            placeholder="مثال: جواز سفر ساري المفعول — إجباري..."
            addButtonLabel="إضافة مستند"
            onChange={(next) =>
              setEditing({
                ...editing,
                documents: { ...(editing.documents || {}), required: next },
              })
            }
            badge={fieldHighlightBadge('requiredFiles')}
          />

          <StructuredListEditor
            title="المستندات الاختيارية"
            items={editing.documents?.optional || []}
            placeholder="مثال: خطاب توصية / شهادة لغة إنجليزية..."
            addButtonLabel="إضافة مستند اختياري"
            onChange={(next) =>
              setEditing({
                ...editing,
                documents: { ...(editing.documents || {}), optional: next },
              })
            }
            badge={fieldHighlightBadge('optionalFiles')}
          />

          <StructuredListEditor
            title="التخصصات المتاحة"
            items={Array.isArray(editing.majors) ? editing.majors : []}
            placeholder="مثال: الهندسة، الطب، علوم الحاسب..."
            addButtonLabel="إضافة تخصص"
            onChange={(next) => setEditing({ ...editing, majors: next })}
            badge={fieldHighlightBadge('majors')}
          />
        </div>

        {/* Section 4: Notes, Community Links & Extra Sections */}
        <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#ff4500]">
            <Link2 className="w-4 h-4" />
            <span>4. الملاحظات وروابط المجتمع والأقسام الإضافية</span>
          </div>

          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <span>ملاحظات وتفاصيل إضافية</span>
              {fieldHighlightBadge('notes')}
            </label>
            <textarea
              rows={3}
              value={editing.notes || ''}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
              placeholder="أي تنبيهات أو ملاحظات مهمة للمتقدمين..."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm leading-relaxed"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold mb-1">
                <span>رابط قناة المنحة (تليجرام)</span>
                {fieldHighlightBadge('groupLink')}
              </label>
              <input
                type="url"
                value={editing.groupLink || ''}
                onChange={(e) => setEditing({ ...editing, groupLink: e.target.value })}
                placeholder="https://t.me/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold mb-1">
                <span>رابط مجموعة المناقشة</span>
                {fieldHighlightBadge('discussionLink')}
              </label>
              <input
                type="url"
                value={editing.discussionLink || ''}
                onChange={(e) => setEditing({ ...editing, discussionLink: e.target.value })}
                placeholder="https://t.me/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
            </div>
          </div>

          {/* Extra Sections Editor */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="inline-flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <span>أقسام إضافية مخصصة</span>
                {fieldHighlightBadge('extraSections')}
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    extraSections: [
                      ...(editing.extraSections || []),
                      { title: '', type: 'text', content: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1a3a6e] text-white text-xs font-bold hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                إضافة قسم إضافي
              </button>
            </div>

            {(editing.extraSections || []).length === 0 ? (
              <p className="text-xs text-slate-400">
                لا توجد أقسام إضافية — ستظهر هنا تلقائياً إذا احتوى النص المنسوخ على عناوين إضافية مثل «الجدول الزمني» أو «شروط الاختبار».
              </p>
            ) : (
              <div className="space-y-3">
                {(editing.extraSections || []).map((sec, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => {
                          const next = [...(editing.extraSections || [])];
                          next[idx] = { ...sec, title: e.target.value };
                          setEditing({ ...editing, extraSections: next });
                        }}
                        placeholder="عنوان القسم (مثال: الجدول الزمني)"
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold"
                      />
                      <select
                        value={sec.type}
                        onChange={(e) => {
                          const nextType = e.target.value as 'list' | 'text';
                          const next = [...(editing.extraSections || [])];
                          if (nextType === 'list') {
                            const items =
                              sec.items && sec.items.length > 0
                                ? sec.items
                                : (sec.content || '').split('\n').filter(Boolean);
                            next[idx] = { title: sec.title, type: 'list', items };
                          } else {
                            const content =
                              sec.content || (sec.items ? sec.items.join('\n') : '');
                            next[idx] = { title: sec.title, type: 'text', content };
                          }
                          setEditing({ ...editing, extraSections: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                      >
                        <option value="text">نص</option>
                        <option value="list">قائمة نقاط</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (editing.extraSections || []).filter((_, i) => i !== idx);
                          setEditing({ ...editing, extraSections: next });
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                        title="حذف القسم"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {sec.type === 'list' ? (
                      <textarea
                        rows={3}
                        value={(sec.items || []).join('\n')}
                        onChange={(e) => {
                          const next = [...(editing.extraSections || [])];
                          next[idx] = {
                            ...sec,
                            items: e.target.value.split('\n'),
                          };
                          setEditing({ ...editing, extraSections: next });
                        }}
                        placeholder="كل سطر يمثل نقطة مستقلة..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/5 text-xs leading-relaxed"
                      />
                    ) : (
                      <textarea
                        rows={3}
                        value={sec.content || ''}
                        onChange={(e) => {
                          const next = [...(editing.extraSections || [])];
                          next[idx] = { ...sec, content: e.target.value };
                          setEditing({ ...editing, extraSections: next });
                        }}
                        placeholder="محتوى القسم..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/5 text-xs leading-relaxed"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ المنحة'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث باسم المنحة أو الدولة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
          />
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditing(emptyScholarship());
              setIsNew(true);
              setIdManuallyEdited(false);
              setPreApplySnapshot(null);
              setHighlightedFields(new Set());
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            إضافة منحة
          </button>
        )}
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'all', label: 'الكل', count: statusCounts.all },
            { key: 'opening_soon', label: 'تفتح قريباً (خلال أسبوع)', count: statusCounts.openingSoon },
            { key: 'open', label: 'مفتوحة حالياً', count: statusCounts.open },
            { key: 'ending_soon', label: 'تنتهي قريباً', count: statusCounts.endingSoon },
            { key: 'closed', label: 'مغلقة', count: statusCounts.closed },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
                active
                  ? 'bg-[#ff4500] text-white border-[#ff4500] shadow-sm'
                  : 'bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3">
        {filtered.map((s) => {
          const st = getScholarshipStatus(s);
          return (
          <div
            key={s.id}
            className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <FlagBadge flag={s.flag} country={s.country} />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  {s.name || s.title}
                </h4>
                {st.isEndingSoon ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    تنتهي قريباً · {formatDaysLeft(st.daysLeft)}
                  </span>
                ) : st.isOpen ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    مفتوحة حالياً
                  </span>
                ) : st.isOpeningSoon ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                    تفتح قريباً · بعد {st.daysUntilOpen} {st.daysUntilOpen === 1 ? 'يوم' : 'أيام'}
                  </span>
                ) : (
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                    مغلقة
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {s.country || 'غير محدد'} · آخر موعد: {s.deadline || 'غير محدد'} · ID: <code dir="ltr">{s.id}</code>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {canToggleOpen && (
                <button
                  type="button"
                  onClick={() => handleToggleOpen(s)}
                  disabled={saving}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-semibold flex items-center gap-1 hover:bg-slate-200 dark:hover:bg-white/10"
                >
                  {s.open ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {s.open ? 'إغلاق' : 'فتح'}
                </button>
              )}
              {canNotify && (
                <button
                  type="button"
                  onClick={() => handleSendNotification(s)}
                  disabled={notifyingId === s.id}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {notifyingId === s.id ? 'يرسل...' : 'إشعار'}
                </button>
              )}
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing({ ...s });
                    setIsNew(false);
                    setIdManuallyEdited(true);
                    setPreApplySnapshot(null);
                    setHighlightedFields(new Set());
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  disabled={saving}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف
                </button>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
