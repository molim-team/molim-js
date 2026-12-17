import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { resolveLiveMasterSession, hasAnyPermission } from '@/lib/masterAuth';
import {
  ExtraSection,
  ParsedScholarship,
  parseScholarshipText,
  resolveCountryFromText,
} from '@/lib/parser';

export const dynamic = 'force-dynamic';
export const maxDuration = 45;

const GROQ_TEXT_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];
const NVIDIA_TEXT_MODEL = 'qwen/qwen4-35b-a3b';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

interface AIExtractedPayload {
  name?: unknown;
  name_en?: unknown;
  country?: unknown;
  country_iso?: unknown;
  degree?: unknown;
  language?: unknown;
  open?: unknown;
  open_date?: unknown;
  deadline?: unknown;
  description?: unknown;
  benefits?: unknown;
  requirements?: unknown;
  majors?: unknown;
  requiredFiles?: unknown;
  optionalFiles?: unknown;
  link?: unknown;
  groupLink?: unknown;
  discussionLink?: unknown;
  notes?: unknown;
  extraSections?: unknown;
  aiChangeNotes?: unknown;
}

const SYSTEM_PROMPT = `You are a precision data-extraction engine for "مُلم (Molim)" scholarship platform.
Your job is to parse raw scholarship announcement text (Arabic, English, or mixed) into a clean, structured JSON object.

Return ONLY a valid JSON object matching this exact schema (no markdown, no explanation outside JSON):
{
  "name": "string (Arabic title of the scholarship, or empty string if unknown)",
  "name_en": "string (English title of the scholarship, or empty string if unknown)",
  "country": "string (Country name in Arabic, e.g. 'تركيا', 'السعودية', 'ألمانيا', or '' if unknown)",
  "country_iso": "string (2-letter lowercase ISO-3166-1 alpha-2 code like 'tr', 'sa', 'de', 'gb', 'us', 'hu', or '' if international/multiple/unknown)",
  "degree": "string (Comma-separated Arabic degrees, e.g. 'بكالوريوس، ماجستير، دكتوراه', or '')",
  "language": "string (Arabic study language description, e.g. 'الإنجليزية، التركية', or '')",
  "open": true | false | null,
  "open_date": "string (YYYY-MM-DD if exact date is mentioned, or short Arabic phrase like 'مفتوحة طوال العام' / 'يُعلن لاحقاً', or '')",
  "deadline": "string (YYYY-MM-DD if exact date is mentioned, or short Arabic phrase like 'مفتوحة طوال العام' / 'يُعلن لاحقاً', or '')",
  "description": "string (Concise, clear Arabic summary/overview of the scholarship, or '')",
  "benefits": ["string (Each benefit as a clean Arabic bullet without leading bullet symbols)"],
  "requirements": ["string (Each eligibility requirement as a clean Arabic bullet)"],
  "majors": ["string (Each major/field of study as a clean Arabic bullet)"],
  "requiredFiles": ["string (Each mandatory document as a clean Arabic bullet)"],
  "optionalFiles": ["string (Each optional document as a clean Arabic bullet)"],
  "link": "string (Official application URL starting with https:// or http://, or '')",
  "groupLink": "string (Telegram channel URL if mentioned, or '')",
  "discussionLink": "string (Telegram discussion group URL if mentioned, or '')",
  "notes": "string (Important notes or extra alerts in Arabic, or '')",
  "extraSections": [
    {
      "title": "string",
      "type": "list" | "text",
      "items": ["string"],
      "content": "string"
    }
  ],
  "aiChangeNotes": ["string (Only when existingScholarship is provided: 1 to 5 short Arabic sentences summarizing the exact differences found in the new text)"]
}

Strict extraction rules:
1. Output clean, professional Arabic for all text fields (translate English/foreign source texts into natural Arabic, while keeping "name_en" in English and keeping all URLs exact).
2. NEVER fabricate or guess information that is not supported by the input text. Leave unmentioned fields as "", [], or null.
3. For "open": set true ONLY if the text explicitly states application is currently open, false ONLY if explicitly closed/ended, and null if status is NOT mentioned.
4. For "open_date" and "deadline": convert Arabic or English dates (e.g. "15 May 2026" or "15 مايو 2026") to "YYYY-MM-DD". Keep descriptive dates like "مفتوحة طوال العام" or "يُعلن لاحقاً" in Arabic.
5. Strip decorative emojis and bullet characters (-, *, •, ✦, 📌, etc.) from list items and titles.
6. If existingScholarship is provided (Edit Mode): extract ONLY the information present in the NEW rawText (do NOT copy untouched fields from existingScholarship unless they also appear in rawText), and populate "aiChangeNotes" with concise Arabic bullets describing what changed compared to existingScholarship (e.g., "تغيير آخر موعد للتقديم من 2026-03-01 إلى 2026-04-15").`;

