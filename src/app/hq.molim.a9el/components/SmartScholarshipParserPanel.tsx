'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Eraser,
  GitCompare,
  Loader2,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ExtraSection, ParsedScholarship, parseScholarshipText } from '@/lib/parser';
import {
  FieldDiff,
  ScholarshipDraft,
  ScholarshipFieldKey,
  computeScholarshipDiff,
} from '@/lib/scholarshipDiff';
import { masterFetch } from './apiClient';

interface SmartScholarshipParserPanelProps {
  token: string;
  mode: 'add' | 'edit';
  currentScholarship: ScholarshipDraft;
  onApplyAdd: (
    parsed: ParsedScholarship,
    meta: { engine: string; provider?: string; warnings: string[] }
  ) => Array<{ key: ScholarshipFieldKey; label: string; count?: number }>;
  onApplyEditDiffs: (diffs: FieldDiff[], selectedKeys: Set<ScholarshipFieldKey>) => void;
  onUndoLastApply?: () => void;
  canUndo?: boolean;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface ParseApiResponse {
  ok: boolean;
  engine: 'hybrid' | 'local' | 'local-fallback';
  provider?: string;
  parsed: ParsedScholarship;
  aiChangeNotes?: string[];
  warnings?: string[];
}

function formatBooleanStatus(val: boolean): string {
  return val ? 'مفتوحة للتقديم' : 'مغلقة';
}

function DiffRowItem({
  diff,
  checked,
  onToggle,
}: {
  diff: FieldDiff;
  checked: boolean;
  onToggle: () => void;
}) {
  const [expandedList, setExpandedList] = useState(false);

  const renderScalarOrBool = () => {
    const oldText =
      diff.kind === 'boolean'
        ? formatBooleanStatus(Boolean(diff.oldValue))
        : String(diff.oldValue || '');
    const newText =
      diff.kind === 'boolean'
        ? formatBooleanStatus(Boolean(diff.newValue))
        : String(diff.newValue || '');

    return (
      <div className="grid sm:grid-cols-2 gap-2 mt-2 text-xs">
        <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20">
          <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 mb-1">
            القيمة الحالية
          </div>
          {oldText ? (
            <div className="text-slate-700 dark:text-slate-300 line-through decoration-rose-400/70 break-words whitespace-pre-line">
              {oldText}
            </div>
          ) : (
            <span className="italic text-slate-400">فارغ</span>
          )}
        </div>
        <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
          <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            <span>القيمة الجديدة</span>
          </div>
          <div className="text-slate-900 dark:text-white font-semibold break-words whitespace-pre-line">
            {newText}
          </div>
        </div>
      </div>
    );
  };

  const renderListDiff = () => {
    const oldArr = Array.isArray(diff.oldValue) ? (diff.oldValue as string[]) : [];
    const newArr = Array.isArray(diff.newValue) ? (diff.newValue as string[]) : [];
    const added = diff.addedItems || [];
    const removed = diff.removedItems || [];

    const maxPreview = expandedList ? Infinity : 5;
    const addedPreview = added.slice(0, maxPreview);
    const removedPreview = removed.slice(0, maxPreview);
    const hasMore = added.length > 5 || removed.length > 5;

    return (
      <div className="mt-2 space-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-[11px] font-semibold">
            القديم: {oldArr.length} ← الجديد: {newArr.length}
          </span>
          {added.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              +{added.length} مضافة
            </span>
          )}
          {removed.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
              -{removed.length} محذوفة
            </span>
          )}
          {added.length === 0 && removed.length === 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
              تغيير في الترتيب
            </span>
          )}
        </div>

