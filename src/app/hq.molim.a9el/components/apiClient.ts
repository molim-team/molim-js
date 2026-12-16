import {
  ALL_SECTIONS,
  CERT_TYPE_PERMISSIONS,
  CUSTOM_CERT_PERMISSION,
  PERMISSION_GROUP_MAP,
  PERMISSION_GROUPS,
  ROLE_PRESETS,
  SECTION_LABELS,
  checkPermission,
  getSectionSelectionState,
  hasAnyPermission,
  hasSectionAccess,
  toggleGranularPermission,
  toggleSectionPermissions,
} from '@/lib/permissions';
import type { RolePreset, SectionKey, SectionPermissionGroup } from '@/lib/permissions';

export {
  ALL_SECTIONS,
  CERT_TYPE_PERMISSIONS,
  CUSTOM_CERT_PERMISSION,
  PERMISSION_GROUP_MAP,
  PERMISSION_GROUPS,
  ROLE_PRESETS,
  SECTION_LABELS,
  checkPermission,
  getSectionSelectionState,
  hasAnyPermission,
  hasSectionAccess,
  toggleGranularPermission,
  toggleSectionPermissions,
};
export type { RolePreset, SectionKey, SectionPermissionGroup };

export interface MasterUser {
  uid: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
}

export async function masterFetch(
  url: string,
  token: string,
  body: Record<string, unknown>
) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-master-token': token,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `خطأ (${res.status})`);
  }
  return data;
}