function stripJsonFences(raw: string): string {
  let text = raw.trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    text = fenceMatch[1].trim();
  }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }
  return text;
}

function sanitizeString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function sanitizeUrl(val: unknown): string {
  const s = sanitizeString(val);
  if (!s) return '';
  return /^https?:\/\/\S+/i.test(s) ? s : '';
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.replace(/^[\s•\-\*✦◈]+/, '').trim() : ''))
    .filter(Boolean);
}

function sanitizeExtraSections(val: unknown): ExtraSection[] {
  if (!Array.isArray(val)) return [];
  const out: ExtraSection[] = [];
  for (const raw of val) {
    if (!raw || typeof raw !== 'object') continue;
    const obj = raw as Record<string, unknown>;
    const title = sanitizeString(obj.title);
    if (!title) continue;
    const items = sanitizeStringArray(obj.items);
    const content = sanitizeString(obj.content);
    if (obj.type === 'list' && items.length > 0) {
      out.push({ title, type: 'list', items });
    } else if (content) {
      out.push({ title, type: 'text', content });
    } else if (items.length > 0) {
      out.push({ title, type: 'list', items });
    }
  }
  return out;
}

function slugifyEn(enTitle: string, fallbackId: string): string {
  if (enTitle.trim()) {
    const slug = enTitle
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (slug) return slug;
  }
  return fallbackId;
}

async function callOpenAICompatible({
  url,
  apiKey,
  model,
  userPrompt,
  useJsonFormat,
}: {
  url: string;
  apiKey: string;
  model: string;
  userPrompt: string;
  useJsonFormat: boolean;
}): Promise<string> {
  const payload: Record<string, unknown> = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.1,
    max_tokens: 4096,
  };
  if (useJsonFormat) {
    payload.response_format = { type: 'json_object' };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response content');
  return content;
}

async function callGemini({
  apiKey,
  modelName,
  userPrompt,
}: {
  apiKey: string;
  modelName: string;
  userPrompt: string;
}): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
      maxOutputTokens: 4096,
    },
  });

  const result = await model.generateContent(userPrompt);
  const text = result.response.text();
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

function buildUserPrompt(rawText: string, existingScholarship?: Record<string, unknown> | null): string {
  if (existingScholarship && typeof existingScholarship === 'object') {
    const compactExisting = {
      name: existingScholarship.name || existingScholarship.title || '',
      name_en: existingScholarship.name_en || '',
      country: existingScholarship.country || '',
      degree: existingScholarship.degree || '',
      language: existingScholarship.language || '',
      open: existingScholarship.open,
      open_date: existingScholarship.open_date || '',
      deadline: existingScholarship.deadline || '',
      link: existingScholarship.link || '',
      groupLink: existingScholarship.groupLink || '',
      discussionLink: existingScholarship.discussionLink || '',
      description: existingScholarship.description || '',
      benefits: existingScholarship.benefits || [],
      requirements: existingScholarship.requirements || [],
      majors: existingScholarship.majors || [],
      documents: existingScholarship.documents || {},
      notes: existingScholarship.notes || '',
    };

    return `MODE: EDIT_REVIEW
Existing scholarship data (for comparison to produce aiChangeNotes ONLY — do NOT copy fields from here unless they appear in the new text):
${JSON.stringify(compactExisting)}

New scholarship text to parse:
"""
${rawText}
"""`;
  }

  return `MODE: NEW_SCHOLARSHIP
Scholarship text to parse:
"""
${rawText}
"""`;
}

