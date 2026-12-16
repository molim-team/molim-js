'use client';

import React, { useState } from 'react';
import { Building2, Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';

export interface PartnerCompany {
  id: string;
  name: string;
  type: string;
  track: string;
  website?: string;
  description?: string;
  active: boolean;
}

export interface PartnershipRequest {
  id: string;
  org_name: string;
  partner_type: string;
  contact_name: string;
  contact_role?: string;
  email: string;
  phone?: string;
  track: string;
  cooperation_level: string;
  details: string;
  status: string;
  admin_note?: string;
  created_at: string;
}

interface PartnershipsTabProps {
  token: string;
  permissions: string[];
  data: Record<string, unknown>;
  sha: string;
  requests: PartnershipRequest[];
  onUpdated: (data: Record<string, unknown>, newSha: string) => void;
  onRefreshRequests: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function PartnershipsTab({
  token,
  permissions,
  data,
  sha,
  requests,
  onUpdated,
  onRefreshRequests,
  onNotify,
}: PartnershipsTabProps) {
  const canCreate = checkPermission(permissions, 'partnerships.create');
  const canEdit = checkPermission(permissions, 'partnerships.edit');
  const canDelete = checkPermission(permissions, 'partnerships.delete');
  const canManageRequests = checkPermission(permissions, 'partnerships.requests');

  const [subTab, setSubTab] = useState<'companies' | 'requests'>('companies');
  const [editing, setEditing] = useState<PartnerCompany | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const partners = (Array.isArray(data?.partners) ? data.partners : []) as PartnerCompany[];

  const persistPartners = async (
    nextPartners: PartnerCompany[],
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete'
  ) => {
    setSaving(true);
    try {
      const nextData = { ...data, partners: nextPartners };
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'partnerships',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ قائمة الشركات والشركاء ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const next = isNew
      ? [editing, ...partners]
      : partners.map((p) => (p.id === editing.id ? editing : p));
    const ok = await persistPartners(
      next,
      `${isNew ? 'Add' : 'Update'} partner: ${editing.name}`,
      isNew ? 'create' : 'edit'
    );
    if (ok) {
      setEditing(null);
      setIsNew(false);
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!canDelete) return;
    if (!confirm('حذف هذه الشركة / الجهة الشريكة؟')) return;
    await persistPartners(partners.filter((p) => p.id !== id), `Delete partner: ${id}`, 'delete');
  };

  const updateRequestStatus = async (id: string, status: string) => {
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: 'update-partnership',
        id,
        status,
      });
      onNotify('تم تحديث حالة طلب الشراكة', 'success');
      onRefreshRequests();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('companies')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === 'companies'
                ? 'bg-[#1a3a6e] text-white'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10'
            }`}
          >
            الشركات والشركاء المعتمدون ({partners.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('requests')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === 'requests'
                ? 'bg-[#1a3a6e] text-white'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10'
            }`}
          >
            طلبات الشراكة الواردة ({requests.length})
          </button>
        </div>

        {subTab === 'companies' && !editing && canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditing({
                id: `partner-${Date.now()}`,
                name: '',
                type: 'شركة / جهة راعية / مقدم خدمات',
                track: 'شراكات الدعم والتمكين',
                website: '',
                description: '',
                active: true,
              });
              setIsNew(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ff4500] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            إضافة شركة / شريك
          </button>
        )}
      </div>

      {subTab === 'companies' && editing && (
        <form onSubmit={handleSaveCompany} className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">{isNew ? 'إضافة شركة أو جهة شريكة' : `تعديل: ${editing.name}`}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs px-3 py-1 rounded-lg bg-slate-100 dark:bg-white/10">
              إلغاء
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">اسم الشركة / المؤسسة</label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">التصنيف</label>
              <input
                type="text"
                value={editing.type}
                onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">مسار الشراكة</label>
              <input
                type="text"
                value={editing.track}
                onChange={(e) => setEditing({ ...editing, track: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الموقع الإلكتروني</label>
              <input
                type="url"
                value={editing.website || ''}
                onChange={(e) => setEditing({ ...editing, website: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                dir="ltr"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">نبذة عن الشراكة / الشركة</label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#ff4500] text-white text-sm font-bold">
              <Save className="w-4 h-4" />
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
      )}

      {subTab === 'companies' && !editing && (
        <div className="grid gap-3">
          {partners.length === 0 && (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-500">
              لا توجد شركات أو جهات شريكة مضافة بعد. اضغط &quot;إضافة شركة / شريك&quot; للبدء.
            </div>
          )}
          {partners.map((p) => (
            <div key={p.id} className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#ff4500]" />
                  <h4 className="font-bold text-sm">{p.name}</h4>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10">{p.type}</span>
                </div>
                {p.description && <p className="text-xs text-slate-500">{p.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => { setEditing({ ...p }); setIsNew(false); }}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 text-xs font-semibold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    تعديل
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCompany(p.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'requests' && (
        <div className="grid gap-3">
          {requests.length === 0 && (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-500">
              لا توجد طلبات شراكة واردة حتى الآن.
            </div>
          )}
          {requests.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm">{r.org_name} <span className="text-xs font-normal text-slate-500">({r.partner_type})</span></h4>
                  <p className="text-xs text-slate-500">{r.contact_name} · {r.email} {r.phone ? `· ${r.phone}` : ''}</p>
                </div>
                {canManageRequests ? (
                  <CustomSelect
                    value={r.status}
                    onChange={(val) => updateRequestStatus(r.id, val)}
                    size="sm"
                    align="left"
                    searchable={false}
                    ariaLabel="تحديث حالة طلب الشراكة"
                    options={[
                      { value: 'pending', label: 'قيد الانتظار' },
                      { value: 'reviewed', label: 'تمت المراجعة' },
                      { value: 'approved', label: 'مقبول' },
                      { value: 'rejected', label: 'مرفوض' },
                    ]}
                    className="min-w-[135px]"
                  />
                ) : (
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 font-semibold">
                    {r.status}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/5 p-3 rounded-xl whitespace-pre-line">{r.details}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
