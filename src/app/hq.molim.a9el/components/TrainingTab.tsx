'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Edit3, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';

export interface TrainingSection {
  heading: string;
  description: string;
  items: string[];
}

export interface TrainingModule {
  id: string;
  title: string;
  icon: string;
  sections: TrainingSection[];
}

export interface TrainingQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TrainingMediaItem {
  id: string;
  title: string;
  type: 'video' | 'livestream' | 'link';
  url: string;
  duration?: string;
  thumbnail?: string;
  description?: string;
}

export interface TrainingProgram {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  playlistUrl?: string;
  coverImage?: string;
  active: boolean;
  passScore: number;
  items?: TrainingMediaItem[];
  modules: TrainingModule[];
  questions: TrainingQuestion[];
}

export interface TrainingData {
  programs: TrainingProgram[];
  livestreams?: TrainingMediaItem[];
  videos?: TrainingMediaItem[];
}

interface TrainingTabProps {
  token: string;
  permissions: string[];
  data: TrainingData;
  sha: string;
  onUpdated: (data: TrainingData, newSha: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function TrainingTab({
  token,
  permissions,
  data,
  sha,
  onUpdated,
  onNotify,
}: TrainingTabProps) {
  const canCreate = checkPermission(permissions, 'training.create');
  const canEditBasic = checkPermission(permissions, 'training.edit');
  const canManageMedia = checkPermission(permissions, 'training.manage_media');
  const canManageModules = checkPermission(permissions, 'training.manage_modules');
  const canManageQuestions = checkPermission(permissions, 'training.manage_questions');
  const canDelete = checkPermission(permissions, 'training.delete');
  const canOpenEditor = canEditBasic || canManageMedia || canManageModules || canManageQuestions;

  const [editing, setEditing] = useState<TrainingProgram | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const programs = data?.programs || [];

  const persist = async (
    nextPrograms: TrainingProgram[],
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete'
  ) => {
    setSaving(true);
    try {
      const nextData: TrainingData = {
        ...data,
        programs: nextPrograms,
      };
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'training',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ البرامج التدريبية بنجاح ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.id.trim() || !editing.title.trim()) {
      onNotify('يرجى إدخال معرف البرنامج وعنوانه', 'error');
      return;
    }
    const nextPrograms = isNew
      ? [...programs, editing]
      : programs.map((p) => (p.id === editing.id ? editing : p));
    const ok = await persist(
      nextPrograms,
      `${isNew ? 'Add' : 'Update'} training program: ${editing.title}`,
      isNew ? 'create' : 'edit'
    );
    if (ok) {
      setEditing(null);
      setIsNew(false);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (!canDelete) return;
    if (!confirm('هل تريد حذف هذا البرنامج التدريبي؟')) return;
    await persist(programs.filter((p) => p.id !== id), `Delete training program: ${id}`, 'delete');
  };

  if (editing) {
    return (
      <form onSubmit={handleSaveProgram} className="space-y-6 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">{isNew ? 'إنشاء برنامج تدريبي جديد' : `تعديل: ${editing.title}`}</h3>
          <button
            type="button"
            onClick={() => { setEditing(null); setIsNew(false); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            إلغاء
          </button>
        </div>

        {/* Basic info (shown when creating or when user has training.edit) */}
        {(isNew || canEditBasic) && (
        <>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">معرف البرنامج (Slug بالإنجليزية للرابط)</label>
            <input
              type="text"
              value={editing.id}
              disabled={!isNew}
              onChange={(e) => setEditing({ ...editing, id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm disabled:opacity-60"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم البرنامج التدريبي</label>
            <input
              type="text"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">العنوان الفرعي</label>
            <input
              type="text"
              value={editing.subtitle || ''}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">درجة النجاح (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={editing.passScore}
                onChange={(e) => setEditing({ ...editing, passScore: Number(e.target.value || 80) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                id="tr-active"
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="w-4 h-4 accent-[#ff4500]"
              />
              <label htmlFor="tr-active" className="text-xs font-semibold">البرنامج مفعّل</label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">وصف البرنامج</label>
          <textarea
            rows={2}
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">التصنيف (مثل: منح أوروبا)</label>
            <input
              type="text"
              value={editing.category || ''}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              placeholder="منح أوروبا"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">رابط قائمة التشغيل في يوتيوب (اختياري)</label>
            <input
              type="url"
              value={editing.playlistUrl || ''}
              onChange={(e) => setEditing({ ...editing, playlistUrl: e.target.value })}
              placeholder="https://youtube.com/playlist?list=..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">رابط صورة الغلاف (اختياري)</label>
            <input
              type="url"
              value={editing.coverImage || ''}
              onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
              placeholder="تُجلب تلقائياً من أول فيديو إن تُركت فارغة"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              dir="ltr"
            />
          </div>
        </div>
        </>
        )}

        {/* Playlist media items */}
        {(isNew || canManageMedia) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">فيديوهات وبثوث وروابط البرنامج ({(editing.items || []).length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  items: [
                    ...(editing.items || []),
                    {
                      id: `item-${Date.now()}`,
                      title: '',
                      type: 'video',
                      url: '',
                      duration: '',
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#ff4500] text-white text-xs font-semibold"
            >
              + إضافة فيديو / بث / رابط
            </button>
          </div>

          {(editing.items || []).map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2.5"
            >
              <div className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.title}
                  placeholder="عنوان الفيديو أو البث"
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, title: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm font-semibold"
                />
                <CustomSelect
                  value={item.type || 'video'}
                  onChange={(val) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, type: val as TrainingMediaItem['type'] };
                    setEditing({ ...editing, items: next });
                  }}
                  size="sm"
                  searchable={false}
                  ariaLabel="نوع المحتوى"
                  options={[
                    { value: 'video', label: 'فيديو يوتيوب' },
                    { value: 'livestream', label: 'بث يوتيوب' },
                    { value: 'link', label: 'رابط خارجي' },
                  ]}
                  className="sm:col-span-2"
                />
                <input
                  type="text"
                  value={item.duration || ''}
                  placeholder="المدة (12:30)"
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, duration: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                  dir="ltr"
                />
                <input
                  type="url"
                  value={item.url}
                  placeholder="https://youtube.com/watch?v=..."
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, url: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      items: (editing.items || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-1.5 text-rose-500 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        )}

        {/* Modules inside program */}
        {(isNew || canManageModules) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">الوحدات والمحتوى الداخلي ({editing.modules.length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  modules: [
                    ...editing.modules,
                    {
                      id: `mod-${Date.now()}`,
                      title: 'وحدة جديدة',
                      icon: '📘',
                      sections: [{ heading: '', description: '', items: [] }],
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#1a3a6e] text-white text-xs font-semibold"
            >
              + إضافة وحدة
            </button>
          </div>

          {editing.modules.map((mod, mIdx) => (
            <div key={mod.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={mod.icon}
                  onChange={(e) => {
                    const next = [...editing.modules];
                    next[mIdx] = { ...mod, icon: e.target.value };
                    setEditing({ ...editing, modules: next });
                  }}
                  className="w-12 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-center text-sm"
                />
                <input
                  type="text"
                  value={mod.title}
                  placeholder="عنوان الوحدة"
                  onChange={(e) => {
                    const next = [...editing.modules];
                    next[mIdx] = { ...mod, title: e.target.value };
                    setEditing({ ...editing, modules: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEditing({
                      ...editing,
                      modules: editing.modules.filter((_, i) => i !== mIdx),
                    });
                  }}
                  className="p-1.5 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {mod.sections.map((sec, sIdx) => (
                <div key={sIdx} className="p-3 rounded-lg bg-white dark:bg-[#0f172a] border border-slate-200/70 dark:border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="عنوان فرعي داخل الوحدة"
                      value={sec.heading}
                      onChange={(e) => {
                        const nextMods = [...editing.modules];
                        const nextSecs = [...mod.sections];
                        nextSecs[sIdx] = { ...sec, heading: e.target.value };
                        nextMods[mIdx] = { ...mod, sections: nextSecs };
                        setEditing({ ...editing, modules: nextMods });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold bg-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextMods = [...editing.modules];
                        nextMods[mIdx] = {
                          ...mod,
                          sections: mod.sections.filter((_, i) => i !== sIdx),
                        };
                        setEditing({ ...editing, modules: nextMods });
                      }}
                      className="text-xs text-rose-500 px-2"
                    >
                      حذف القسم
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="نص أو شرح..."
                    value={sec.description}
                    onChange={(e) => {
                      const nextMods = [...editing.modules];
                      const nextSecs = [...mod.sections];
                      nextSecs[sIdx] = { ...sec, description: e.target.value };
                      nextMods[mIdx] = { ...mod, sections: nextSecs };
                      setEditing({ ...editing, modules: nextMods });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-transparent"
                  />
                  <textarea
                    rows={3}
                    placeholder="نقاط القائمة (سطر لكل نقطة)"
                    value={(sec.items || []).join('\n')}
                    onChange={(e) => {
                      const nextMods = [...editing.modules];
                      const nextSecs = [...mod.sections];
                      nextSecs[sIdx] = {
                        ...sec,
                        items: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                      };
                      nextMods[mIdx] = { ...mod, sections: nextSecs };
                      setEditing({ ...editing, modules: nextMods });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-transparent"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const nextMods = [...editing.modules];
                  nextMods[mIdx] = {
                    ...mod,
                    sections: [...mod.sections, { heading: '', description: '', items: [] }],
                  };
                  setEditing({ ...editing, modules: nextMods });
                }}
                className="text-xs font-semibold text-[#1a3a6e] dark:text-sky-300"
              >
                + إضافة قسم داخل الوحدة
              </button>
            </div>
          ))}
        </div>
        )}

        {/* Quiz Questions */}
        {(isNew || canManageQuestions) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">أسئلة الاختبار ({editing.questions.length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  questions: [
                    ...editing.questions,
                    {
                      id: `q-${Date.now()}`,
                      question: '',
                      options: ['', '', '', ''],
                      correctIndex: 0,
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
            >
              + إضافة سؤال
            </button>
          </div>

          {editing.questions.map((q, qIdx) => (
            <div key={q.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`السؤال ${qIdx + 1}`}
                  value={q.question}
                  onChange={(e) => {
                    const next = [...editing.questions];
                    next[qIdx] = { ...q, question: e.target.value };
                    setEditing({ ...editing, questions: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      questions: editing.questions.filter((_, i) => i !== qIdx),
                    })
                  }
                  className="p-1.5 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === oIdx}
                      onChange={() => {
                        const next = [...editing.questions];
                        next[qIdx] = { ...q, correctIndex: oIdx };
                        setEditing({ ...editing, questions: next });
                      }}
                      className="accent-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder={`خيار ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const next = [...editing.questions];
                        const nextOpts = [...q.options];
                        nextOpts[oIdx] = e.target.value;
                        next[qIdx] = { ...q, options: nextOpts };
                        setEditing({ ...editing, questions: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ البرنامج التدريبي'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          أنشئ برامج تدريبية وأضف بداخلها وحدات وأقساماً واختبارات تقييمية تظهر تلقائياً في الموقع.
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditing({
                id: `program-${Date.now()}`,
                title: '',
                subtitle: '',
                description: '',
                active: true,
                passScore: 80,
                category: '',
                playlistUrl: '',
                coverImage: '',
                items: [],
                modules: [],
                questions: [],
              });
              setIsNew(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            برنامج تدريبي جديد
          </button>
        )}
      </div>

      <div className="grid gap-3">
        {programs.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-slate-900 dark:text-white">{p.title}</h4>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {p.items?.length || 0} فيديو/بث · {p.modules?.length || 0} وحدات · {p.questions?.length || 0} أسئلة
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{p.subtitle || p.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={p.id === 'support-training' ? '/support-training' : `/training/${p.id}`}
                target="_blank"
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-semibold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                معاينة
              </Link>
              {canOpenEditor && (
                <button
                  type="button"
                  onClick={() => { setEditing(JSON.parse(JSON.stringify(p))); setIsNew(false); }}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDeleteProgram(p.id)}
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