function mergeAiAndLocal(
  ai: AIExtractedPayload,
  local: ParsedScholarship
): { parsed: ParsedScholarship; aiChangeNotes: string[]; warnings: string[] } {
  const warnings: string[] = [];

  const name = sanitizeString(ai.name) || local.name;
  const name_en = sanitizeString(ai.name_en) || local.name_en;
  const id = slugifyEn(name_en, local.id);

  // Country & Flag resolution
  const aiCountryRaw = sanitizeString(ai.country);
  const aiCountryIso = sanitizeString(ai.country_iso);
  let country = '';
  let flag = '';

  if (aiCountryRaw || aiCountryIso) {
    const resolved = resolveCountryFromText(aiCountryRaw, aiCountryIso);
    country = resolved.country;
    flag = resolved.flag;
  }
  if (!country && local.country) {
    country = local.country;
    flag = local.flag;
  } else if (country && !flag && local.flag) {
    flag = local.flag;
  }

  const degree = sanitizeString(ai.degree) || local.degree;
  const language = sanitizeString(ai.language) || local.language;
  const open_date = sanitizeString(ai.open_date) || local.open_date;
  const deadline = sanitizeString(ai.deadline) || local.deadline;
  const description = sanitizeString(ai.description) || local.description;
  const notes = sanitizeString(ai.notes) || local.notes;

  let open = true;
  let openExplicit = false;
  if (typeof ai.open === 'boolean') {
    open = ai.open;
    openExplicit = true;
  } else if (local.openExplicit) {
    open = local.open;
    openExplicit = true;
  }

  const aiBenefits = sanitizeStringArray(ai.benefits);
  const aiRequirements = sanitizeStringArray(ai.requirements);
  const aiMajors = sanitizeStringArray(ai.majors);
  const aiRequiredFiles = sanitizeStringArray(ai.requiredFiles);
  const aiOptionalFiles = sanitizeStringArray(ai.optionalFiles);
  const aiExtraSections = sanitizeExtraSections(ai.extraSections);

  const link = sanitizeUrl(ai.link) || local.link;
  const groupLink = sanitizeUrl(ai.groupLink) || local.groupLink;
  const discussionLink = sanitizeUrl(ai.discussionLink) || local.discussionLink;

  if (!name) {
    warnings.push('تعذّر استخراج اسم المنحة من النص تلقائياً.');
  }
  if (!country) {
    warnings.push('تعذّر استخراج دولة المنحة تلقائياً. يرجى تحديدها من القائمة.');
  }

  const aiChangeNotes = sanitizeStringArray(ai.aiChangeNotes);

  return {
    parsed: {
      name,
      name_en,
      id,
      country,
      flag,
      degree,
      language,
      open,
      openExplicit,
      open_date,
      deadline,
      description,
      benefits: aiBenefits.length > 0 ? aiBenefits : local.benefits,
      requirements: aiRequirements.length > 0 ? aiRequirements : local.requirements,
      majors: aiMajors.length > 0 ? aiMajors : local.majors,
      requiredFiles: aiRequiredFiles.length > 0 ? aiRequiredFiles : local.requiredFiles,
      optionalFiles: aiOptionalFiles.length > 0 ? aiOptionalFiles : local.optionalFiles,
      link,
      groupLink,
      discussionLink,
      notes,
      extraSections: aiExtraSections.length > 0 ? aiExtraSections : local.extraSections,
      warnings,
    },
    aiChangeNotes,
    warnings,
  };
}

