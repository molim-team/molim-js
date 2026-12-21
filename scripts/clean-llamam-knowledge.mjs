import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const KNOWLEDGE_PATH = join(process.cwd(), 'src', 'data', 'llamamKnowledge.json');

const REVERSED_BIGRAMS =
  /التركية[ \t]+المنحة|الذاتية[ \t]+السيرة|الدراسية[ \t]+المنح|المطلوبة[ \t]+الوثائق|العربية[ \t]+اللغة|الإنجليزية[ \t]+اللغة|الصحية[ \t]+الرعاية|الطيران[ \t]+تذاكر|الأولية[ \t]+معاييرها|القبول[ \t]+لجان|الشخصية[ \t]+المعلومات|الأكاديمية[ \t]+الخلفية|العالمية[ \t]+الجامعات|التطوعي[ \t]+فريق|الحكومي[ \t]+السكن/;

const NORMAL_BIGRAMS =
  /المنحة[ \t]+التركية|السيرة[ \t]+الذاتية|المنح[ \t]+الدراسية|الوثائق[ \t]+المطلوبة|اللغة[ \t]+العربية|اللغة[ \t]+الإنجليزية|الرعاية[ \t]+الصحية|تذاكر[ \t]+الطيران|لجان[ \t]+القبول|المعلومات[ \t]+الشخصية|الجامعات[ \t]+العالمية|السكن[ \t]+الحكومي/;

const TRAILING_PREPOSITION_RE =
  /[\u0600-\u06FF][ \t]+(?:في|على|إلى|من|عن|أن|أو|لن|قد|التي|الذي|مع|عند|بين|حتى|كما|حيث|إذا|إن)[ \t]*$/;

function fixLigaturesAndWatermarks(line) {
  return line
    .replace(/@molim_team/gi, '')
    .replace(/\u0640+/g, '')
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/[δγ]/g, 'ي')
    .replace(/[σς]\s*([ًٌٍ]?)/g, 'لا$1')
    .replace(/[Ύ˻]/g, 'م')
    .replace(/Ή/g, 'ل')
    .replace(/ͽ/g, 'ك')
    .replace(/ΐ/g, 'ن')
    .replace(/مُلم/g, 'مُلم')
    .replace(/(^|\s)يف(?=\s|$)/g, '$1في')
    .replace(/خالل/g, 'خلال')
    .replace(/إال/g, 'إلا')
    .replace(/مالحظة/g, 'ملاحظة')
    .replace(/اال/g, 'الا')
    .replace(/األ/g, 'الأ')
    .replace(/اإل/g, 'الإ')
    .replace(/األس/g, 'الأس')
    .replace(/الال/g, 'اللا')
    .replace(/ُم\s*ل\s*م/g, 'مُلم')
    .replace(/الأ\s+كاديمية/g, 'الأكاديمية')
    .replace(/([\u0621-\u064A]{2,})[ \t]+([\u064B-\u0652][\u0621-\u064A])(?=[ \t،.]|$)/g, '$1$2')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function hasStrongReversedMarkers(line) {
  return (
    /[\u0600-\u06FF][ \t]+[،.؛:؟!][\u0600-\u06FF]/.test(line) ||
    /[\u0600-\u06FF][ \t]*[○●•][ \t]*$/.test(line) ||
    /(?:^|[ \t\.،])[ًٌٍ][\u0600-\u06FF]/.test(line) ||
    REVERSED_BIGRAMS.test(line) ||
    /[\u0600-\u06FF]\.\d+[ \t]*$/.test(line) ||
    TRAILING_PREPOSITION_RE.test(line)
  );
}

function hasStrongNormalMarkers(line) {
  return (
    /^[ \t]*[○●•][ \t]*[\u0600-\u06FF]/.test(line) ||
    /[\u0600-\u06FF][،.؛:؟!][ \t]+[\u0600-\u06FF]/.test(line) ||
    NORMAL_BIGRAMS.test(line) ||
    /^[ \t]*\d+\.[ \t]+[\u0600-\u06FF]/.test(line)
  );
}

function getPageReversalStats(text) {
  let revScore = 0;
  let normScore = 0;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = fixLigaturesAndWatermarks(rawLine);
    if (!line) continue;
    if (hasStrongReversedMarkers(line)) revScore++;
    if (hasStrongNormalMarkers(line)) normScore++;
  }
  return {
    revScore,
    normScore,
    isPageMostlyReversed: revScore >= 2 && revScore > normScore * 1.2,
  };
}

