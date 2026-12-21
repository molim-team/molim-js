import { Resend } from 'resend';
// @ts-ignore — nodemailer has no @types/nodemailer installed in devDependencies
import nodemailer from 'nodemailer';
import { LOGO_WHITE_BASE64 } from './logoAsset';

export interface EmailPayload {
  from: string;
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
}

export interface SendResult {
  ok: boolean;
  provider: 'resend' | 'nodemailer';
  error?: string;
}

export interface BatchResult {
  sent: number;
  failed: number;
  provider: 'resend' | 'nodemailer' | 'mixed';
  lastError?: string;
}

const GMAIL_USER = process.env.EMAIL_USER || 'molim.team@gmail.com';
const LOGO_URL_RE = /https?:\/\/(?:www\.)?molim\.team\/images\/logo-mark-white\.png/gi;
const LOGO_CID = 'molim-logo@molim.team';
const LOGO_BUFFER = Buffer.from(LOGO_WHITE_BASE64, 'base64');

function extractDisplayNameAndEmail(fromHeader: string): { name: string; email: string } {
  const match = fromHeader.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, '').trim(),
      email: match[2].trim(),
    };
  }
  return { name: 'فريق مُلِم', email: fromHeader.trim() };
}

function createSmtpTransporter(pooled = false) {
  const pass = process.env.EMAIL_PASSWORD;
  if (!pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    pool: pooled,
    maxConnections: pooled ? 3 : 1,
    auth: {
      user: GMAIL_USER,
      pass,
    },
  });
}

async function sendViaSmtp(
  payload: EmailPayload,
  transporter = createSmtpTransporter(false)
): Promise<SendResult> {
  if (!transporter) {
    return {
      ok: false,
      provider: 'nodemailer',
      error: 'مفتاح EMAIL_PASSWORD غير مضبوط على السيرفر للبديل الاحتياطي',
    };
  }

  const { name, email: originalFromEmail } = extractDisplayNameAndEmail(payload.from);
  const smtpFrom = name ? `"${name.replace(/"/g, '\\"')}" <${GMAIL_USER}>` : GMAIL_USER;
  const replyTo = payload.replyTo || originalFromEmail;

  try {
    const nextHtml = payload.html.replace(LOGO_URL_RE, `cid:${LOGO_CID}`);
    const attachments: Array<{
      filename: string;
      content: Buffer;
      cid: string;
      contentType: string;
      contentDisposition: 'inline';
    }> = [];

    if (nextHtml !== payload.html) {
      attachments.push({
        filename: 'logo-mark-white.png',
        content: LOGO_BUFFER,
        cid: LOGO_CID,
        contentType: 'image/png',
        contentDisposition: 'inline',
      });
    }
    const html = nextHtml;

    await transporter.sendMail({
      from: smtpFrom,
      to: Array.isArray(payload.to) ? payload.to.join(', ') : payload.to,
      replyTo,
      subject: payload.subject,
      html,
      ...(attachments.length > 0 ? { attachments } : {}),
    });
    return { ok: true, provider: 'nodemailer' };
  } catch (err) {
    return {
      ok: false,
      provider: 'nodemailer',
      error: (err as Error)?.message || 'فشل الإرسال عبر Gmail SMTP',
    };
  }
}

export function hasAnyEmailProvider(): boolean {
  return Boolean(process.env.RESEND_API_KEY || process.env.EMAIL_PASSWORD);
}

/**
 * Tries Resend first; if Resend is unconfigured or fails (e.g. daily quota exceeded),
 * automatically falls back to Gmail SMTP via Nodemailer.
 */
export async function sendEmailWithFallback(payload: EmailPayload): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  let resendError: string | undefined;

  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send({
        from: payload.from,
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
      });

      if (!error) {
        return { ok: true, provider: 'resend' };
      }
      resendError = error.message || 'Resend error';
      console.warn('[mailer] Resend failed, falling back to Nodemailer:', resendError);
    } catch (err) {
      resendError = (err as Error)?.message || 'Resend exception';
      console.warn('[mailer] Resend threw, falling back to Nodemailer:', resendError);
    }
  }

  const smtpResult = await sendViaSmtp(payload);
  if (smtpResult.ok) {
    return smtpResult;
  }

  return {
    ok: false,
    provider: 'nodemailer',
    error: resendError ? `${resendError} | SMTP: ${smtpResult.error}` : smtpResult.error,
  };
}

/**
 * Sends a batch of emails via Resend (chunks of 100), falling back to a pooled
 * Nodemailer SMTP transporter for any chunk where Resend fails or is unavailable.
 */
export async function sendBatchEmailsWithFallback(messages: EmailPayload[]): Promise<BatchResult> {
  if (messages.length === 0) {
    return { sent: 0, failed: 0, provider: 'resend' };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const resend = apiKey ? new Resend(apiKey) : null;
  let smtpTransporter: ReturnType<typeof createSmtpTransporter> = null;

  let sent = 0;
  let failed = 0;
  let usedResend = false;
  let usedSmtp = false;
  let lastError: string | undefined;

  try {
    for (let i = 0; i < messages.length; i += 100) {
      const chunk = messages.slice(i, i + 100);
      let chunkSentViaResend = false;

      if (resend) {
        try {
          const { error } = await resend.batch.send(
            chunk.map((m) => ({
              from: m.from,
              to: m.to,
              replyTo: m.replyTo,
              subject: m.subject,
              html: m.html,
            }))
          );
          if (!error) {
            sent += chunk.length;
            usedResend = true;
            chunkSentViaResend = true;
          } else {
            lastError = error.message;
            console.warn('[mailer] Resend batch failed, falling back to Nodemailer:', error.message);
          }
        } catch (err) {
          lastError = (err as Error)?.message;
          console.warn('[mailer] Resend batch threw, falling back to Nodemailer:', lastError);
        }
      }

      if (!chunkSentViaResend) {
        if (!smtpTransporter) {
          smtpTransporter = createSmtpTransporter(true);
        }
        usedSmtp = true;

        for (const msg of chunk) {
          const res = await sendViaSmtp(msg, smtpTransporter);
          if (res.ok) {
            sent += 1;
          } else {
            failed += 1;
            lastError = res.error;
          }
        }
      }
    }
  } finally {
    if (smtpTransporter && typeof smtpTransporter.close === 'function') {
      smtpTransporter.close();
    }
  }

  const provider =
    usedResend && usedSmtp ? 'mixed' : usedSmtp ? 'nodemailer' : 'resend';

  return { sent, failed, provider, lastError };
}
