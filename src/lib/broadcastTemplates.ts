export type BroadcastTemplateId = 'announcement' | 'urgent' | 'official' | 'training' | 'custom';

export interface BroadcastTemplateInput {
  templateId: BroadcastTemplateId;
  headline: string;
  subtitle?: string;
  sender?: string;
  logoBaseUrl?: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
  customHtml?: string;
}

const SITE_URL = 'https://molim.team';

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatParagraphs(text: string): string {
  const safe = escapeHtml(text).trim();
  if (!safe) return '';
  return safe
    .split(/\n{2,}/)
    .map(
      (para) =>
        `<p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.85;word-break:break-word;">${para.replace(/\n/g, '<br/>')}</p>`
    )
    .join('');
}

export function buildBroadcastEmailHTML(input: BroadcastTemplateInput): string {
  if (input.templateId === 'custom') {
    return input.customHtml?.trim() || '<p dir="rtl">لا يوجد محتوى HTML</p>';
  }

  const headline = escapeHtml(input.headline || 'إعلان من منصة مُلم');
  const bodyHtml = formatParagraphs(input.body || '');
  const ctaText = escapeHtml(input.ctaText || '');
  const ctaUrl = (input.ctaUrl || '').trim();

  const themes: Record<
    Exclude<BroadcastTemplateId, 'custom'>,
    {
      headerBg: string;
      headerFallback: string;
      buttonBg: string;
      accent: string;
      badge: string;
      sub: string;
    }
  > = {
    announcement: {
      headerBg: 'linear-gradient(135deg,#ff4500 0%,#ff7a33 100%)',
      headerFallback: '#ff4500',
      buttonBg: '#ff4500',
      accent: '#ff4500',
      badge: 'نشرة مُلم',
      sub: 'فرصة تعليمية من منصة مُلم',
    },
    urgent: {
      headerBg: 'linear-gradient(135deg,#0f2447 0%,#1a3a6e 52%,#ff4500 100%)',
      headerFallback: '#1a3a6e',
      buttonBg: 'linear-gradient(135deg,#1a3a6e 0%,#ff4500 100%)',
      accent: '#ff4500',
      badge: 'تنبيه منحة وفرصة عاجلة',
      sub: 'فرصة تعليمية تستحق انتباهك الآن',
    },
    official: {
      headerBg: 'linear-gradient(135deg,#0f172a 0%,#1a3a6e 100%)',
      headerFallback: '#1a3a6e',
      buttonBg: '#1a3a6e',
      accent: '#1a3a6e',
      badge: 'تحديث رسمي',
      sub: 'رسالة من فريق مُلم',
    },
    training: {
      headerBg: 'linear-gradient(135deg,#0f2447 0%,#1a3a6e 55%,#0ea5e9 100%)',
      headerFallback: '#1a3a6e',
      buttonBg: 'linear-gradient(135deg,#ff4500 0%,#ff7a33 100%)',
      accent: '#ff4500',
      badge: 'برنامج تدريبي من مُلم',
      sub: 'تطوير المهارات والانطلاق نحو المنح',
    },
  };

  const t = themes[input.templateId] || themes.announcement;
  const headerSub = escapeHtml((input.subtitle || '').trim() || t.sub);
  const senderEmail = escapeHtml((input.sender || 'info@molim.team').trim());
  const logoBase = input.logoBaseUrl !== undefined ? input.logoBaseUrl : SITE_URL;
  const logoUrl = `${logoBase}/images/logo-mark-white.png`;

  const ctaBlock =
    ctaText && ctaUrl
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
           <tr>
             <td align="center">
               <a href="${escapeHtml(ctaUrl)}"
                  style="display:inline-block;background-color:${t.accent};background:${t.buttonBg};color:#ffffff;text-decoration:none;
                         padding:13px 30px;border-radius:10px;font-size:15px;font-weight:700;line-height:1.4;max-width:100%;box-sizing:border-box;">
                 ${ctaText} &larr;
               </a>
             </td>
           </tr>
         </table>`
      : '';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${headline}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Tahoma,Arial,sans-serif;direction:rtl;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#f1f5f9;padding:24px 10px;box-sizing:border-box;">
    <tr>
      <td align="center" style="padding:0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="width:100%;max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.08);table-layout:fixed;">
          <tr>
            <td align="center" style="background-color:${t.headerFallback};background:${t.headerBg};padding:26px 20px;text-align:center;">
              <div style="margin:0 0 14px;">
                <span style="display:inline-block;background-color:rgba(255,255,255,0.18);color:#ffffff;font-size:11px;font-weight:700;padding:5px 14px;border-radius:999px;">
                  ${t.badge}
                </span>
              </div>
              <div style="margin:0 auto 10px;">
                <img src="${logoUrl}" alt="مُلم" width="88" height="59"
                  style="display:block;width:88px;height:59px;max-width:100%;margin:0 auto;border:0;outline:none;text-decoration:none;" />
              </div>
              <p style="margin:8px 0 0;color:#ffffff;font-size:13px;line-height:1.5;opacity:0.95;">${headerSub}</p>
            </td>
          </tr>

          <tr>
            <td style="padding:28px 22px;word-break:break-word;">
              <h2 style="margin:0 0 16px;color:#0f172a;font-size:19px;font-weight:800;line-height:1.55;">
                ${headline}
              </h2>
              ${bodyHtml}
              ${ctaBlock}
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color:#f8fafc;padding:18px 20px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0 0 6px;color:#64748b;font-size:12px;line-height:1.6;">
                تم إرسال هذه الرسالة من <strong style="color:#0f172a;">${senderEmail}</strong> — منصة مُلم
              </p>
              <p style="margin:0;color:#94a3b8;font-size:11px;">
                <a href="${SITE_URL}" style="color:${t.accent};text-decoration:none;font-weight:700;">زيارة منصة مُلم</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
