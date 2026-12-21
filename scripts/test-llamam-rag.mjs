import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\.\w+$/.test(specifier)) {
      const parentPath = fileURLToPath(context.parentURL);
      const baseDir = parentPath.replace(/[^\\/]+$/, '');
      if (existsSync(baseDir + specifier + '.js')) {
        return nextResolve(specifier + '.js', context);
      }
      if (existsSync(baseDir + specifier + '.json')) {
        return nextResolve(specifier + '.json', context);
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.json')) {
      return {
        format: 'json',
        shortCircuit: true,
        source: readFileSync(fileURLToPath(url), 'utf8'),
      };
    }
    return nextLoad(url, context);
  },
});

const { buildLlamamSystemPrompt } = await import('../src/lib/llamamEngine.js');

const TEST_CASES = [
  { q: 'ايش هي الشهادات الداعمة وأشهر المنصات؟', expect: ['Coursera', 'إدراك'] },
  { q: 'هل أقدر أقدم بدون آيلتس أو توفل؟', expect: ['السنة التحضيرية', 'Duolingo'] },
  { q: 'أنا في آخر سنة ثانوي وما تخرجت لسه، أقدر أقدم؟', expect: ['إفادة', 'قيد'] },
  { q: 'كم العمر المطلوب للبكالوريوس والماجستير في المنح؟', expect: ['البكالوريوس', 'الماجستير'] },
  { q: 'معدلي متوسط هل لي فرصة في المنح؟', expect: ['معدل', 'ملف'] },
  { q: 'كيف أترجم وأصدق أوراقي للمنح؟', expect: ['ترجمة معتمد', 'الخارجية'] },
  { q: 'ايش الفرق بين المنحة الممولة بالكامل والجزئية؟', expect: ['الممولة بالكامل', 'الجزئية'] },
  { q: 'كيف أكتب سيرة ذاتية CV قوية للمنح؟', expect: ['السيرة الذاتية', 'ATS'] },
  { q: 'ايش أكتب في خطاب النية؟', expect: ['خطاب النية', 'التخصص'] },
  { q: 'من يكتب لي خطاب التوصية؟', expect: ['خطابات التوصية', 'أساتذة'] },
  { q: 'وش تفاصيل المنحة التركية YTB؟', expect: ['تركيا', 'تومر'] },
  { q: 'كيف أقدم على منحة الصين وما هو اختبار CSCA؟', expect: ['الصين', 'CSCA'] },
  { q: 'أبغى أعرف عن منحة أوبن دورز وروسيا', expect: ['روسيا', 'أوبن دورز'] },
  { q: 'كيف التقديم على منحة المجر هنغاريا؟', expect: ['Stipendium Hungaricum', 'ترشيح'] },
  { q: 'وش المنح الموجودة في إندونيسيا؟', expect: ['إندونيسيا', 'KNB'] },
  { q: 'كيف أقدم على منحة ادرس في السعودية؟', expect: ['السعودية', 'ادرس في السعودية'] },
  { q: 'هل في منح دراسة عن بعد أونلاين؟', expect: ['UoPeople', 'عن بُعد'] },
  { q: 'وش أشهر أسئلة المقابلة الشخصية في المنح؟', expect: ['المقابلة الشخصية', 'التخصص'] },
  { q: 'هل مسموح أشتغل أثناء الدراسة في المنحة؟', expect: ['العمل', 'إقامة'] },
  { q: 'ليش يرفضون الطلاب في المنح؟', expect: ['أسباب الرفض', 'الوثائق'] },
  { q: 'وش هو برنامج ملمون وكيف آخذ الشهادة؟', expect: ['مُلمُون', '70%'] },
  { q: 'كيف أتطوع في فريق ملم؟', expect: ['/molim-apply'] },
  { q: 'وش شروط منحة تشيفنينغ في بريطانيا؟', expect: ['تشيفنينغ', 'بريطانيا'] },
  { q: 'عندكم معلومات عن منحة اليابان MEXT أو كوريا GKS؟', expect: ['MEXT', 'GKS'] },
  { q: 'كيف أستعد لاختبار الآيلتس IELTS؟', expect: ['IELTS'] },
];

let passed = 0;
const failures = [];

for (const tc of TEST_CASES) {
  const prompt = await buildLlamamSystemPrompt(tc.q, { forTelegram: true });
  const missing = tc.expect.filter((needle) => !prompt.includes(needle));
  if (missing.length === 0) {
    passed++;
  } else {
    failures.push({ q: tc.q, missing });
  }
}

console.log(`RAG Evaluation: ${passed}/${TEST_CASES.length} passed`);
if (failures.length > 0) {
  console.error('Failures:', JSON.stringify(failures, null, 2));
  process.exit(1);
}
assert.equal(passed, TEST_CASES.length);