function tokenizeLinePreservingLatin(line) {
  const prepared = line
    .replace(/([\u0600-\u06FF])([،.؛:؟!])([\u0600-\u06FF\d])/g, '$1 $2$3')
    .replace(/(\d)([،.؛:؟!])([\u0600-\u06FF])/g, '$1 $2$3')
    .replace(/([○●•])([^\s])/g, '$1 $2')
    .replace(/([^\s])([○●•])/g, '$1 $2');

  const tokens = [];
  let i = 0;
  const len = prepared.length;

  while (i < len) {
    while (i < len && /\s/.test(prepared[i])) i++;
    if (i >= len) break;

    if (prepared[i] === '(') {
      const closeIdx = prepared.indexOf(')', i);
      if (closeIdx !== -1) {
        const inner = prepared.slice(i, closeIdx + 1);
        if (/[A-Za-z]/.test(inner) && !/[\u0600-\u06FF]/.test(inner)) {
          tokens.push(inner);
          i = closeIdx + 1;
          continue;
        }
      }
    }

    if (/[A-Za-z]/.test(prepared[i])) {
      let j = i;
      while (j < len && !/[\u0600-\u06FF]/.test(prepared[j])) {
        if (/\s/.test(prepared[j])) {
          let k = j;
          while (k < len && /\s/.test(prepared[k])) k++;
          if (k >= len || /[\u0600-\u06FF○●•]/.test(prepared[k])) break;
        }
        j++;
      }
      tokens.push(prepared.slice(i, j).trim());
      i = j;
      continue;
    }

    let j = i;
    while (j < len && !/\s/.test(prepared[j])) j++;
    tokens.push(prepared.slice(i, j));
    i = j;
  }

  return tokens.filter(Boolean);
}

function fixReversedToken(tok) {
  let t = tok;
  let trailingPunct = '';

  const leadPunct = t.match(/^([،.؛:؟!]+)(.+)$/);
  if (leadPunct && !/^https?:/.test(t)) {
    trailingPunct = leadPunct[1];
    t = leadPunct[2];
  }

  const tanweenMatch = t.match(/^([ًٌٍ])([\u0621-\u064A\u064B-\u0652]+)(.*)$/);
  if (tanweenMatch) {
    t = `${tanweenMatch[2]}${tanweenMatch[1]}${tanweenMatch[3]}`;
  }

  t = `${t}${trailingPunct}`;

  if (t.startsWith(')') && !t.includes('(')) t = `(${t.slice(1)}`;
  else if (t.endsWith('(') && !t.includes(')')) t = `${t.slice(0, -1)})`;

  return t;
}

function cleanPageText(rawText) {
  const { isPageMostlyReversed } = getPageReversalStats(rawText);
  const lines = String(rawText || '').split(/\r?\n/);
  const cleanedLines = [];

  for (const rawLine of lines) {
    let line = fixLigaturesAndWatermarks(rawLine);
    if (!line) continue;

    const strongRev = hasStrongReversedMarkers(line);
    const strongNorm = hasStrongNormalMarkers(line);
    const arabicWords = (line.match(/[\u0600-\u06FF]{2,}/g) || []).length;

    const shouldReverse = strongRev || (isPageMostlyReversed && !strongNorm && arabicWords >= 2);

    if (shouldReverse) {
      const tokens = tokenizeLinePreservingLatin(line);
      const reversed = tokens.reverse().map(fixReversedToken);
      line = reversed.join(' ').replace(/\s+([،.؛:؟!])/g, '$1');
    } else {
      // Fix edge-only punctuation on otherwise normal RTL lines (e.g. ":الرياضيات" or ".نتيجة مميزة...")
      const edgeOnly = line.match(/^([،.؛:؟!]+)([\u0600-\u06FF].*)$/);
      if (edgeOnly && !/[،.؛:؟!]$/.test(edgeOnly[2])) {
        line = `${edgeOnly[2]}${edgeOnly[1]}`;
      }
      line = line.replace(/^\)\(/, '(').replace(/\)(\([^)]+\))/, '$1');
    }

    line = line.replace(/\s{2,}/g, ' ').trim();
    if (line) cleanedLines.push(line);
  }

  return cleanedLines.join('\n');
}

function main() {
  const chunks = JSON.parse(readFileSync(KNOWLEDGE_PATH, 'utf-8'));

  const sampleTargets = [
    { source: 'turkish-scholarship-guide.pdf', page: 5 },
    { source: 'ielts-guide.pdf', page: 5 },
    { source: 'cv-guide.pdf', page: 5 },
    { source: 'csca-guide.pdf', page: 5 },
  ];

  const beforeSamples = {};
  let revBefore = 0;
  for (const c of chunks) {
    if (getPageReversalStats(c.text).isPageMostlyReversed) revBefore++;
    if (sampleTargets.some((t) => t.source === c.source && t.page === c.page)) {
      beforeSamples[`${c.source}#${c.page}`] = c.text;
    }
  }

  const cleaned = chunks.map((c) => ({
    source: c.source,
    title: c.title,
    page: c.page,
    text: cleanPageText(c.text),
  }));

  let revAfter = 0;
  for (const c of cleaned) {
    if (getPageReversalStats(c.text).isPageMostlyReversed) revAfter++;
  }

  writeFileSync(KNOWLEDGE_PATH, JSON.stringify(cleaned, null, 2) + '\n', 'utf-8');

  console.log(`TOTAL_CHUNKS: ${cleaned.length}`);
  console.log(`REVERSED_PAGES_BEFORE: ${revBefore}`);
  console.log(`REVERSED_PAGES_AFTER: ${revAfter}`);

  for (const t of sampleTargets) {
    const key = `${t.source}#${t.page}`;
    const afterChunk = cleaned.find((c) => c.source === t.source && c.page === t.page);
    console.log(`\n=== ${key} ===`);
    console.log('BEFORE:', (beforeSamples[key] || '').slice(0, 280));
    console.log('AFTER :', (afterChunk?.text || '').slice(0, 280));
  }
}

main();