        {(added.length > 0 || removed.length > 0) && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-1.5">
            {addedPreview.map((item, i) => (
              <div
                key={`add-${i}`}
                className="flex items-start gap-1.5 text-emerald-700 dark:text-emerald-300"
              >
                <span className="font-bold shrink-0">+</span>
                <span className="break-words">{item}</span>
              </div>
            ))}
            {removedPreview.map((item, i) => (
              <div
                key={`rem-${i}`}
                className="flex items-start gap-1.5 text-rose-600 dark:text-rose-400 line-through decoration-rose-400/70"
              >
                <span className="font-bold shrink-0">-</span>
                <span className="break-words">{item}</span>
              </div>
            ))}
            {hasMore && (
              <button
                type="button"
                onClick={() => setExpandedList((v) => !v)}
                className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline pt-0.5"
              >
                {expandedList ? 'عرض أقل' : 'عرض جميع العناصر المتغيرة...'}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderExtraSectionsDiff = () => {
    const oldSecs = Array.isArray(diff.oldValue) ? (diff.oldValue as ExtraSection[]) : [];
    const newSecs = Array.isArray(diff.newValue) ? (diff.newValue as ExtraSection[]) : [];
    return (
      <div className="grid sm:grid-cols-2 gap-2 mt-2 text-xs">
        <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20">
          <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 mb-1">
            الأقسام الحالية ({oldSecs.length})
          </div>
          {oldSecs.length > 0 ? (
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-0.5">
              {oldSecs.map((s, idx) => (
                <li key={idx}>{s.title}</li>
              ))}
            </ul>
          ) : (
            <span className="italic text-slate-400">لا توجد أقسام إضافية</span>
          )}
        </div>
        <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
          <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mb-1">
            الأقسام الجديدة ({newSecs.length})
          </div>
          <ul className="list-disc list-inside text-slate-900 dark:text-white font-semibold space-y-0.5">
            {newSecs.map((s, idx) => (
              <li key={idx}>{s.title}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`p-3.5 rounded-2xl border transition ${
        checked
          ? 'bg-white dark:bg-[#0f172a] border-[#ff4500]/40 shadow-sm'
          : 'bg-slate-50/60 dark:bg-white/[0.02] border-slate-200/70 dark:border-white/10 opacity-75'
      }`}
    >
      <label className="flex items-center justify-between gap-2 cursor-pointer">
        <div className="flex items-center gap-2.5 min-w-0">
          <input
            type="checkbox"
            checked={checked}
            onChange={onToggle}
            className="w-4 h-4 accent-[#ff4500] rounded shrink-0"
          />
          <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
            {diff.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {diff.category === 'dates' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
              موعد / حالة
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              diff.changeType === 'added'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
            }`}
          >
            {diff.changeType === 'added' ? 'إضافة جديدة' : 'تعديل'}
          </span>
        </div>
      </label>

      {diff.kind === 'list'
        ? renderListDiff()
        : diff.kind === 'extraSections'
        ? renderExtraSectionsDiff()
        : renderScalarOrBool()}
    </div>
  );
}

export default function SmartScholarshipParserPanel({
  token,
  mode,
  currentScholarship,
  onApplyAdd,
  onApplyEditDiffs,
  onUndoLastApply,
  canUndo = false,
  onNotify,
}: SmartScholarshipParserPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [rawText, setRawText] = useState('');
  const [loadingMode, setLoadingMode] = useState<'hybrid' | 'local' | null>(null);

  // Result state
  const [engineUsed, setEngineUsed] = useState<string | null>(null);
  const [providerUsed, setProviderUsed] = useState<string | undefined>(undefined);
  const [warnings, setWarnings] = useState<string[]>([]);

  // Add mode summary
  const [addFilledFields, setAddFilledFields] = useState<
    Array<{ key: ScholarshipFieldKey; label: string; count?: number }>
  >([]);

  // Edit mode diff state
  const [hasAnalyzedEdit, setHasAnalyzedEdit] = useState(false);
  const [editDiffs, setEditDiffs] = useState<FieldDiff[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<ScholarshipFieldKey>>(new Set());
  const [aiChangeNotes, setAiChangeNotes] = useState<string[]>([]);
  const [appliedEditCount, setAppliedEditCount] = useState<number | null>(null);

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        onNotify('الحافظة فارغة', 'error');
        return;
      }
      setRawText(text);
    } catch {
      onNotify('تعذّر الوصول للحافظة — الصق النص يدوياً داخل الصندوق', 'error');
    }
  };

  const handleClear = () => {
    setRawText('');
    setEngineUsed(null);
    setProviderUsed(undefined);
    setWarnings([]);
    setAddFilledFields([]);
    setHasAnalyzedEdit(false);
    setEditDiffs([]);
    setSelectedKeys(new Set());
    setAiChangeNotes([]);
    setAppliedEditCount(null);
  };

  const processParsedResult = (
    parsed: ParsedScholarship,
    meta: { engine: string; provider?: string; aiChangeNotes?: string[]; warnings?: string[] }
  ) => {
    setEngineUsed(meta.engine);
    setProviderUsed(meta.provider);
    setWarnings(meta.warnings || parsed.warnings || []);

    if (mode === 'add') {
      const filled = onApplyAdd(parsed, {
        engine: meta.engine,
        provider: meta.provider,
        warnings: meta.warnings || parsed.warnings || [],
      });
      setAddFilledFields(filled);
    } else {
      const diffs = computeScholarshipDiff(currentScholarship, parsed, {
        openExplicit: parsed.openExplicit,
      });
      setEditDiffs(diffs);
      setSelectedKeys(new Set(diffs.map((d) => d.key)));
      setAiChangeNotes(meta.aiChangeNotes || []);
      setHasAnalyzedEdit(true);
      setAppliedEditCount(null);
    }
  };

  const handleAnalyze = async (runMode: 'hybrid' | 'local') => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      onNotify('يرجى لصق نص المنحة أولاً قبل التحليل', 'error');
      return;
    }

    if (runMode === 'local') {
      setLoadingMode('local');
      try {
        const localParsed = parseScholarshipText(trimmed);
        processParsedResult(localParsed, {
          engine: 'local',
          warnings: localParsed.warnings,
        });
      } finally {
        setLoadingMode(null);
      }
      return;
    }

    setLoadingMode('hybrid');
    try {
      const res = (await masterFetch('/api/master-admin/parse-scholarship', token, {
        rawText: trimmed,
        mode: 'hybrid',
        existingScholarship: mode === 'edit' ? currentScholarship : null,
      })) as ParseApiResponse;

      processParsedResult(res.parsed, {
        engine: res.engine,
        provider: res.provider,
        aiChangeNotes: res.aiChangeNotes || [],
        warnings: res.warnings || [],
      });
    } catch (err) {
      // Fallback to instant local parser if network/API call itself errored
      const localParsed = parseScholarshipText(trimmed);
      processParsedResult(localParsed, {
        engine: 'local-fallback',
        warnings: [
          `تعذّر الاتصال بالخادم (${(err as Error).message}) — تم التشغيل بالتحليل الفوري المحلي.`,
          ...localParsed.warnings,
        ],
      });
    } finally {
      setLoadingMode(null);
    }
  };

  const toggleDiffKey = (key: ScholarshipFieldKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedKeys.size === editDiffs.length) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(editDiffs.map((d) => d.key)));
    }
  };

  const handleApplySelectedDiffs = () => {
    if (selectedKeys.size === 0) {
      onNotify('يرجى تحديد تعديل واحد على الأقل لتطبيقه', 'error');
      return;
    }
    onApplyEditDiffs(editDiffs, selectedKeys);
    setAppliedEditCount(selectedKeys.size);
  };

  const engineLabel =
    engineUsed === 'hybrid'
      ? `محرك: AI + فوري${providerUsed ? ` (${providerUsed})` : ''}`
      : engineUsed === 'local-fallback'
      ? 'محرك: فوري محلي (احتياطي)'
      : 'محرك: فوري محلي';

  return (
    <div className="rounded-2xl border border-[#ff4500]/25 bg-gradient-to-br from-orange-50/70 via-white to-sky-50/50 dark:from-[#ff4500]/[0.08] dark:via-[#0f172a] dark:to-sky-500/[0.06] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-b border-orange-200/50 dark:border-white/10">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="flex items-center gap-2.5 text-right flex-1 min-w-0"
        >
          <span className="w-8 h-8 rounded-xl bg-[#ff4500]/15 text-[#ff4500] flex items-center justify-center shrink-0">
            {mode === 'edit' ? (
              <GitCompare className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                {mode === 'edit'
                  ? 'المحلل الذكي وكاشف التعديلات'
                  : 'المستخرج الذكي للمنحة (لصق وتعبئة تلقائية)'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ff4500] text-white">
                AI + فوري
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {mode === 'edit'
                ? 'ألصق النص المحدث للمنحة ليقارنه مع البيانات الحالية ويُظهر لك التعديلات في المواعيد والشروط وغيرها'
                : 'ألصق إعلان المنحة بالكامل (عربي أو إنجليزي) وسيُفرّغ تلقائياً في كل خانات النموذج بالأسفل للمراجعة'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 shrink-0"
          aria-label={collapsed ? 'فتح المحلل' : 'طي المحلل'}
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-3.5">
          {/* Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                نص المنحة الكامل
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">
                  {rawText.length.toLocaleString('en-US')} حرف
                </span>
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  لصق من الحافظة
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    مسح
                  </button>
                )}
              </div>
            </div>

            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={
                mode === 'edit'
                  ? 'ألصق هنا النص الجديد أو التحديثات الواردة على المنحة (مثلاً تمديد موعد التقديم، شروط جديدة، تعديل في المزايا...)'
                  : 'ألصق هنا نص المنحة بالكامل (سواء من قناة التليجرام أو موقع الجامعة بالإنجليزية أو العربية)...'
              }
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0b1220] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#ff4500]/30"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAnalyze('hybrid')}
              disabled={loadingMode !== null || !rawText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-50"
            >
              {loadingMode === 'hybrid' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {loadingMode === 'hybrid'
                  ? mode === 'edit'
                    ? 'جاري التحليل وكشف التعديلات...'
                    : 'جاري التحليل والتفريغ الذكي...'
                  : mode === 'edit'
                  ? 'تحليل ذكي وكشف التعديلات (AI + فوري)'
                  : 'تحليل ذكي مدمج (AI + فوري)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleAnalyze('local')}
              disabled={loadingMode !== null || !rawText.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs font-bold hover:border-slate-300 disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>تحليل فوري فقط</span>
            </button>

            {canUndo && onUndoLastApply && (
              <button
                type="button"
                onClick={() => {
                  onUndoLastApply();
                  setAppliedEditCount(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/15 mr-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{mode === 'edit' ? 'تراجع عن التعديلات' : 'تراجع عن التعبئة'}</span>
              </button>
            )}
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs space-y-1">
              {warnings.map((w, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* ADD MODE SUMMARY */}
          {mode === 'add' && engineUsed && (
            <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-[#0f172a]/90 border border-emerald-500/25 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    تم تعبئة {addFilledFields.length} حقل تلقائياً في النموذج بالأسفل — راجعها قبل الحفظ
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {engineLabel}
                </span>
              </div>

              {addFilledFields.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {addFilledFields.map((f) => (
                    <span
                      key={f.key}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold"
                    >
                      <Check className="w-3 h-3" />
                      <span>{f.label}</span>
                      {typeof f.count === 'number' && (
                        <span className="opacity-75">({f.count})</span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDIT MODE DIFF REVIEW */}
          {mode === 'edit' && hasAnalyzedEdit && (
            <div className="space-y-3 pt-1">
              {/* Engine & AI notes */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  نتيجة المقارنة مع بيانات المنحة الحالية
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300">
                  {engineLabel}
                </span>
              </div>

              {aiChangeNotes.length > 0 && (
                <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs space-y-1">
                  <div className="font-bold text-sky-800 dark:text-sky-300">
                    ملخص التعديلات المكتشفة بالذكاء الاصطناعي:
                  </div>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-200 space-y-0.5">
                    {aiChangeNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {editDiffs.length === 0 ? (
                <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>لم يتم اكتشاف أي اختلافات بين النص الجديد والبيانات الحالية للمنحة.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap px-1">
                    <span className="text-xs font-extrabold text-[#ff4500]">
                      تم اكتشاف {editDiffs.length} {editDiffs.length === 1 ? 'تعديل' : 'تعديلات'}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {selectedKeys.size === editDiffs.length ? 'إلغاء تحديد الكل' : 'تحديد الكل'}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[28rem] overflow-y-auto pr-0.5">
                    {editDiffs.map((diff) => (
                      <DiffRowItem
                        key={diff.key}
                        diff={diff}
                        checked={selectedKeys.has(diff.key)}
                        onToggle={() => toggleDiffKey(diff.key)}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleApplySelectedDiffs}
                      disabled={selectedKeys.size === 0}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a3a6e] text-white text-xs sm:text-sm font-bold hover:opacity-95 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>تطبيق التعديلات المحددة على النموذج ({selectedKeys.size})</span>
                    </button>

                    {appliedEditCount !== null && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          تم تطبيق {appliedEditCount} تعديلات على النموذج بالأسفل — راجعها ثم اضغط حفظ المنحة
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
