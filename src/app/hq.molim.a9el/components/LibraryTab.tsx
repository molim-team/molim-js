'use client';

import React, { useEffect, useState } from 'react';
import { Edit3, FolderPlus, Plus, Save, Search, Trash2, Upload } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';

export interface LibraryCategory {
  id: string;
  label: string;
  iconName: string;
  accent: string;
  bg: string;
}

export interface LibraryGuide {
  id: string;
  title: string;
  description: string;
  category: string;
  tag: string;
  iconName: string;
  filePath?: string;
  fileName?: string;
  available: boolean;
  featured?: number;
}

export interface LibraryData {
  categories: LibraryCategory[];
  guides: LibraryGuide[];
}

interface LibraryTabProps {
  token: string;
  permissions: string[];
  data: LibraryData;
  sha: string;
  prefill?: Partial<LibraryGuide> | null;
  onClearPrefill?: () => void;
  onUpdated: (data: LibraryData, newSha: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const ICON_OPTIONS = [
  'ScrollText',
  'Globe2',
  'FileText',
  'Languages',
  'BookOpenCheck',
  'NotebookPen',
  'PenLine',
  'Files',
  'Users',
  'GraduationCap',
];

export default function LibraryTab({
  token,
  permissions,
  data,
  sha,
  prefill,
  onClearPrefill,
  onUpdated,
  onNotify,
}: LibraryTabProps) {
  const canCreate = checkPermission(permissions, 'library.create');
  const canEdit = checkPermission(permissions, 'library.edit');
  const canDelete = checkPermission(permissions, 'library.delete');
  const canUpload = checkPermission(permissions, 'library.upload');
  const canCategories = checkPermission(permissions, 'library.categories');

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editingGuide, setEditingGuide] = useState<LibraryGuide | null>(null);
  const [isNewGuide, setIsNewGuide] = useState(false);
  const [editingCat, setEditingCat] = useState<LibraryCategory | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    if (prefill) {
      setEditingGuide({
        id: prefill.id || `guide-${Date.now()}`,
        title: prefill.title || '',
        description: prefill.description || '',
        category: prefill.category || 'apply',
        tag: prefill.tag || 'جديد',
        iconName: prefill.iconName || 'FileText',
        filePath: prefill.filePath || '',
        fileName: prefill.fileName || '',
        available: prefill.available ?? true,
      });
      setIsNewGuide(true);
      onClearPrefill?.();
    }
  }, [prefill, onClearPrefill]);

  const categories = data.categories || [];
  const guides = data.guides || [];

  const filtered = guides.filter((g) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.id.toLowerCase().includes(q);
    const matchesCat = catFilter === 'all' || g.category === catFilter;
    return matchesQ && matchesCat;
  });

  const persist = async (
    nextData: LibraryData,
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete' | 'categories'
  ) => {
    setSaving(true);
    try {
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'library',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ بيانات المكتبة والدلائل ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuide) return;
    if (!editingGuide.id.trim() || !editingGuide.title.trim()) {
      onNotify('يرجى إدخال معرف الدليل وعنوانه', 'error');
      return;
    }
    const nextGuides = isNewGuide
      ? [...guides, editingGuide]
      : guides.map((g) => (g.id === editingGuide.id ? editingGuide : g));

    const ok = await persist(
      { categories, guides: nextGuides },
      `${isNewGuide ? 'Add' : 'Update'} library guide: ${editingGuide.title}`,
      isNewGuide ? 'create' : 'edit'
    );
    if (ok) {
      setEditingGuide(null);
      setIsNewGuide(false);
    }
  };

  const handleDeleteGuide = async (id: string) => {
    if (!canDelete) return;
    if (!confirm('هل تريد حذف هذا الدليل من المكتبة؟')) return;
    const nextGuides = guides.filter((g) => g.id !== id);
    await persist({ categories, guides: nextGuides }, `Delete library guide: ${id}`, 'delete');
  };

  const handleUploadGuideFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingGuide) return;

    // Vercel serverless body limit is ~4.5 MB; base64 adds ~33% overhead (~3.2 MB raw limit)
    if (file.size > 3.2 * 1024 * 1024) {
      onNotify(
        'حجم الملف أكبر من 3.2 ميجابايت — ارفعه على Google Drive وضع رابطه في خانة المسار/الرابط',
        'error'
      );
      return;
    }

    setUploadingFile(true);
    try {
      const contentBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
        reader.readAsDataURL(file);
      });

      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'upload-guide-file',
        fileName: file.name,
        contentBase64,
      });

      setEditingGuide((prev) =>
        prev
          ? {
              ...prev,
              filePath: res.filePath || prev.filePath,
              fileName: prev.fileName?.trim() ? prev.fileName : file.name,
            }
          : prev
      );
      onNotify('تم رفع ملف الدليل بنجاح ✅', 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    const nextCats = isNewCat
      ? [...categories, editingCat]
      : categories.map((c) => (c.id === editingCat.id ? editingCat : c));
    const ok = await persist(
      { categories: nextCats, guides },
      `${isNewCat ? 'Add' : 'Update'} library category: ${editingCat.label}`,
      'categories'
    );
    if (ok) {
      setEditingCat(null);
      setIsNewCat(false);
    }
  };

  if (editingGuide) {
    return (
      <form onSubmit={handleSaveGuide} className="space-y-4 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">{isNewGuide ? 'إضافة دليل جديد' : `تعديل الدليل: ${editingGuide.title}`}</h3>
          <button
            type="button"
            onClick={() => { setEditingGuide(null); setIsNewGuide(false); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            إلغاء
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">المعرف (ID)</label>
            <input
              type="text"
              value={editingGuide.id}
              disabled={!isNewGuide}
              onChange={(e) => setEditingGuide({ ...editingGuide, id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm disabled:opacity-60"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم / عنوان الدليل</label>
            <input
              type="text"
              value={editingGuide.title}
              onChange={(e) => setEditingGuide({ ...editingGuide, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">التصنيف</label>
            <CustomSelect
              value={editingGuide.category}
              onChange={(val) => setEditingGuide({ ...editingGuide, category: val })}
              options={categories
                .filter((c) => c.id !== 'all')
                .map((c) => ({ value: c.id, label: c.label }))}
              searchable={categories.length > 7}
              ariaLabel="التصنيف"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">الوسم (Tag)</label>
            <input
              type="text"
              value={editingGuide.tag}
              onChange={(e) => setEditingGuide({ ...editingGuide, tag: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">
              ملف الدليل (ارفع ملف PDF مباشرة حتى 3.2MB، أو ضع مساراً / رابط Google Drive خارجي)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={editingGuide.filePath || ''}
                onChange={(e) => setEditingGuide({ ...editingGuide, filePath: e.target.value })}
                placeholder="/my-guide.pdf أو https://drive.google.com/..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
              {canUpload && (
                <label
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1a3a6e] text-white text-xs font-bold cursor-pointer shrink-0 ${
                    uploadingFile ? 'opacity-60 pointer-events-none' : 'hover:opacity-90'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  {uploadingFile ? 'جاري الرفع...' : 'رفع ملف من جهازك'}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp"
                    onChange={handleUploadGuideFile}
                    className="hidden"
                    disabled={uploadingFile}
                  />
                </label>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم الملف عند التحميل</label>
            <input
              type="text"
              value={editingGuide.fileName || ''}
              onChange={(e) => setEditingGuide({ ...editingGuide, fileName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">الأيقونة</label>
            <CustomSelect
              value={editingGuide.iconName}
              onChange={(val) => setEditingGuide({ ...editingGuide, iconName: val })}
              options={ICON_OPTIONS.map((ic) => ({ value: ic, label: ic }))}
              searchable
              searchPlaceholder="ابحث عن اسم الأيقونة..."
              ariaLabel="الأيقونة"
            />
          </div>
          <div className="flex items-center gap-3 pt-5">
            <input
              id="guide-avail"
              type="checkbox"
              checked={editingGuide.available}
              onChange={(e) => setEditingGuide({ ...editingGuide, available: e.target.checked })}
              className="w-4 h-4 accent-[#ff4500]"
            />
            <label htmlFor="guide-avail" className="text-sm font-semibold">متاح للتحميل حالياً</label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">وصف الدليل</label>
          <textarea
            rows={3}
            value={editingGuide.description}
            onChange={(e) => setEditingGuide({ ...editingGuide, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            required
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ الدليل'}
          </button>
        </div>
      </form>
    );
  }

  if (editingCat) {
    return (
      <form onSubmit={handleSaveCategory} className="space-y-4 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">{isNewCat ? 'إضافة تصنيف جديد' : `تعديل التصنيف: ${editingCat.label}`}</h3>
          <button
            type="button"
            onClick={() => { setEditingCat(null); setIsNewCat(false); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            إلغاء
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">معرف التصنيف (ID)</label>
            <input
              type="text"
              value={editingCat.id}
              disabled={!isNewCat}
              onChange={(e) => setEditingCat({ ...editingCat, id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم التصنيف</label>
            <input
              type="text"
              value={editingCat.label}
              onChange={(e) => setEditingCat({ ...editingCat, label: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1a3a6e] text-white text-sm font-bold"
          >
            <Save className="w-4 h-4" />
            حفظ التصنيف
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث عن دليل..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm"
            />
          </div>
          <CustomSelect
            value={catFilter}
            onChange={setCatFilter}
            options={categories.map((c) => ({ value: c.id, label: c.label }))}
            searchable={false}
            ariaLabel="تصفية حسب التصنيف"
            className="min-w-[170px]"
          />
        </div>
        <div className="flex items-center gap-2">
          {canCategories && (
            <button
              type="button"
              onClick={() => {
                setEditingCat({
                  id: `cat-${Date.now()}`,
                  label: '',
                  iconName: 'LayoutGrid',
                  accent: 'text-[#ff4500]',
                  bg: 'bg-[#ff4500]/10',
                });
                setIsNewCat(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold"
            >
              <FolderPlus className="w-4 h-4" />
              تصنيف جديد
            </button>
          )}
          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setEditingGuide({
                  id: `guide-${Date.now()}`,
                  title: '',
                  description: '',
                  category: 'apply',
                  tag: 'جديد',
                  iconName: 'FileText',
                  filePath: '',
                  fileName: '',
                  available: true,
                });
                setIsNewGuide(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              إضافة دليل
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3">
        {filtered.map((g) => (
          <div
            key={g.id}
            className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{g.title}</h4>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10">
                  {categories.find((c) => c.id === g.category)?.label || g.category}
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    g.available ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                  }`}
                >
                  {g.available ? 'متاح' : 'قريباً'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{g.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => { setEditingGuide({ ...g }); setIsNewGuide(false); }}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDeleteGuide(g.id)}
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
