'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Lock,
  Minus,
  Plus,
  Save,
  Shield,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ALL_SECTIONS,
  checkPermission,
  getSectionSelectionState,
  masterFetch,
  PERMISSION_GROUPS,
  ROLE_PRESETS,
  SECTION_LABELS,
  SectionKey,
  toggleGranularPermission,
  toggleSectionPermissions,
} from './apiClient';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  is_active: boolean;
  created_at: string;
}

interface AdminInviteRow {
  id: string;
  code: string;
  role: string;
  permissions: string[];
  uses_left: number;
  is_active: boolean;
  expires_at: string | null;
  note?: string;
}

interface AccessTabProps {
  token: string;
  permissions: string[];
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

function GranularPermissionEditor({
  value,
  onChange,
  disabled = false,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const isAll = value.includes('*');

  const toggleExpand = (sec: string) => {
    setExpandedSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  const expandAll = () => {
    const allOpen = PERMISSION_GROUPS.every((g) => expandedSections[g.section]);
    const next: Record<string, boolean> = {};
    PERMISSION_GROUPS.forEach((g) => {
      next[g.section] = !allOpen;
    });
    setExpandedSections(next);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(isAll ? [] : ['*'])}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              isAll
                ? 'bg-[#ff4500] text-white border-[#ff4500]'
                : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
            } disabled:opacity-50`}
          >
            {isAll ? '✓ كل الأقسام والصلاحيات (*)' : 'منح كل الصلاحيات (*)'}
          </button>
          {value.length > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange([])}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-500/10 hover:bg-rose-500/15 disabled:opacity-50"
            >
              مسح الكل
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={expandAll}
          className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
        >
          {PERMISSION_GROUPS.every((g) => expandedSections[g.section])
            ? 'طي كل الأقسام'
            : 'توسيع كل الأقسام للتفصيل'}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {PERMISSION_GROUPS.map((group) => {
          const state = getSectionSelectionState(value, group.section);
          const isOpen = !!expandedSections[group.section];
          const hasMultiple = group.permissions.length > 1;

          return (
            <div
              key={group.section}
              className={`rounded-xl border transition overflow-hidden ${
                state.all
                  ? 'border-[#1a3a6e]/40 dark:border-sky-400/40 bg-[#1a3a6e]/[0.03] dark:bg-sky-500/[0.06]'
                  : state.some
                  ? 'border-amber-500/40 bg-amber-500/[0.04]'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a]'
              }`}
            >
              {/* Section Header */}
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(toggleSectionPermissions(value, group.section))}
                    title={state.all ? 'إلغاء تحديد القسم بالكامل' : 'تحديد القسم بالكامل'}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                      state.all
                        ? 'bg-[#1a3a6e] border-[#1a3a6e] text-white'
                        : state.some
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'border-slate-300 dark:border-white/25 bg-white dark:bg-white/5'
                    } disabled:opacity-50`}
                  >
                    {state.all ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : state.some ? (
                      <Minus className="w-3.5 h-3.5" />
                    ) : null}
                  </button>

                  <button
                    type="button"
                    onClick={() => hasMultiple && toggleExpand(group.section)}
                    className="text-right min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {group.label}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                          state.all
                            ? 'bg-[#1a3a6e]/15 text-[#1a3a6e] dark:bg-sky-400/20 dark:text-sky-300'
                            : state.some
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-100 dark:bg-white/10 text-slate-500'
                        }`}
                      >
                        {state.selected}/{state.total}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {group.description}
                    </p>
                  </button>
                </div>

                {hasMultiple && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(group.section)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15 shrink-0"
                  >
                    <span>تفصيل</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>

              {/* Granular Sub-Permissions */}
              {isOpen && hasMultiple && (
                <div className="px-3 pb-3 pt-2 border-t border-slate-100 dark:border-white/10 space-y-1.5 bg-slate-50/70 dark:bg-black/20">
                  {group.permissions.map((perm) => {
                    const checked = checkPermission(value, perm.key);
                    return (
                      <label
                        key={perm.key}
                        className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition text-xs ${
                          checked
                            ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/5'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() => onChange(toggleGranularPermission(value, perm.key))}
                          className="w-4 h-4 rounded accent-[#ff4500] shrink-0"
                        />
                        <span>{perm.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PermissionSummaryBadges({ permissions }: { permissions: string[] }) {
  if (permissions?.includes('*')) {
    return (
      <span className="text-[11px] px-2.5 py-1 rounded-lg bg-[#ff4500]/15 text-[#ff4500] font-bold">
        صلاحية كاملة على كل الأقسام (*)
      </span>
    );
  }

  const activeSections = ALL_SECTIONS.map((sec) => ({
    sec,
    state: getSectionSelectionState(permissions, sec),
  })).filter((x) => x.state.selected > 0);

  if (activeSections.length === 0) {
    return (
      <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-white/10 text-slate-500">
        بدون صلاحيات
      </span>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {activeSections.map(({ sec, state }) => (
        <span
          key={sec}
          className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border ${
            state.all
              ? 'bg-[#1a3a6e] text-white border-[#1a3a6e]'
              : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
          }`}
        >
          {SECTION_LABELS[sec as SectionKey]}
          {state.total > 1 ? ` (${state.selected}/${state.total})` : ''}
        </span>
      ))}
    </div>
  );
}

