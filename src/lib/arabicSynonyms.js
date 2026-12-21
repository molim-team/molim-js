const ARABIC_INDIC_DIGITS = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

/**
 * Normalizes Arabic & mixed-language text for resilient matching across dialects and spelling variants.
 */
export function normalizeArabic(text) {
  return (text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => ARABIC_INDIC_DIGITS[d] || d)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // إزالة التشكيل والمدّة والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ةه]/g, 'ه')
    .replace(/[ىي]/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 65+ Arabic, dialect (Gulf/Levantine/Egyptian/Maghrebi), English & Arabizi synonym groups.
 */
export const ARABIC_SYNONYM_GROUPS = [
  // ─── المصطلحات الأكاديمية والدراسية ──────────────────────────────────────────
  ['معدل', 'نسبة', 'مجموع', 'تراكمي', 'درجات', 'علامات', 'تقدير', 'تحصيل', 'gpa', 'cgpa', 'score', 'grade'],
  ['شروط', 'متطلبات', 'معايير', 'ضوابط', 'مؤهلات', 'اوراق', 'مستندات', 'وثائق', 'ملفات', 'وثيقه', 'مطلوب', 'requirements', 'documents'],
  ['ثانوي', 'ثانوية', 'ثانويه', 'توجيهي', 'بكالوريا', 'سادس اعدادي', 'شهادة ثانوية', 'high school'],
  ['بكالوريوس', 'جامعي', 'جامعية', 'ليسانس', 'تخرج', 'بكلوريوس', 'bachelor', 'undergraduate', 'bs', 'ba'],
  ['ماستر', 'ماجستير', 'دراسات عليا', 'ماستر', 'master', 'msc', 'ma', 'graduate', 'postgraduate'],
  ['دكتوراه', 'دكتوراة', 'دكتوره', 'باحث', 'بحث علمي', 'phd', 'doctorate'],
  ['سيرة', 'سيرة ذاتية', 'سيره ذاتيه', 'سي في', 'سيفي', 'رزومي', 'السيرة', 'يوروباس', 'قالب سيرة', 'cv', 'resume', 'europass', 'ats'],
  ['خطاب نية', 'رسالة نية', 'خطاب دافع', 'خطاب حافز', 'رسالة دافع', 'رسالة تحفيز', 'خطاب شخصي', 'بيان شخصي', 'motivation', 'intent', 'sop', 'statement of purpose', 'personal statement', 'cover letter'],
  ['توصية', 'توصيات', 'خطاب توصية', 'خطابات توصية', 'تزكية', 'رسالة توصية', 'مرجع', 'دكتور', 'استاذ', 'مدرس', 'مشرف', 'recommendation', 'reference', 'lor'],
  ['خطة بحث', 'مقترح بحث', 'خطة دراسية', 'مقترح بحثي', 'research proposal', 'study plan'],
  ['قبول', 'قبول مبدئي', 'قبول نهائي', 'مقابلة', 'انترفيو', 'مقابلة شخصية', 'نتائج', 'فرز', 'تقييم', 'interview', 'acceptance', 'admission'],
  ['تمويل', 'ممولة', 'ممولة بالكامل', 'ممول', 'مجانية', 'مجاني', 'راتب', 'راتب شهري', 'مخصص', 'مصروف', 'سكن', 'طيران', 'تذاكر', 'تأمين صحي', 'رسوم', 'اعفاء', 'scholarship', 'funded', 'stipend'],
  ['ايلتس', 'آيلتس', 'ايلتز', 'ايلس', 'الآيلتس', 'الايلتس', 'باند', 'استماع', 'قراءة', 'كتابة', 'محادثة', 'ielts', 'band'],
  ['توفل', 'توفل ibt', 'توفيل', 'تيفل', 'toefl', 'ibt'],
  ['سات', 'اختبار سات', 'ديجيتال سات', 'sat', 'digital sat'],
  ['csca', 'سي اس سي اي', 'اختبار الصين', 'اختبار القبول الصيني', 'اختبار الكفاءة الصيني'],
  ['تومر', 'سنة تحضيرية', 'سنة لغة', 'لغة تركية', 'tomer', 'تومير'],
  ['عمر', 'سن', 'مواليد', 'العمر المطلوب', 'حد العمر', 'age'],
  ['جواز', 'جواز سفر', 'باسبور', 'هوية', 'بطاقة شخصية', 'اقامة', 'passport', 'id'],
  ['ترجمة', 'اترجم', 'مترجم', 'تصديق', 'اصدق', 'تصدق', 'نوتر', 'توثيق', 'ختم', 'كتابة عدل', 'خارجية', 'translation', 'notary'],
  ['كشف درجات', 'بيان درجات', 'سجل اكاديمي', 'علامات المواد', 'transcript', 'grades'],
  ['شهادة لغة', 'كفاءة لغوية', 'اعفاء لغة', 'دراسة بالانجليزية', 'english proficiency', 'duolingo', 'دولينجو'],
  ['تطوع', 'متطوع', 'تطوعي', 'عمل تطوعي', 'ساعات تطوعية', 'شهادة تطوع', 'فريق ملم', 'اقسام ملم', 'انضمام للفريق', 'انضم لملم', 'volunteer', 'volunteering'],
  ['دليل', 'ادلة', 'كتيب', 'مكتبة', 'مكتبة ملم', 'ملف', 'ملفات', 'نماذج', 'نموذج', 'قالب', 'قوالب', 'pdf', 'guide', 'guides'],
  ['تخصص', 'تخصصات', 'اقسام', 'كليات', 'اختبار التخصص', 'اكتشف تخصصك', 'major', 'majors', 'quiz'],
  ['طب', 'طبي', 'طبية', 'بشري', 'طب بشري', 'اسنان', 'طب اسنان', 'صيدلة', 'تمريض', 'صحة', 'medicine', 'medical', 'pharmacy', 'nursing'],
  ['هندسة', 'مهندس', 'هندسي', 'هندسية', 'مدني', 'معماري', 'كهرباء', 'ميكانيكا', 'كيميائية', 'engineering'],
  ['حاسب', 'برمجة', 'ذكاء اصطناعي', 'امن سيبراني', 'علوم حاسب', 'نظم معلومات', 'تقنية', 'computer', 'ai', 'software', 'it'],
  ['ادارة', 'ادارة اعمال', 'اقتصاد', 'محاسبة', 'مالية', 'تجارة', 'تسويق', 'business', 'management', 'finance', 'economics'],
  ['قانون', 'حقوق', 'علاقات دولية', 'علوم سياسية', 'اعلام', 'تربية', 'اداب', 'لغات', 'law', 'politics'],
  ['تدريب', 'برنامج تدريبي', 'برامج تدريبية', 'ورشة', 'ورش', 'بث', 'دورات', 'دورة', 'كورس', 'training', 'workshop'],
  ['شهادة', 'شهادات', 'الشهادات', 'شهائد', 'الشهائد', 'شهادات داعمة', 'الشهادات الداعمة', 'شهادات معتمدة', 'دورات', 'الدورات', 'منصة', 'منصات', 'منصات معتمدة', 'كورسيرا', 'ادراك', 'فرصة', 'coursera', 'edraak', 'for9a', 'certifications', 'certificates'],
  ['شراكة', 'شراكات', 'رعاية', 'تعاون', 'مؤسسة', 'جهة', 'partnership', 'sponsor'],
  ['سفير', 'سفراء', 'برنامج السفراء', 'سفراء ملم', 'ambassador', 'ambassadors'],
  ['قصة', 'قصص', 'قصص المقبولين', 'تجارب', 'تجربة قبول', 'ناجحين', 'stories'],
  ['مفتوحة', 'مفتوح', 'متاحة', 'متاح', 'مغلقة', 'مغلق', 'موعد', 'مواعيد', 'ديدلاين', 'اخر موعد', 'فتح', 'اغلاق', 'متى تفتح', 'deadline', 'open'],
  ['اخطاء', 'غلطات', 'رفض', 'يرفضون', 'انرفضت', 'مرفوض', 'استبعاد', 'اسباب الرفض', 'نصائح', 'تجنب', 'منافسة', 'فرص القبول', 'mistakes', 'rejection', 'tips'],
  ['اسئلة المقابلة', 'تحضير المقابلة', 'لجنة المقابلة', 'اجتياز المقابلة', 'interview prep'],
  ['ملم', 'منصة ملم', 'من هم ملم', 'عن ملم', 'مبادرة ملم', 'molim'],
  ['تواصل', 'دعم', 'ايميل', 'بريد', 'تليجرام', 'تيليجرام', 'قناة', 'قروب', 'جروب', 'بوت', 'contact', 'support', 'telegram'],
  ['عن بعد', 'اونلاين', 'دراسة عن بعد', 'تعليم عن بعد', 'جامعة الناس', 'uopeople', 'online', 'distance learning'],
  ['بدون لغة', 'بدون ايلتس', 'بدون توفل', 'اعفاء من اللغة', 'سنة تحضيرية', 'اثبات لغة', 'moi', 'medium of instruction', 'دولينجو', 'duolingo'],
  ['قبل التخرج', 'اخر سنة', 'اخر فصل', 'افادة قيد', 'شهادة قيد', 'متوقع تخرجه', 'طالب منتظم', 'لسه ما تخرجت', 'باقي ما تخرجت'],
  ['العمل اثناء الدراسة', 'شغل مع الدراسة', 'عمل جزئي', 'بارت تايم', 'part time', 'work while studying'],
  ['خلو سوابق', 'لا حكم عليه', 'سجل جنائي', 'فحص طبي', 'شهادة صحية', 'ابوستيل', 'apostille'],
  ['ملمون', 'برنامج ملمون', 'شهادة ملمون', 'molimoon'],

  // ─── الدول والمنح الدولية الرئيسية ───────────────────────────────────────────
  ['تركيا', 'تركي', 'تركية', 'التركية', 'تركيه', 'حكومة تركية', 'المنحة التركية', 'وقف الديانة', 'سابانجي', 'بيلكنت', 'اوسكودار', 'turkiye', 'turkey', 'ytb', 'tdv', 'burslari', 'sabanci', 'bilkent', 'uskudar'],
  ['الصين', 'صيني', 'صينية', 'الصينية', 'الحكومة الصينية', 'منحة الصين', 'china', 'chinese', 'csc', 'csca'],
  ['كوريا', 'كوري', 'كورية', 'الكورية', 'كوريا الجنوبية', 'الحكومة الكورية', 'korea', 'korean', 'gks', 'kgsp'],
  ['المجر', 'مجري', 'مجرية', 'المجرية', 'هنغاريا', 'هنغارية', 'الهنغارية', 'ستيبنديوم', 'hungary', 'hungarian', 'stipendium', 'stipendium hungaricum'],
  ['اليابان', 'ياباني', 'يابانية', 'اليابانية', 'ميكست', 'الحكومة اليابانية', 'japan', 'japanese', 'mext'],
  ['المانيا', 'الماني', 'المانية', 'الألمانية', 'داد', 'germany', 'german', 'daad'],
  ['بريطانيا', 'بريطاني', 'بريطانية', 'البريطانية', 'المملكة المتحدة', 'لندن', 'تشيفنينغ', 'تشيفننغ', 'كومنولث', 'uk', 'britain', 'chevening', 'commonwealth'],
  ['امريكا', 'امريكي', 'امريكية', 'الامريكية', 'الولايات المتحدة', 'فولبرايت', 'usa', 'america', 'american', 'fulbright'],
  ['السعودية', 'سعودي', 'سعودية', 'السعودية', 'ادرس في السعودية', 'كاوست', 'ارامكو', 'سابك', 'الملك عبدالعزيز', 'الملك سعود', 'الاسلامية بالمدينة', 'saudi', 'kaust', 'aramco', 'sabic', 'study in saudi'],
  ['قطر', 'قطري', 'قطرية', 'القطرية', 'جامعة قطر', 'حمد بن خليفة', 'معهد الدوحة', 'الدوحة', 'qatar', 'hbku', 'doha'],
  ['الامارات', 'اماراتي', 'اماراتية', 'الاماراتية', 'ابوظبي', 'دبي', 'خليفة', 'محمد بن زايد', 'uae', 'emirates', 'mbzuai', 'khalifa'],
  ['مصر', 'مصري', 'مصرية', 'المصرية', 'الازهر', 'القاهرة', 'ادرس في مصر', 'egypt', 'azhar'],
  ['ماليزيا', 'ماليزي', 'ماليزية', 'الماليزية', 'malaysia', 'mis', 'mtcp'],
  ['اندونيسيا', 'اندونيسي', 'اندونيسية', 'الاندونيسية', 'knb', 'indonesia'],
  ['بروناي', 'بروناي دار السلام', 'brunei', 'bdgs'],
  ['روسيا', 'روسي', 'روسية', 'الروسية', 'اوبن دورز', 'russia', 'russian', 'open doors'],
  ['ايطاليا', 'ايطالي', 'ايطالية', 'الايطالية', 'بولونيا', 'بادوفا', 'italy', 'italian', 'maeci', 'dsu'],
  ['فرنسا', 'فرنسي', 'فرنسية', 'الفرنسية', 'ايفل', 'france', 'french', 'eiffel'],
  ['هولندا', 'هولندي', 'هولندية', 'الهولندية', 'اورانج', 'netherlands', 'dutch', 'holland'],
  ['السويد', 'سويدي', 'سويدية', 'السويدية', 'المعهد السويدي', 'sweden', 'swedish', 'si'],
  ['سويسرا', 'سويسري', 'سويسرية', 'السويسرية', 'eth', 'epfl', 'switzerland', 'swiss'],
  ['النمسا', 'نمساوي', 'نمساوية', 'النمساوية', 'austria', 'austrian'],
  ['بولندا', 'بولندي', 'بولندية', 'البولندية', 'بنوا', 'poland', 'polish', 'nawa'],
  ['رومانيا', 'روماني', 'رومانية', 'الرومانية', 'romania', 'romanian'],
  ['التشيك', 'تشيكي', 'تشيكية', 'التشيكية', 'czech'],
  ['اسبانيا', 'اسباني', 'اسبانيه', 'الاسبانية', 'spain', 'spanish'],
  ['اذربيجان', 'اذربيجاني', 'اذربيجانية', 'الاذربيجانية', 'azerbaijan'],
  ['كازاخستان', 'كازاخستاني', 'كازاخستانية', 'kazakhstan'],
  ['كرواتيا', 'كرواتي', 'كرواتية', 'الكرواتية', 'croatia'],
  ['كندا', 'كندي', 'كندية', 'الكندية', 'تورونتو', 'فانيير', 'canada', 'canadian', 'vanier', 'lester b pearson'],
  ['استراليا', 'استرالي', 'استرالية', 'الاسترالية', 'australia', 'australian'],
  ['نيوزيلندا', 'نيوزيلندي', 'نيوزيلندية', 'new zealand'],
  ['تايوان', 'تايواني', 'تايوانية', 'التايوانية', 'taiwan', 'icdf'],
  ['سنغافورة', 'سنغافوري', 'سنغافورية', 'singa', 'singapore'],
  ['هونغ كونغ', 'هونج كونج', 'hong kong', 'hkpf'],
  ['اوروبا', 'الاوروبية', 'ايراسموس', 'ايراسموس موندوس', 'erasmus', 'erasmus mundus', 'europe'],
  ['البنك الاسلامي', 'البنك الاسلامي للتنمية', 'isdb', 'islamic development bank'],
];

const STOP_WORDS = new Set([
  'من', 'في', 'على', 'الي', 'عن', 'مع', 'هل', 'ما', 'هي', 'هو', 'هم', 'هن', 'انا', 'انت', 'انتم',
  'كيف', 'ايش', 'وش', 'شنو', 'شو', 'ازاي', 'شلون', 'كيفاش', 'فين', 'وين', 'امتي', 'متي', 'ليش', 'لماذا', 'اديش', 'كم',
  'ابغي', 'ابي', 'عايز', 'بدي', 'اريد', 'محتاج', 'محتاجه', 'ممكن', 'ابغا', 'تقدر', 'ساعدني', 'ساعدنا',
  'هذا', 'هذه', 'ذلك', 'تلك', 'هنا', 'هناك', 'كل', 'بعض', 'اي', 'ايه', 'او', 'ثم', 'لكن', 'لان',
  'لو', 'اذا', 'ان', 'كان', 'يكون', 'تكون', 'اللي', 'الي', 'الذي', 'التي', 'الذين', 'عشان', 'علشان', 'حق', 'حقت',
  'منحه', 'منح', 'دراسه', 'دراسيه', 'لو سمحت', 'يعطيك', 'العافيه', 'شكرا', 'سلام', 'اهلا', 'مرحبا', 'السلام', 'عليكم',
  // كلمات النداء والمزح والمجاملات العابرة حتى لا تشوّش البحث
  'لمام', 'اللمام', 'يالمام', 'يا', 'والله', 'حلو', 'جميل', 'رهيب', 'كفو', 'مشكور', 'تسلم', 'فديتك',
  'حبيبي', 'اخوي', 'ياخوي', 'شباب', 'ياشباب', 'هلا', 'هلاوالله', 'كيفك', 'اخبارك', 'شلونك',
  'مزح', 'امزح', 'ضحكتني', 'ههه', 'هههه', 'ههههه', 'يسعدك', 'ماقصرت', 'الله', 'يعافيك',
]);

// Build lookup structures once at module load
const SINGLE_SYNONYM_MAP = new Map();
const PHRASE_SYNONYM_MAP = new Map();

for (const group of ARABIC_SYNONYM_GROUPS) {
  const normTerms = group.map((t) => normalizeArabic(t)).filter(Boolean);
  const allWordsInGroup = new Set();
  for (const term of normTerms) {
    allWordsInGroup.add(term);
    for (const part of term.split(/\s+/)) {
      if (part.length > 1) allWordsInGroup.add(part);
    }
  }

  for (const term of normTerms) {
    if (term.includes(' ')) {
      if (!PHRASE_SYNONYM_MAP.has(term)) PHRASE_SYNONYM_MAP.set(term, new Set());
      for (const peer of normTerms) PHRASE_SYNONYM_MAP.get(term).add(peer);
    } else if (term.length > 1) {
      if (!SINGLE_SYNONYM_MAP.has(term)) SINGLE_SYNONYM_MAP.set(term, new Set());
      for (const peer of allWordsInGroup) SINGLE_SYNONYM_MAP.get(term).add(peer);
    }
  }
}

function addMorphologicalVariants(word, targetSet) {
  if (!word || word.length < 2) return;
  targetSet.add(word);

  const prefixes = ['وال', 'بال', 'كال', 'فال', 'ال', 'لل'];
  let stem = word;
  for (const p of prefixes) {
    if (word.startsWith(p) && word.length - p.length >= 2) {
      stem = word.slice(p.length);
      targetSet.add(stem);
      break;
    }
  }

  if (stem === word && word.length > 3) {
    for (const p of ['و', 'ب', 'ل', 'ف', 'ك']) {
      if (word.startsWith(p) && word.length - 1 >= 3) {
        const s1 = word.slice(1);
        targetSet.add(s1);
        if (s1.startsWith('ال') && s1.length > 4) {
          targetSet.add(s1.slice(2));
        }
      }
    }
  }

  const candidates = [word, stem];
  for (const cand of candidates) {
    if (cand.length > 4) {
      for (const suffix of ['يه', 'يا', 'ات', 'ين', 'ون', 'ها', 'هم', 'كم']) {
        if (cand.endsWith(suffix) && cand.length - suffix.length >= 3) {
          targetSet.add(cand.slice(0, -suffix.length));
        }
      }
    }
  }
}

/**
 * Expands a query into baseTokens, expandedTokens (morphological + synonyms), and bigrams.
 */
export function extractExpandedKeywords(query) {
  const normalized = normalizeArabic(query);
  if (!normalized) {
    return { baseTokens: [], expandedTokens: [], bigrams: [] };
  }

  const rawTokens = normalized.split(/\s+/).filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  const baseSet = new Set();
  const expandedSet = new Set();
  const bigramSet = new Set();

  // Extract bigrams from filtered tokens (plus contiguous normalized 2-word sequences)
  for (let i = 0; i < rawTokens.length; i++) {
    addMorphologicalVariants(rawTokens[i], baseSet);
    if (i + 1 < rawTokens.length) {
      bigramSet.add(`${rawTokens[i]} ${rawTokens[i + 1]}`);
    }
  }

  // Expand single-word synonyms
  for (const token of Array.from(baseSet)) {
    const syns = SINGLE_SYNONYM_MAP.get(token);
    if (syns) {
      for (const s of syns) {
        if (s.includes(' ')) {
          bigramSet.add(s);
          for (const part of s.split(/\s+/)) {
            if (part.length > 1 && !STOP_WORDS.has(part)) expandedSet.add(part);
          }
        } else if (s.length > 1 && !STOP_WORDS.has(s)) {
          expandedSet.add(s);
        }
      }
    }
  }

  // Expand multi-word phrase synonyms found directly inside normalized query
  for (const [phrase, peers] of PHRASE_SYNONYM_MAP.entries()) {
    if (normalized.includes(phrase)) {
      bigramSet.add(phrase);
      for (const peer of peers) {
        if (peer.includes(' ')) {
          bigramSet.add(peer);
          for (const part of peer.split(/\s+/)) {
            if (part.length > 1 && !STOP_WORDS.has(part)) expandedSet.add(part);
          }
        } else if (peer.length > 1 && !STOP_WORDS.has(peer)) {
          expandedSet.add(peer);
        }
      }
    }
  }

  // Remove baseTokens from expandedTokens so scoring can weight base vs expanded distinctly
  for (const bt of baseSet) {
    expandedSet.delete(bt);
  }

  return {
    baseTokens: Array.from(baseSet),
    expandedTokens: Array.from(expandedSet),
    bigrams: Array.from(bigramSet),
  };
}