export async function POST(req: NextRequest) {
  const session = await resolveLiveMasterSession(req);
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح — يرجى تسجيل الدخول' }, { status: 401 });
  }
  if (!hasAnyPermission(session, ['scholarships.create', 'scholarships.edit'])) {
    return NextResponse.json({ error: 'ليس لديك صلاحية لتحليل أو تعديل المنح' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'بيانات الطلب غير صالحة' }, { status: 400 });
  }

  const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';
  const mode = body.mode === 'local' ? 'local' : 'hybrid';
  const existingScholarship =
    body.existingScholarship && typeof body.existingScholarship === 'object'
      ? (body.existingScholarship as Record<string, unknown>)
      : null;

  if (!rawText) {
    return NextResponse.json({ error: 'يرجى لصق نص المنحة أولاً قبل التحليل' }, { status: 400 });
  }
  if (rawText.length > 35000) {
    return NextResponse.json(
      { error: 'النص أطول من الحد المسموح به (35,000 حرف)' },
      { status: 400 }
    );
  }

  // Always compute the instant local baseline first
  const localParsed = parseScholarshipText(rawText);

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (mode === 'local' || (!GROQ_API_KEY && !NVIDIA_API_KEY && !GEMINI_API_KEY)) {
    return NextResponse.json({
      ok: true,
      engine: 'local',
      parsed: localParsed,
      aiChangeNotes: [],
      warnings: localParsed.warnings,
    });
  }

  const userPrompt = buildUserPrompt(rawText, existingScholarship);
  let aiPayload: AIExtractedPayload | null = null;
  let usedProvider = '';

  const tryParseJson = (raw: string): AIExtractedPayload => {
    const cleaned = stripJsonFences(raw);
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Parsed AI payload is not a JSON object');
    }
    return parsed as AIExtractedPayload;
  };

  // 1. Groq (primary)
  if (GROQ_API_KEY) {
    for (const model of GROQ_TEXT_MODELS) {
      if (aiPayload) break;
      try {
        const raw = await callOpenAICompatible({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          apiKey: GROQ_API_KEY,
          model,
          userPrompt,
          useJsonFormat: true,
        });
        aiPayload = tryParseJson(raw);
        usedProvider = `Groq (${model})`;
      } catch (err) {
        console.error(`parse-scholarship Groq (${model}) failed:`, (err as Error).message);
      }
    }
  }

  // 2. NVIDIA NIM (fallback)
  if (!aiPayload && NVIDIA_API_KEY) {
    try {
      const raw = await callOpenAICompatible({
        url: 'https://integrate.api.nvidia.com/v1/chat/completions',
        apiKey: NVIDIA_API_KEY,
        model: NVIDIA_TEXT_MODEL,
        userPrompt,
        useJsonFormat: false,
      });
      aiPayload = tryParseJson(raw);
      usedProvider = `NVIDIA (${NVIDIA_TEXT_MODEL})`;
    } catch (err) {
      console.error('parse-scholarship NVIDIA failed:', (err as Error).message);
    }
  }

  // 3. Gemini (fallback)
  if (!aiPayload && GEMINI_API_KEY) {
    for (const modelName of GEMINI_MODELS) {
      if (aiPayload) break;
      try {
        const raw = await callGemini({
          apiKey: GEMINI_API_KEY,
          modelName,
          userPrompt,
        });
        aiPayload = tryParseJson(raw);
        usedProvider = `Gemini (${modelName})`;
      } catch (err) {
        console.error(`parse-scholarship Gemini (${modelName}) failed:`, (err as Error).message);
      }
    }
  }

  // Graceful fallback to local parser if all AI providers failed
  if (!aiPayload) {
    return NextResponse.json({
      ok: true,
      engine: 'local-fallback',
      parsed: localParsed,
      aiChangeNotes: [],
      warnings: [
        'تعذّر الاتصال بمحرك الذكاء الاصطناعي حالياً، تم استخدام التحليل الفوري المحلي كبديل.',
        ...localParsed.warnings,
      ],
    });
  }

  const merged = mergeAiAndLocal(aiPayload, localParsed);
  return NextResponse.json({
    ok: true,
    engine: 'hybrid',
    provider: usedProvider,
    parsed: merged.parsed,
    aiChangeNotes: merged.aiChangeNotes,
    warnings: merged.warnings,
  });
}