export default function AccessTab({ token, permissions, onNotify }: AccessTabProps) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [invites, setInvites] = useState<AdminInviteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const canManageInvites = checkPermission(permissions, 'access.invites');
  const canManageUsers = checkPermission(permissions, 'access.manage_users');
  const canResetPassword = checkPermission(permissions, 'access.reset_password');

  const [newInvite, setNewInvite] = useState({
    role: 'scholarships_editor',
    permissions: [
      'overview',
      'scholarships.view',
      'scholarships.create',
      'scholarships.edit',
      'scholarships.toggle_open',
    ] as string[],
    maxUses: 1,
    expiresInDays: 7,
    note: '',
  });

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [draftUserRole, setDraftUserRole] = useState('');
  const [draftUserPerms, setDraftUserPerms] = useState<string[]>([]);
  const [savingUser, setSavingUser] = useState(false);

  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, iRes] = await Promise.all([
        masterFetch('/api/master-admin/auth', token, { action: 'list-users' }),
        masterFetch('/api/master-admin/auth', token, { action: 'list-invites' }),
      ]);
      setUsers(uRes.users || []);
      setInvites(iRes.invites || []);
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, onNotify]);

  useEffect(() => {
    let active = true;
    Promise.all([
      masterFetch('/api/master-admin/auth', token, { action: 'list-users' }),
      masterFetch('/api/master-admin/auth', token, { action: 'list-invites' }),
    ])
      .then(([uRes, iRes]) => {
        if (!active) return;
        setUsers(uRes.users || []);
        setInvites(iRes.invites || []);
      })
      .catch((err) => {
        if (!active) return;
        onNotify((err as Error).message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, onNotify]);

  const applyPresetToInvite = (presetKey: string) => {
    const preset = ROLE_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setNewInvite((prev) => ({
      ...prev,
      role: preset.key,
      permissions: [...preset.permissions],
    }));
  };

  const applyPresetToUser = async (u: AdminUserRow, presetKey: string) => {
    const preset = ROLE_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    try {
      await masterFetch('/api/master-admin/auth', token, {
        action: 'update-user',
        userId: u.id,
        role: preset.key,
        permissions: [...preset.permissions],
      });
      onNotify(`تم تطبيق رتبة "${preset.label}" بنجاح ✅`, 'success');
      if (editingUserId === u.id) {
        setDraftUserRole(preset.key);
        setDraftUserPerms([...preset.permissions]);
      }
      loadData();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const openUserPermissionsEditor = (u: AdminUserRow) => {
    if (editingUserId === u.id) {
      setEditingUserId(null);
      return;
    }
    setEditingUserId(u.id);
    setDraftUserRole(u.role || '');
    setDraftUserPerms(Array.isArray(u.permissions) ? [...u.permissions] : []);
  };

  const handleSaveUserPermissions = async (userId: string) => {
    setSavingUser(true);
    try {
      await masterFetch('/api/master-admin/auth', token, {
        action: 'update-user',
        userId,
        role: draftUserRole.trim() || 'custom',
        permissions: draftUserPerms,
      });
      onNotify('تم حفظ الرتبة والصلاحيات التفصيلية بنجاح ✅', 'success');
      setEditingUserId(null);
      loadData();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setSavingUser(false);
    }
  };

  const handleResetPassword = async (userId: string) => {
    if (resetPasswordVal.length < 8) {
      onNotify('كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل', 'error');
      return;
    }
    try {
      await masterFetch('/api/master-admin/auth', token, {
        action: 'reset-password',
        userId,
        newPassword: resetPasswordVal,
      });
      onNotify('تم تحديث كلمة المرور بنجاح ✅', 'success');
      setResetUserId(null);
      setResetPasswordVal('');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newInvite.permissions.length === 0) {
      onNotify('يرجى تحديد صلاحية واحدة على الأقل للرتبة', 'error');
      return;
    }
    try {
      const res = await masterFetch('/api/master-admin/auth', token, {
        action: 'create-invite',
        ...newInvite,
      });
      onNotify(`تم توليد رمز الدعوة: ${res.invite?.code}`, 'success');
      loadData();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const handleRevokeInvite = async (inviteId: string) => {
    try {
      await masterFetch('/api/master-admin/auth', token, {
        action: 'revoke-invite',
        inviteId,
      });
      onNotify('تم تعطيل رمز الدعوة', 'success');
      loadData();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const toggleUserActive = async (u: AdminUserRow) => {
    try {
      await masterFetch('/api/master-admin/auth', token, {
        action: 'update-user',
        userId: u.id,
        is_active: !u.is_active,
      });
      onNotify('تم تحديث حالة الحساب', 'success');
      loadData();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Invite Code */}
      {canManageInvites && (
        <form
          onSubmit={handleCreateInvite}
          className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-5"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#ff4500]" />
            <h3 className="font-bold">توليد رمز دعوة / تفعيل لحساب أو رتبة مخصصة</h3>
          </div>

          {/* Role Presets */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              قوالب رتب جاهزة (اختر قالباً ثم عدّل تفاصيل الصلاحيات أدناه كما تريد):
            </p>
            <div className="flex flex-wrap gap-2">
              {ROLE_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  title={preset.description}
                  onClick={() => applyPresetToInvite(preset.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    newInvite.role === preset.key
                      ? 'bg-[#ff4500] text-white border-[#ff4500]'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">اسم الرتبة</label>
              <input
                type="text"
                value={newInvite.role}
                onChange={(e) => setNewInvite({ ...newInvite, role: e.target.value })}
                placeholder="مثال: cert_volunteer_only"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">عدد الاستخدامات</label>
              <input
                type="number"
                min={1}
                max={100}
                value={newInvite.maxUses}
                onChange={(e) => setNewInvite({ ...newInvite, maxUses: Number(e.target.value || 1) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الصلاحية (أيام)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={newInvite.expiresInDays}
                onChange={(e) =>
                  setNewInvite({ ...newInvite, expiresInDays: Number(e.target.value || 7) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ملاحظة</label>
              <input
                type="text"
                value={newInvite.note}
                onChange={(e) => setNewInvite({ ...newInvite, note: e.target.value })}
                placeholder="مثال: يصدر شهادات تطوع فقط"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              تفصيل الصلاحيات لهذه الرتبة (اضغط «تفصيل» على أي قسم لتحديد صلاحياته بدقة):
            </p>
            <GranularPermissionEditor
              value={newInvite.permissions}
              onChange={(next) => setNewInvite((prev) => ({ ...prev, permissions: next }))}
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            توليد رمز الدعوة
          </button>
        </form>
      )}

      {/* Invites List */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3">
        <h3 className="font-bold text-sm">رموز الدعوة والتفعيل ({invites.length})</h3>
        {loading ? (
          <p className="text-xs text-slate-500">جاري التحميل...</p>
        ) : invites.length === 0 ? (
          <p className="text-xs text-slate-500">لا توجد رموز دعوة حالياً.</p>
        ) : (
          <div className="grid gap-2">
            {invites.map((inv) => (
              <div
                key={inv.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="font-bold text-sm text-[#ff4500]" dir="ltr">
                        {inv.code}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(inv.code);
                          onNotify('تم نسخ الرمز 📋', 'success');
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10">
                        {inv.role}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded ${
                          inv.is_active
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-rose-500/10 text-rose-600'
                        }`}
                      >
                        {inv.is_active ? `متبقي: ${inv.uses_left}` : 'معطّل'}
                      </span>
                    </div>
                    {inv.note && <p className="text-xs text-slate-500">{inv.note}</p>}
                  </div>
                  {inv.is_active && canManageInvites && (
                    <button
                      type="button"
                      onClick={() => handleRevokeInvite(inv.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      تعطيل
                    </button>
                  )}
                </div>
                <PermissionSummaryBadges permissions={inv.permissions || []} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Users & Granular Permissions */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#1a3a6e] dark:text-sky-400" />
          <h3 className="font-bold text-sm">الحسابات المسجلة وتخصيص الرتب التفصيلية ({users.length})</h3>
        </div>
        {users.length === 0 ? (
          <p className="text-xs text-slate-500">لا توجد حسابات مسجلة في قاعدة البيانات بعد.</p>
        ) : (
          <div className="grid gap-3">
            {users.map((u) => {
              const isEditingThis = editingUserId === u.id;
              return (
                <div
                  key={u.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
                        <Shield className="w-4 h-4 text-[#ff4500]" />
                        {u.name}
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10">
                          {u.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500" dir="ltr">
                        {u.email}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {canManageUsers && (
                        <>
                          <select
                            aria-label="تطبيق قالب رتبة"
                            value={ROLE_PRESETS.some((p) => p.key === u.role) ? u.role : ''}
                            onChange={(e) => e.target.value && applyPresetToUser(u, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs font-semibold"
                          >
                            <option value="">تطبيق قالب جاهز...</option>
                            {ROLE_PRESETS.map((p) => (
                              <option key={p.key} value={p.key}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => openUserPermissionsEditor(u)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition ${
                              isEditingThis
                                ? 'bg-[#ff4500] text-white'
                                : 'bg-[#1a3a6e] text-white hover:opacity-90'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            {isEditingThis ? 'إغلاق محرر الصلاحيات' : 'تخصيص الصلاحيات التفصيلية'}
                          </button>
                        </>
                      )}
                      {canResetPassword && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetUserId(resetUserId === u.id ? null : u.id);
                            setResetPasswordVal('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-white/10 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          كلمة مرور جديدة
                        </button>
                      )}
                      {canManageUsers && (
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            u.is_active
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-rose-500/10 text-rose-600'
                          }`}
                        >
                          {u.is_active ? 'نشط (اضغط للتعطيل)' : 'موقوف (اضغط للتفعيل)'}
                        </button>
                      )}
                    </div>
                  </div>

                  {resetUserId === u.id && canResetPassword && (
                    <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
                      <input
                        type="password"
                        dir="ltr"
                        placeholder="كلمة المرور الجديدة (8 أحرف على الأقل)"
                        value={resetPasswordVal}
                        onChange={(e) => setResetPasswordVal(e.target.value)}
                        className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleResetPassword(u.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#ff4500] text-white text-xs font-bold"
                      >
                        حفظ كلمة المرور
                      </button>
                    </div>
                  )}

                  {isEditingThis && canManageUsers ? (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
                      <div className="grid sm:grid-cols-2 gap-3 items-end">
                        <div>
                          <label className="block text-xs font-semibold mb-1">اسم الرتبة المخصص</label>
                          <input
                            type="text"
                            value={draftUserRole}
                            onChange={(e) => setDraftUserRole(e.target.value)}
                            placeholder="مثال: scholarships_editor"
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingUserId(null)}
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold"
                          >
                            إلغاء
                          </button>
                          <button
                            type="button"
                            disabled={savingUser}
                            onClick={() => handleSaveUserPermissions(u.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ff4500] text-white text-xs font-bold disabled:opacity-50"
                          >
                            <Save className="w-3.5 h-3.5" />
                            {savingUser ? 'جاري الحفظ...' : 'حفظ الصلاحيات'}
                          </button>
                        </div>
                      </div>

                      <GranularPermissionEditor
                        value={draftUserPerms}
                        onChange={setDraftUserPerms}
                        disabled={savingUser}
                      />
                    </div>
                  ) : (
                    <PermissionSummaryBadges permissions={u.permissions || []} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
