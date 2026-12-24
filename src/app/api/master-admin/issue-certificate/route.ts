import { NextRequest, NextResponse } from 'next/server';
import { resolveLiveMasterSession, hasPermission, hasSectionAccess } from '@/lib/masterAuth';
import { getCertTypePermission } from '@/lib/permissions';
import { CERT_TYPES, checkHoursEligibility } from '@/data/certificateTemplates';
import { issueCertificateCore } from '@/lib/issueCertificate';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await resolveLiveMasterSession(req);
  if (!session || !hasSectionAccess(session, 'certificates')) {
    return NextResponse.json({ error: 'غير مصرح بإصدار الشهادات' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const requiredPerm = getCertTypePermission(
    String(body.cert_type || ''),
    typeof body.certTypeKey === 'string' ? body.certTypeKey : undefined
  );
  if (!hasPermission(session, requiredPerm)) {
    return NextResponse.json(
      { error: 'ليس لديك صلاحية لإصدار هذا النوع من الشهادات' },
      { status: 403 }
    );
  }

  // Server-side hours eligibility re-check (Section 3 of certificate plan)
  if (body.hours !== undefined && body.hours !== null && body.hours !== '') {
    const matchedType = CERT_TYPES.find(
      (t) => t.id === body.certTypeKey || t.labelAr === String(body.cert_type || '').trim()
    );
    if (matchedType && matchedType.minHours > 0) {
      const check = checkHoursEligibility(matchedType.id, String(body.hours));
      if (!check.eligible) {
        return NextResponse.json(
          { error: check.reason || 'المتطوع غير مستوفٍ لشرط الساعات المطلوب.' },
          { status: 400 }
        );
      }
    }
  }

  try {
    const { status, payload } = await issueCertificateCore(body);
    return NextResponse.json(payload, { status });
  } catch (error) {
    console.error('[master-admin/issue-certificate] Error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الشهادة وإرسالها.' },
      { status: 500 }
    );
  }
}
