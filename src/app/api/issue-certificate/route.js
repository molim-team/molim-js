import { NextResponse } from 'next/server';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import QRCode from 'qrcode';
import nodemailer from 'nodemailer';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { generateArabicCertPDF } from '@/lib/generateCertPDF';
import fontkit from '@pdf-lib/fontkit';
import { getSupabase } from '@/lib/supabase';
export const maxDuration = 60;
export const dynamic = "force-dynamic"

/*
 * Supabase يُنشأ عند الطلب فقط (lazy) حتى لا يفشل `next build`
 * عندما تكون متغيرات البيئة غير مضبوطة على جهاز البناء.
 */
const supabase = {
  from: (...args) => getSupabase().from(...args),
};

const ADMIN_TOKEN = process.env.CERT_ADMIN_TOKEN;

// ─── تنظيف عنوان الإيميل من حقن الرؤوس ─────────────────────────────────────
function sanitizeEmailSubject(str) {
  if (!str) return '';
  return str.replace(/[\r\n]+/g, ' ').trim();
}

// ─── استنتاج مفتاح النوع من نص الشهادة (عربي أو إنجليزي) ────────────────────
function resolveCertType(cert_type, certTypeKey) {
  if (certTypeKey === 'custom') return 'custom';
  if (
    certTypeKey === 'recommendation-scholarship' ||
    certTypeKey === 'recommendation-job' ||
    certTypeKey === 'recommendation'
  ) {
    return 'recommendation';
  }
  if (certTypeKey === 'manager-of-month' || certTypeKey === 'volunteer-of-month') return 'volunteer-of-month';
  const val = (cert_type || '').toLowerCase();
  if (val.includes('توصية') || val.includes('recommendation')) return 'recommendation';
  if (val.includes('مشاركة') || val.includes('participation')) return 'participation';
  if (val.includes('خبرة')   || val.includes('experience'))    return 'experience';
  if (val.includes('متطوع الشهر') || val.includes('volunteer of the month')) return 'volunteer-of-month';
  if (val.includes('إداري الشهر') || val.includes('اداري الشهر') || val.includes('manager of the month') || val.includes('administrator of the month')) return 'volunteer-of-month';
  return 'volunteer'; // تطوع أو أي قيمة أخرى
}

