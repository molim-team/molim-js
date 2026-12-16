'use client';

import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Save, Search, Trash2 } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';

export interface MajorEntry {
  name: string;
  overview: string;
  core_subjects: string[];
  skills_acquired: string[];
  pros: string[];
  cons: string[];
  market_future: string;
  careers: string[];
}

interface MajorsTabProps {
  token: string;
  permissions: string[];
  data: Record<string, MajorEntry>;
  sha: string;
  prefill?: { id?: string; name?: string; overview?: string } | null;
  onClearPrefill?: () => void;
  onUpdated: (data: Record<string, MajorEntry>, newSha: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const emptyMajor = (): MajorEntry => ({
  name: '',
  overview: '',
  core_subjects: [],
  skills_acquired: [],
  pros: [],
  cons: [],
  market_future: '',
  careers: [],
});

export default function MajorsTab({
  token,
  permissions,
  data,
  sha,
  prefill,
  onClearPrefill,
  onUpdated,
  onNotify,
}: MajorsTabProps) {
  const canCreate = checkPermission(permissions, 'majors.create');
  const canEdit = checkPermission(permissions, 'majors.edit');
  const canDelete = checkPermission(permissions, 'majors.delete');

  const [search, setSearch] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingVal, setEditingVal] = useState<MajorEntry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (prefill) {
      setEditingKey(prefill.id || `major_${Date.now()}`);
      setEditingVal({
        ...emptyMajor(),
        name: prefill.name || '',
        overview: prefill.overview || '',
      });
      setIsNew(true);
      onClearPrefill?.();
    }
  }, [prefill, onClearPrefill]);

  const entries = Object.entries(data || {});
  const filtered = entries.filter(([key, val]) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      key.toLowerCase().includes(q) ||
      (val.name || '').toLowerCase().includes(q) ||
      (val.overview || '').toLowerCase().includes(q)
    );
  });

  const persist = async (
    nextData: Record<string, MajorEntry>,
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete'
  ) => {
    setSaving(true);
    try {
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'majors',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ التخصصات بنجاح ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const splitLines = (val: string) =>
    val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingKey || !editingVal) return;
    const cleanKey = editingKey.trim().replace(/\s+/g, '_');
    if (!cleanKey || !editingVal.name.trim()) {
      onNotify('يرجى إدخال معرف التخصص واسمه', 'error');
      return;
    }
    const nextData = { ...data, [cleanKey]: editingVal };
    const ok = await persist(
      nextData,
      `${isNew ? 'Add' : 'Update'} major: ${editingVal.name}`,
      isNew ? 'create' : 'edit'
    );
    if (ok) {
      setEditingKey(null);
      setEditingVal(null);
      setIsNew(false);
    }
  };

  const handleDelete = async (key: string) => {
    if (!canDelete) return;
    if (!confirm(`هل تريد حذف التخصص "${data[key]?.name || key}"؟`)) return;
    const nextData = { ...data };
    delete nextData[key];
    await persist(nextData, `Delete major: ${key}`, 'delete');
  };

  if (editingVal !== null && editingKey !== null) {
    return (
      <form onSubmit={handleSave} className="space-y-4 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">{isNew ? 'إضافة تخصص جديد' : `تعديل: ${editingVal.name}`}</h3>
          <button
            type="button"
            onClick={() => { setEditingKey(null); setEditingVal(null); setIsNew(false); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            إلغاء
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">معرف التخصص (ID بالإنجليزية مثل eng_ai)</label>
            <input
              type="text"
              value={editingKey}
              disabled={!isNew}
              onChange={(e) => setEditingKey(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm disabled:opacity-60"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم التخصص</label>
            <input
              type="text"
              value={editingVal.name}
              onChange={(e) => setEditingVal({ ...editingVal, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">نبذة عامة عن التخصص</label>
          <textarea
            rows={3}
            value={editingVal.overview}
            onChange={(e) => setEditingVal({ ...editingVal, overview: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">المواد الأساسية (سطر لكل مادة)</label>
            <textarea
              rows={4}
              value={(editingVal.core_subjects || []).join('\n')}
              onChange={(e) => setEditingVal({ ...editingVal, core_subjects: splitLines(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">المهارات المكتسبة (سطر لكل مهارة)</label>
            <textarea
              rows={4}
              value={(editingVal.skills_acquired || []).join('\n')}
              onChange={(e) => setEditingVal({ ...editingVal, skills_acquired: splitLines(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">الإيجابيات (سطر لكل نقطة)</label>
            <textarea
              rows={3}
              value={(editingVal.pros || []).join('\n')}
              onChange={(e) => setEditingVal({ ...editingVal, pros: splitLines(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">التحديات / السلبيات (سطر لكل نقطة)</label>
            <textarea
              rows={3}
              value={(editingVal.cons || []).join('\n')}
              onChange={(e) => setEditingVal({ ...editingVal, cons: splitLines(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">مستقبل سوق العمل</label>
          <textarea
            rows={3}
            value={editingVal.market_future}
            onChange={(e) => setEditingVal({ ...editingVal, market_future: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">المسارات الوظيفية (سطر لكل وظيفة)</label>
          <textarea
            rows={4}
            value={(editingVal.careers || []).join('\n')}
            onChange={(e) => setEditingVal({ ...editingVal, careers: splitLines(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ التخصص'}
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
            placeholder={`ابحث في ${entries.length} تخصص...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
          />
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditingKey(`major_${Date.now()}`);
              setEditingVal(emptyMajor());
              setIsNew(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            إضافة تخصص
          </button>
        )}
      </div>

      <div className="grid gap-3">
        {filtered.map(([key, item]) => (
          <div
            key={key}
            className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{item.name}</h4>
                <code className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10" dir="ltr">
                  {key}
                </code>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{item.overview}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => { setEditingKey(key); setEditingVal({ ...item }); setIsNew(false); }}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDelete(key)}
                  disabled={saving}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
