import path from 'path';
import fs from 'fs';

// ─── تنظيف النص من حروف HTML الخاصة لمنع حقن HTML ───────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function generateArabicCertPDF({ name, cert_type, certificateText, qrCodeBase64, type, certId }) {

  const issueDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const isRecommendation = type === 'recommendation';

  let imgFileName;
  switch (type) {
    case 'participation':
      imgFileName = 'participation-bg.png';
      break;
    case 'experience':
      imgFileName = 'experience-bg.png';
      break;
    case 'volunteer-of-month':
      imgFileName = 'volunteer-of-month-bg.png';
      break;
    case 'recommendation':
      imgFileName = 'recommendation-ar-bg.png';
      break;
    case 'custom':
      imgFileName = 'custom-bg.png';
      break;
    case 'volunteer':
    default:
      imgFileName = 'volunteer-bg.png';
      break;
  }

  const imgPath = path.resolve(process.cwd(), `public/templates/${imgFileName}`);
  const imgBase64 = fs.readFileSync(imgPath).toString('base64');

  const fontRegularPath = path.resolve(process.cwd(), 'public/fonts/Cairo-Regular.ttf');
  const fontBase64 = fs.readFileSync(fontRegularPath).toString('base64');

  let fontBoldBase64 = fontBase64;
  try {
    const fontBoldPath = path.resolve(process.cwd(), 'public/fonts/Cairo-Bold.ttf');
    fontBoldBase64 = fs.readFileSync(fontBoldPath).toString('base64');
  } catch {}

  // أولاً: تنظيف النص الخام لمنع حقن HTML
  const escapedCertText = escapeHtml(certificateText);
  // ثانياً: تطبيق Bold بعد التنظيف — النجمتان (*) لا تتأثران بالتنظيف
  const formattedCertText = escapedCertText.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

  // تنظيف الاسم ونوع الشهادة
  const safeName = escapeHtml(name);
  const safeCertType = escapeHtml(cert_type);
  const safeCertId = certId ? escapeHtml(certId) : '';

  const pageWidth = isRecommendation ? 794 : 1000;
  const pageHeight = isRecommendation ? 1123 : 700;

  const html = isRecommendation
    ? `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <style>
    @font-face {
      font-family: 'Cairo';
      font-weight: 400;
      src: url('data:font/truetype;base64,${fontBase64}') format('truetype');
    }
    @font-face {
      font-family: 'Cairo';
      font-weight: 700;
      src: url('data:font/truetype;base64,${fontBoldBase64}') format('truetype');
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 794px;
      height: 1123px;
      font-family: 'Cairo', sans-serif;
      direction: rtl;
      position: relative;
      overflow: hidden;
      background: #fff;
    }
    .bg {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      object-fit: cover;
      z-index: 0;
    }
    .letter-content {
      position: relative;
      z-index: 1;
      width: 100%;
      padding: 245px 72px 315px 72px;
      color: #1f2937;
    }
    .letter-date {
      font-size: 13px;
      color: #4b5563;
      margin-bottom: 18px;
      text-align: right;
    }
    .letter-salutation {
      font-size: 16px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 14px;
      text-align: right;
    }
    .letter-body {
      font-size: 15px;
      line-height: 1.95;
      text-align: justify;
      white-space: pre-line;
      color: #1f2937;
    }
    .letter-body b {
      font-weight: 700;
      color: #000;
    }
    .qr-verify {
      position: absolute;
      bottom: 108px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .qr-verify img {
      width: 82px;
      height: 82px;
      background: #fff;
      padding: 3px;
      border-radius: 6px;
    }
    .qr-ref {
      font-size: 9.5px;
      color: #4b5563;
      font-weight: 700;
      direction: ltr;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <img class="bg" src="data:image/png;base64,${imgBase64}" />
  <div class="letter-content">
    <div class="letter-date">التاريخ: ${issueDate}</div>
    <div class="letter-salutation">إلى من يهمه الأمر،</div>
    <div class="letter-body">${formattedCertText}</div>
  </div>
  <div class="qr-verify">
    <img src="data:image/png;base64,${qrCodeBase64}" />
    ${safeCertId ? `<span class="qr-ref">${safeCertId}</span>` : ''}
  </div>
</body>
</html>`
    : `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <style>
    @font-face {
      font-family: 'Cairo';
      font-weight: 400;
      src: url('data:font/truetype;base64,${fontBase64}') format('truetype');
    }
    @font-face {
      font-family: 'Cairo';
      font-weight: 700;
      src: url('data:font/truetype;base64,${fontBoldBase64}') format('truetype');
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1000px;
      height: 700px;
      font-family: 'Cairo', sans-serif;
      direction: rtl;
      position: relative;
      overflow: hidden;
    }
    .bg {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      object-fit: cover;
      z-index: 0;
    }
    .content {
      position: relative;
      z-index: 1;
      width: 100%; height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 100px;
      color: #262626;
    }
    .cert-type { font-size: 32px; font-weight: 700; margin-bottom: 40px; }
    .subtitle { font-size: 18px; color: #444; margin-bottom: 12px; }
    .name { font-size: 28px; font-weight: 700; margin-top: -12px; margin-bottom: 42px; min-width: 300px; text-align: center; }
    .body-text { font-size: 17px; line-height: 1.9; text-align: center; max-width: 820px; padding: 0 40px; right: 25px; }
    .body-text b { font-weight: 700; color: #000; }
    .signature-area { position: absolute; bottom: 117px; right: 145px; text-align: right; font-size: 13px; color: #333; line-height: 1.4; }
    .sig-title { font-size: 11px; color: #666; }
    .sig-name { font-size: 15px; color: #111; font-weight: 700; margin-top: 3px; }
    .qr-code { position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .qr-code img { width: 100px; height: 100px; }
    .cert-id { font-size: 11px; color: #1f2937; font-weight: 700; direction: ltr; white-space: nowrap; letter-spacing: 0.4px; }
    .cert-date { font-size: 10.5px; color: #555; font-weight: 700; white-space: nowrap; }
  </style>
</head>
<body>
  <img class="bg" src="data:image/png;base64,${imgBase64}" />
  <div class="content">
    <div class="cert-type">${safeCertType}</div>
    <div class="subtitle">تقدم هذه الشهادة إلى عضو فريق مُلم</div>
    <div class="name">${safeName}</div>
    <div class="body-text">${formattedCertText}</div>
  </div>
  <div class="signature-area">
    <div class="sig-title">مدير فريق ملم</div>
    <div class="sig-name">أصيل الصلوي</div>
  </div>
  <div class="qr-code">
    <img src="data:image/png;base64,${qrCodeBase64}" />
    ${safeCertId ? `<span class="cert-id">${safeCertId}</span>` : ''}
    <span class="cert-date">تاريخ الإصدار: ${issueDate}</span>
  </div>
</body>
</html>`;

  let browser;

  try {
    if (process.env.NODE_ENV === 'production') {
      const chromium = (await import('@sparticuz/chromium-min')).default;
      const puppeteer = (await import('puppeteer-core')).default;
      const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
      const packUrl = `https://github.com/Sparticuz/chromium/releases/download/v149.0.0/chromium-v149.0.0-pack.${arch}.tar`;
      browser = await puppeteer.launch({
        args: chromium.args,
        defaultViewport: { width: pageWidth, height: pageHeight },
        executablePath: await chromium.executablePath(packUrl),
        headless: 'shell',
      });
    } else {
      const puppeteer = (await import('puppeteer')).default;
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox'],
        defaultViewport: { width: pageWidth, height: pageHeight },
      });
    }

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });

    const pdfBuffer = await page.pdf({
      width: `${pageWidth}px`,
      height: `${pageHeight}px`,
      printBackground: true,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}