// ─── توليد رقم شهادة آمن تشفيرياً ──────────────────────────────────────────
function generateSecureCertId() {
  return `MOLIM-2026-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

// ─── توليد رقم شهادة فريد مع التحقق من عدم التكرار في Supabase ──────────────
async function generateUniqueCertId(maxRetries = 5) {
  for (let i = 0; i < maxRetries; i++) {
    const id = generateSecureCertId();
    const { data } = await supabase
      .from('certificates')
      .select('id')
      .eq('id', id)
      .single();
    if (!data) return id;
  }
  throw new Error('فشل توليد رقم شهادة فريد بعد عدة محاولات.');
}

// ─── اختيار مسار التمبلت بناءً على نوع الشهادة فقط ───────────────────────────
function getTemplatePath(type) {
  switch (type) {
    case 'participation':
      return path.resolve(process.cwd(), 'public/templates/participation-bg.png');
    case 'experience':
      return path.resolve(process.cwd(), 'public/templates/experience-bg.png');
    case 'volunteer-of-month':
      return path.resolve(process.cwd(), 'public/templates/volunteer-of-month-bg.png');
    case 'recommendation':
      return path.resolve(process.cwd(), 'public/templates/recommendation-en-bg.png');
    case 'custom':
      return path.resolve(process.cwd(), 'public/templates/custom-bg.png');
    case 'volunteer':
    default:
      return path.resolve(process.cwd(), 'public/templates/volunteer-bg.png');
  }
}

// ─── مساعد: تقسيم النص إلى segments مع دعم Bold بالنجمتين ─────────────────────
function parseSegments(rawText) {
  const segments = [];
  const parts = rawText.trim().split(/\*\*(.+?)\*\*/);
  parts.forEach((part, i) => {
    if (!part) return;
    const isBold = i % 2 === 1;
    const words = part.split(/\s+/).filter(Boolean);
    words.forEach(word => {
      segments.push({ text: word, bold: isBold });
    });
  });
  return segments;
}

// ─── مساعد: تلفيف النص الإنجليزي ─────────────────────────────────────────────
function wrapEnglishText(rawText, font, boldFont, fontSize, maxWidth) {
  const segments = parseSegments(rawText);

  const lines = [];
  let currentLineSegments = [];
  let currentLineWidth = 0;

  for (const seg of segments) {
    const segFont = seg.bold ? boldFont : font;
    const segWidth = segFont.widthOfTextAtSize(seg.text, fontSize);

    const spaceWidth = seg.bold
      ? boldFont.widthOfTextAtSize(' ', fontSize)
      : font.widthOfTextAtSize(' ', fontSize);

    const addedWidth = currentLineSegments.length > 0
      ? spaceWidth + segWidth
      : segWidth;

    if (currentLineSegments.length > 0 && currentLineWidth + addedWidth > maxWidth) {
      lines.push(currentLineSegments);
      currentLineSegments = [seg];
      currentLineWidth = segWidth;
    } else {
      if (currentLineSegments.length > 0) {
        currentLineSegments.push({ text: ' ', bold: seg.bold });
      }
      currentLineSegments.push(seg);
      currentLineWidth += addedWidth;
    }
  }
  if (currentLineSegments.length > 0) lines.push(currentLineSegments);
  return lines;
}

// ─── مساعد: حساب العرض الكلي لسطر 
function calcLineWidth(lineSegs, font, boldFont, fontSize) {
  return lineSegs.reduce((total, seg) => {
    const segFont = seg.bold ? boldFont : font;
    return total + segFont.widthOfTextAtSize(seg.text, fontSize);
  }, 0);
}

// ─── مساعد: رسم نص في المنتصف 
function drawCenteredEn(page, text, font, size, y, color, pageW) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, {
    x: (pageW - w) / 2,
    y,
    size,
    font,
    color,
  });
}

// ─── بناء PDF رسالة التوصية الإنجليزية (A4 عمودي) ─────────────────────────────
async function buildEnglishRecommendationPDF(pdfDoc, qrCodeBuffer, data) {
  const { certificateTextEn, certId } = data;

  const PAGE_WIDTH = 595;
  const PAGE_HEIGHT = 842;
  const TEXT_COLOR = rgb(0.12, 0.14, 0.18);
  const MUTED_COLOR = rgb(0.35, 0.38, 0.43);

  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const imagePath = getTemplatePath('recommendation');
  const imageBytes = fs.readFileSync(imagePath);

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const embeddedImage = await pdfDoc.embedPng(imageBytes);
  page.drawImage(embeddedImage, { x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT });

  // QR code centered & lower above navy footer bar
  const embeddedQr = await pdfDoc.embedPng(qrCodeBuffer);
  const qrSize = 62;
  page.drawImage(embeddedQr, {
    x: (PAGE_WIDTH - qrSize) / 2,
    y: 88,
    width: qrSize,
    height: qrSize,
  });

  if (certId) {
    const idSize = 8;
    const idWidth = boldFont.widthOfTextAtSize(certId, idSize);
    page.drawText(certId, {
      x: (PAGE_WIDTH - idWidth) / 2,
      y: 76,
      size: idSize,
      font: boldFont,
      color: MUTED_COLOR,
    });
  }

  const MARGIN_X = 54;
  const MAX_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
  const MIN_Y = 235; // Stay cleanly above signature & stamp area

  const dateObj = new Date();
  const formattedDate = `Date: ${dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })}`;

  // Date line (lowered cleanly below logo & title)
  page.drawText(formattedDate, {
    x: MARGIN_X,
    y: 652,
    size: 10.5,
    font: regularFont,
    color: MUTED_COLOR,
  });

  // Salutation
  page.drawText('To Whom It May Concern,', {
    x: MARGIN_X,
    y: 624,
    size: 12,
    font: boldFont,
    color: rgb(0.08, 0.1, 0.14),
  });

  // Body paragraphs with **bold** and line-break support
  const BODY_FONT_SIZE = 10.8;
  const LINE_HEIGHT = 17.5;
  const PARAGRAPH_GAP = 10;

  const sanitizeWinAnsi = (str) =>
    String(str || '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2026/g, '...')
      .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');

  const paragraphs = sanitizeWinAnsi(certificateTextEn)
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let currentY = 598;

  for (const para of paragraphs) {
    const lines = wrapEnglishText(para, regularFont, boldFont, BODY_FONT_SIZE, MAX_WIDTH);
    for (const lineSegs of lines) {
      if (currentY < MIN_Y) break;
      let currentX = MARGIN_X;
      for (const seg of lineSegs) {
        const segFont = seg.bold ? boldFont : regularFont;
        const segW = segFont.widthOfTextAtSize(seg.text, BODY_FONT_SIZE);
        page.drawText(seg.text, {
          x: currentX,
          y: currentY,
          size: BODY_FONT_SIZE,
          font: segFont,
          color: TEXT_COLOR,
        });
        currentX += segW;
      }
      currentY -= LINE_HEIGHT;
    }
    currentY -= PARAGRAPH_GAP;
    if (currentY < MIN_Y) break;
  }
}

// ─── بناء PDF الإنجليزي 
async function buildEnglishPDF(pdfDoc, customFont, qrCodeBuffer, data, type) {
  const { nameEn, cert_typeEn, certificateTextEn, certId } = data;

  const PAGE_WIDTH = 1000;
  const PAGE_HEIGHT = 700;
  const TEXT_COLOR = rgb(0.15, 0.15, 0.15);

  // embed الخط العريض
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // اختيار التمبلت بناءً على النوع (نفس منطق العربي)
  const imagePath = getTemplatePath(type);
  const imageBytes = fs.readFileSync(imagePath);

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const embeddedImage = await pdfDoc.embedPng(imageBytes);
  page.drawImage(embeddedImage, { x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT });

  const embeddedQr = await pdfDoc.embedPng(qrCodeBuffer);
  page.drawImage(embeddedQr, { x: 452, y: 56, width: 96, height: 96 });

  // رقم الشهادة الرسمي تحت الباركود
  if (certId) {
    const idSize = 10;
    const idWidth = boldFont.widthOfTextAtSize(certId, idSize);
    page.drawText(certId, {
      x: 500 - (idWidth / 2),
      y: 41,
      size: idSize,
      font: boldFont,
      color: rgb(0.12, 0.14, 0.18),
    });
  }

  // إضافة تاريخ الإصدار تحت رقم الشهادة
  const dateObj = new Date();
  const formattedDate = `Date of Issue: ${dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
  })}`;
  
  const dateTextSize = 9.5;
  const dateTextWidth = customFont.widthOfTextAtSize(formattedDate, dateTextSize);

  page.drawText(formattedDate, {
      x: 500 - (dateTextWidth / 2),
      y: 26,
      size: dateTextSize,
      font: customFont,
      color: TEXT_COLOR,
  });
 
  // عنوان الشهادة
  drawCenteredEn(page, cert_typeEn, customFont, 32, 530, TEXT_COLOR, PAGE_WIDTH);

  // الجملة الثابتة
  drawCenteredEn(
    page,
    'This certificate is presented to a member of the MOLIM Team',
    customFont, 16, 463, TEXT_COLOR, PAGE_WIDTH
  );

  // الاسم
  drawCenteredEn(page, nameEn, customFont, 27, 418, TEXT_COLOR, PAGE_WIDTH);

  // ── نص الشهادة مع دعم Bold بالنجمتين ──
  const BODY_FONT_SIZE = 17;
  const LINE_HEIGHT = 30;
  const MAX_WIDTH = 800;
  const BODY_Y = 320;

  const lines = wrapEnglishText(
    certificateTextEn,
    customFont,
    boldFont,
    BODY_FONT_SIZE,
    MAX_WIDTH
  );

  lines.forEach((lineSegs, lineIndex) => {
    const y = BODY_Y - lineIndex * LINE_HEIGHT;

    const totalWidth = calcLineWidth(lineSegs, customFont, boldFont, BODY_FONT_SIZE);
    let currentX = ((PAGE_WIDTH - totalWidth) / 2) + 25;

    lineSegs.forEach(seg => {
      const segFont = seg.bold ? boldFont : customFont;
      const segW = segFont.widthOfTextAtSize(seg.text, BODY_FONT_SIZE);
      page.drawText(seg.text, {
        x: currentX,
        y,
        size: BODY_FONT_SIZE,
        font: segFont,
        color: TEXT_COLOR,
      });
      currentX += segW;
    });
  });

  // اسم المدير 
    page.drawText('Head of Molim Team', {
        x: 730,
        y: 145,
        size: 11,
        font: customFont,
        color: rgb(0.4, 0.4, 0.4), 
    });

    page.drawText('ASEEL AL-SELWI', {
        x: 730,
        y: 123,
        size: 14,
        font: boldFont, 
        color: rgb(0.1, 0.1, 0.1),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// CORS 
// ─────────────────────────────────────────────────────────────────────────────
export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': 'https://molim.team',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// API Route Handler
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(request) {
  try {
    // ── التنظيف الاحتمالي لجدول تقييد الطلبات (5% من الطلبات) ──
    if (Math.random() < 0.05) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      supabase.from('rate_limits').delete().lt('created_at', oneHourAgo).then(); // غير مقيد بالـ await لعدم التأخير
    }

    // ── تقييد الطلبات (Rate Limiting) ──
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    
    // إدراج المحاولة الحالية
    await supabase.from('rate_limits').insert([{ ip }]);
    
    // حساب المحاولات خلال آخر 10 دقائق
    const { count, error: rlError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('ip', ip)
      .gte('created_at', tenMinutesAgo);
      
    if (!rlError && count > 5) {
      return NextResponse.json(
        { error: 'تم تجاوز الحد المسموح. يرجى المحاولة بعد 10 دقائق.' },
        { status: 429, headers: { 'Access-Control-Allow-Origin': 'https://molim.team' } }
      );
    }

    // ── التحقق من التوكن (آمن زمنياً) ──
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '').trim() || '';
    
    if (!ADMIN_TOKEN) {
      return NextResponse.json({ error: 'السيرفر غير مهيأ.' }, {
        status: 500,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }
    
    let isAuthorized = false;
    if (token.length === ADMIN_TOKEN.length) {
      isAuthorized = crypto.timingSafeEqual(
        Buffer.from(token),
        Buffer.from(ADMIN_TOKEN)
      );
    }
    
    if (!isAuthorized) {
      return NextResponse.json(
        { error: 'غير مصرح. التوكن غير صحيح.' },
        { status: 401, headers: { 'Access-Control-Allow-Origin': 'https://molim.team' } }
      );
    }

    const body = await request.json();

    const {
      name, email, cert_type, certificateText,
      nameEn, cert_typeEn, certificateTextEn, certTypeKey,
    } = body;

    // يُستنتج تلقائياً من نص الشهادة — لا حاجة لإرساله من الفورم
    const type = resolveCertType(cert_type, certTypeKey);

    if (!name || !email || !cert_type || !certificateText) {
      return NextResponse.json({ error: 'جميع الحقول مطلوبة.' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    // ── تحقق من حدود الطول ──
    const isRecommendation = type === 'recommendation';
    const maxBodyLength = isRecommendation ? 3000 : 1000;
    if (
      (name && name.length > 100) ||
      (nameEn && nameEn.length > 100) ||
      (cert_type && cert_type.length > 100) ||
      (cert_typeEn && cert_typeEn.length > 100) ||
      (certificateText && certificateText.length > maxBodyLength) ||
      (certificateTextEn && certificateTextEn.length > maxBodyLength)
    ) {
      return NextResponse.json({ error: 'أحد الحقول تجاوز الحد الأقصى المسموح للطول.' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    // ── توليد رقم شهادة آمن وفريد ──
    let certId;
    try {
      certId = await generateUniqueCertId();
    } catch (e) {
      return NextResponse.json(
        { error: 'فشل توليد رقم شهادة فريد. حاول مرة أخرى.' },
        { status: 500, headers: { 'Access-Control-Allow-Origin': 'https://molim.team' } }
      );
    }
    const verifyUrl = `https://molim.team/verify/${certId}`;

    const qrCodeBuffer = await QRCode.toBuffer(verifyUrl, { width: 120, margin: 1 });
    const qrCodeBase64 = qrCodeBuffer.toString('base64');

    // ── بناء PDF العربي (Puppeteer) ──
    const pdfBytes = await generateArabicCertPDF({
      name,
      cert_type,
      certificateText,
      qrCodeBase64,
      type,
      certId,
    });

    // ── بناء PDF الإنجليزي (pdf-lib) ──
    const pdfDocEn = await PDFDocument.create();
    const qrBufferEn = await QRCode.toBuffer(verifyUrl, { width: 120, margin: 1 });

    if (isRecommendation) {
      await buildEnglishRecommendationPDF(pdfDocEn, qrBufferEn, {
        certificateTextEn,
        certId,
      });
    } else {
      pdfDocEn.registerFontkit(fontkit);
      const fontPath = path.resolve(process.cwd(), 'public/fonts/Cairo-Regular.ttf');
      const fontBytesEn = fs.readFileSync(fontPath);
      const customFontEn = await pdfDocEn.embedFont(fontBytesEn);

      await buildEnglishPDF(
        pdfDocEn,
        customFontEn,
        qrBufferEn,
        { nameEn, cert_typeEn, certificateTextEn, certId },
        type,
      );
    }

    const pdfBytesEn = await pdfDocEn.save();

   // —— حفظ في قاعدة البيانات (Supabase) ——
        const { error: supabaseError } = await supabase
            .from('certificates')
            .insert([
                { 
                    id: certId,
                    name: name, 
                    email: email,
                    cert_type: cert_type, 
                    certificate_text: certificateText,
                    issue_date: new Date().toISOString()
                }
            ]);

        if (supabaseError) {
            console.error('حدث خطأ أثناء الحفظ في Supabase:', supabaseError);
            return NextResponse.json({ error: 'فشل حفظ الشهادة في قاعدة البيانات السحابية' }, {
              status: 500,
              headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
            });
        }

    // ── إرسال الإيميل ──
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: 'molim.team@gmail.com',
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: '"فريق مُلم التطوعي" <molim.team@gmail.com>',
      to: email,
      subject: isRecommendation
        ? `${sanitizeEmailSubject(cert_type)} معتمد - ${sanitizeEmailSubject(name)}`
        : `${sanitizeEmailSubject(cert_type)} معتمدة - ${sanitizeEmailSubject(name)}`,
      text: isRecommendation
        ? `مرحباً ${name}،\n\nيسعدنا تقديم خطاب التوصية الرسمي المعتمد من فريق مُلِم باللغتين العربية والإنجليزية.\n\nرابط التحقق الرسمي:\n${verifyUrl}`
        : `مرحباً ${name}،\n\nيسعدنا تقديم شهادتك التطوعية من فريق مُلِم.\n\nرابط التحقق:\n${verifyUrl}`,
      attachments: [
        {
          filename: isRecommendation ? `Recommendation-AR-${name}.pdf` : `Certificate-AR-${name}.pdf`,
          content: Buffer.from(pdfBytes),
        },
        {
          filename: isRecommendation ? `Recommendation-EN-${nameEn}.pdf` : `Certificate-EN-${nameEn}.pdf`,
          content: Buffer.from(pdfBytesEn),
        },
      ],
    });

    return NextResponse.json({ success: true, certId, message: 'تم إصدار الشهادة وإرسالها بنجاح!' }, {
      headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
    });

  } catch (error) {
    console.error('[issue-certificate] Error:', error);
    return NextResponse.json({ error: 'حدث خطأ أثناء معالجة الشهادة.' }, {
      status: 500,
      headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
    });
  }
}