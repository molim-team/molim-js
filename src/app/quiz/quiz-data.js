/**
 * بيانات اختبار «اكتشف تخصصك» — نسخة جديدة بالكامل.
 *
 * كل سؤال يصف موقفاً واقعياً، وكل خيار يوزّن مجموعة تخصصات.
 * الاختبار لا يحكم على الطالب، بل يرتّب أقرب التخصصات لطريقة تفكيره.
 */

export const MAJORS_DATA = {
  cs_ai: {
    name: 'الذكاء الاصطناعي وعلوم البيانات',
    field: 'علوم الحاسب',
    desc: 'بناء نماذج التعلم الآلي، تحليل البيانات الضخمة، ومعالجة اللغة الطبيعية',
  },
  cs_soft: {
    name: 'هندسة البرمجيات وتطوير التطبيقات',
    field: 'علوم الحاسب',
    desc: 'تصميم وبناء التطبيقات والأنظمة البرمجية الكبيرة',
  },
  cs_cyber: {
    name: 'الأمن السيبراني والشبكات',
    field: 'علوم الحاسب',
    desc: 'حماية الأنظمة من الاختراق، تحليل الثغرات، وإدارة البنية التحتية للشبكات',
  },
  cs_hw: {
    name: 'هندسة الحاسب والأجهزة المدمجة',
    field: 'علوم الحاسب',
    desc: 'تصميم المعالجات والدوائر المدمجة والأجهزة الإلكترونية الذكية',
  },
  eng_civil: {
    name: 'الهندسة المدنية والبنية التحتية',
    field: 'الهندسة',
    desc: 'تصميم الجسور والطرق والسدود وشبكات المياه والصرف الصحي',
  },
  eng_arch: {
    name: 'العمارة والتخطيط العمراني',
    field: 'الهندسة',
    desc: 'تصميم المباني والمدن الذكية والفراغات المعمارية الوظيفية والجمالية',
  },
  eng_elec: {
    name: 'الهندسة الكهربائية والإلكترونية',
    field: 'الهندسة',
    desc: 'أنظمة الطاقة، الدوائر الإلكترونية، والاتصالات اللاسلكية',
  },
  eng_mech: {
    name: 'الهندسة الميكانيكية والروبوتات',
    field: 'الهندسة',
    desc: 'تصميم الآلات، المحركات، وأنظمة الروبوتات والأتمتة',
  },
  eng_chem: {
    name: 'الهندسة الكيميائية والصناعية',
    field: 'الهندسة',
    desc: 'تصميم المصانع، العمليات الكيميائية، وتصنيع المنتجات على نطاق واسع',
  },
  eng_environ: {
    name: 'الهندسة البيئية والاستدامة',
    field: 'الهندسة',
    desc: 'معالجة المياه والهواء والتربة، والحلول الهندسية للتحديات البيئية',
  },
  eng_food: {
    name: 'هندسة الغذاء والصناعات الغذائية',
    field: 'الهندسة',
    desc: 'تصميم خطوط الإنتاج الغذائي، ضمان جودة المنتجات، وعلوم التغذية التطبيقية',
  },
  medicine: {
    name: 'الطب البشري والتخصصات السريرية',
    field: 'الطب والصحة',
    desc: 'تشخيص الأمراض وعلاجها والتعامل المباشر مع المرضى في بيئة طبية',
  },
  dentistry: {
    name: 'طب الأسنان وجراحة الفم',
    field: 'الطب والصحة',
    desc: 'تشخيص وعلاج أمراض الأسنان والفكين والجراحة التجميلية والترميمية للأسنان',
  },
  pharmacy: {
    name: 'الصيدلة والعلوم الصيدلانية',
    field: 'الطب والصحة',
    desc: 'الأدوية وتركيبها وتأثيراتها والإشراف على العلاج الدوائي',
  },
  nursing: {
    name: 'التمريض والعلوم الصحية',
    field: 'الطب والصحة',
    desc: 'رعاية المرضى مباشرةً، متابعة الحالات السريرية، والعمل ضمن الفريق الطبي',
  },
  med_lab: {
    name: 'المختبرات الطبية والتحاليل',
    field: 'الطب والصحة',
    desc: 'تحليل عينات الدم والأنسجة لتشخيص الأمراض واكتشاف العوامل المعدية',
  },
  nutrition: {
    name: 'التغذية والغذاء السريري',
    field: 'الطب والصحة',
    desc: 'تصميم برامج التغذية العلاجية والوقائية ودراسة تأثير الغذاء على الصحة',
  },
  business: {
    name: 'إدارة الأعمال وريادة الشركات',
    field: 'الأعمال',
    desc: 'بناء الشركات، التخطيط الاستراتيجي، والإدارة المالية والتسويقية',
  },
  economics: {
    name: 'الاقتصاد والمالية والمحاسبة',
    field: 'الأعمال',
    desc: 'تحليل الأسواق، إدارة الأصول المالية، والمحاسبة المعتمدة',
  },
  marketing: {
    name: 'التسويق وإدارة العلامات التجارية',
    field: 'الأعمال',
    desc: 'بناء هوية المنتجات، صياغة حملات إعلانية، وقراءة سلوك المستهلك',
  },
  hotel: {
    name: 'إدارة الضيافة والفنادق والسياحة',
    field: 'الأعمال',
    desc: 'تشغيل الفنادق والمنتجعات السياحية والمطاعم وإدارة تجربة الضيف',
  },
  law: {
    name: 'القانون والعلوم السياسية',
    field: 'القانون والمجتمع',
    desc: 'التقاضي، صياغة الأنظمة، والدبلوماسية والسياسات العامة',
  },
  criminology: {
    name: 'العلوم الجنائية والتحقيق الجنائي',
    field: 'القانون والمجتمع',
    desc: 'تحليل أدلة الجرائم، الطب الشرعي، وإجراءات التحقيق الجنائي والأمني',
  },
  social: {
    name: 'علم النفس والخدمة الاجتماعية',
    field: 'القانون والمجتمع',
    desc: 'فهم السلوك الإنساني وتقديم الدعم النفسي والاجتماعي',
  },
  sociology: {
    name: 'علم الاجتماع والدراسات الإنسانية',
    field: 'القانون والمجتمع',
    desc: 'دراسة المجتمعات والثقافات والظواهر الاجتماعية وتأثيرها على الأفراد',
  },
  media: {
    name: 'الإعلام والصحافة والعلاقات العامة',
    field: 'الإعلام والفنون',
    desc: 'صناعة المحتوى الإعلامي، الصحافة الاستقصائية، وإدارة السمعة',
  },
  arts: {
    name: 'الأدب والترجمة واللغويات',
    field: 'الإعلام والفنون',
    desc: 'الكتابة الإبداعية، الترجمة بين اللغات، والبحث في اللسانيات',
  },
  design: {
    name: 'التصميم الجرافيكي وتجربة المستخدم',
    field: 'الإعلام والفنون',
    desc: 'تصميم الهوية البصرية، واجهات التطبيقات، وتجربة المستخدم الرقمية',
  },
  film: {
    name: 'الإنتاج الإعلامي والسينما والمونتاج',
    field: 'الإعلام والفنون',
    desc: 'إنتاج الأفلام والمحتوى المرئي، الإخراج، والمونتاج السينمائي والرقمي',
  },
  culinary: {
    name: 'فنون الطهي وإدارة المطاعم',
    field: 'الإعلام والفنون',
    desc: 'تعلم فنون الطبخ الاحترافي، إدارة المطابخ، وتصميم قوائم الطعام وتجربة الضيف',
  },
  science: {
    name: 'العلوم التطبيقية والبحث العلمي',
    field: 'العلوم البحثية',
    desc: 'الكيمياء، الفيزياء، علم الأحياء، والبحث في المختبرات',
  },
  biotech: {
    name: 'التقنية الحيوية والجينوم',
    field: 'العلوم البحثية',
    desc: 'الهندسة الوراثية، تطوير اللقاحات، وعلم الجينوم وتطبيقاته الطبية والزراعية',
  },
  space: {
    name: 'هندسة الفضاء والطيران',
    field: 'العلوم البحثية',
    desc: 'تصميم الصواريخ والأقمار الاصطناعية والمركبات الجوية وأنظمة الملاحة',
  },
  education: {
    name: 'التربية وعلوم التعليم',
    field: 'التربية والتعليم',
    desc: 'تصميم المناهج الدراسية وأساليب التدريس وتطوير بيئات التعلم',
  },
  security: {
    name: 'الأمن الوطني والعلوم الأمنية',
    field: 'الأمن والدفاع',
    desc: 'إدارة الأزمات الأمنية، الاستخبارات، وحماية المنشآت الحيوية',
  },
  agriculture: {
    name: 'الهندسة الزراعية وعلوم البيئة',
    field: 'الزراعة والبيئة',
    desc: 'تطوير الإنتاج الزراعي، إدارة الموارد الطبيعية، والزراعة الذكية',
  },
};

export const QUESTIONS_DATA = [
  {
    tag: 'أول خطوة',
    text: 'لو صار عندك يوم كامل بدون التزامات، وش أول شيء تختاره؟',
    options: [
      {
        label: 'أفتح محرر الأكواد وأحاول بناء فكرة تخطر ببالي.',
        traits: { cs_soft: 3, cs_ai: 2, cs_hw: 1 },
      },
      {
        label: 'أزور معرضاً أو متحفاً وأتأمل التفاصيل البصرية.',
        traits: { design: 3, eng_arch: 2, arts: 2, film: 1 },
      },
      {
        label: 'أجرب وصفة جديدة وأفكر كيف أقدمها للناس.',
        traits: { culinary: 3, nutrition: 2, eng_food: 2, hotel: 1 },
      },
      {
        label: 'أتابع أخبار السوق وأتخيل مشروعاً صغيراً.',
        traits: { business: 3, economics: 3, marketing: 2 },
      },
    ],
  },
  {
    tag: 'طريقة تفكيرك',
    text: 'أمامك مشكلة غامضة ومعلوماتها ناقصة. وش أول خطوة تسويها؟',
    options: [
      {
        label: 'أفكك المشكلة إلى أجزاء وأبحث عن نمط في البيانات.',
        traits: { cs_ai: 3, science: 3, economics: 2, med_lab: 2 },
      },
      {
        label: 'أسأل الناس وأستمع لقصصهم قبل أي قرار.',
        traits: { social: 3, sociology: 3, nursing: 2, education: 2 },
      },
      {
        label: 'أرسم مخططاً وأتخيل الحل بصرياً.',
        traits: { eng_arch: 3, design: 3, eng_civil: 2, film: 1 },
      },
      {
        label: 'أراجع الأنظمة والقوانين اللي تحكم الموقف.',
        traits: { law: 3, criminology: 2, security: 2, sociology: 1 },
      },
    ],
  },
  {
    tag: 'بيئة العمل',
    text: 'أي بيئة تشتغل فيها بأفضل نسخة من نفسك؟',
    options: [
      {
        label: 'مختبر هادئ فيه تجارب وقياسات دقيقة.',
        traits: { science: 3, biotech: 3, med_lab: 3, pharmacy: 1 },
      },
      {
        label: 'موقع ميداني فيه آلات وحركة وبناء.',
        traits: { eng_mech: 3, eng_civil: 3, agriculture: 2, eng_elec: 1 },
      },
      {
        label: 'مكتب فيه اجتماعات وعملاء وقرارات سريعة.',
        traits: { business: 3, marketing: 3, hotel: 2, economics: 1 },
      },
      {
        label: 'استوديو إبداعي فيه ألوان ومونتاج وتجارب.',
        traits: { design: 3, film: 3, media: 2, arts: 2 },
      },
    ],
  },
  {
    tag: 'تحت الضغط',
    text: 'وقت الأزمة، كيف تتصرف عادةً؟',
    options: [
      {
        label: 'أهدّئ الناس وأتأكد أن كل خطوة تُنفذ بأمان.',
        traits: { medicine: 3, nursing: 3, security: 2, hotel: 1 },
      },
      {
        label: 'أدقق في التفاصيل وأمنع أي ثغرة أو خطأ متكرر.',
        traits: { cs_cyber: 3, criminology: 3, law: 2, med_lab: 1 },
      },
      {
        label: 'أوزع المهام وأحافظ على وضوح الصورة للفريق.',
        traits: { business: 3, education: 2, media: 1, hotel: 1 },
      },
      {
        label: 'أبحث بسرعة عن بديل عملي وأجرب حلولاً جديدة.',
        traits: { cs_soft: 3, eng_mech: 2, culinary: 2, film: 1 },
      },
    ],
  },
  {
    tag: 'اهتمامك',
    text: 'أي عنوان مقال تقرأه أولاً لو ظهر أمامك؟',
    options: [
      {
        label: 'كيف يتعلم الذكاء الاصطناعي من بياناتنا؟',
        traits: { cs_ai: 3, cs_soft: 2, sociology: 1, science: 1 },
      },
      {
        label: 'لماذا تنجح شركة وتفشل أخرى في نفس السوق؟',
        traits: { business: 3, economics: 3, marketing: 2, law: 1 },
      },
      {
        label: 'كيف نصمم مدناً ومباني أكثر إنسانية؟',
        traits: { eng_arch: 3, eng_civil: 2, eng_environ: 2, design: 1 },
      },
      {
        label: 'كيف يغيّر الطعام صحة المجتمع؟',
        traits: { nutrition: 3, eng_food: 3, medicine: 2, agriculture: 1 },
      },
    ],
  },
  {
    tag: 'مهارتك',
    text: 'الناس يطلبون مساعدتك غالباً في أي شيء؟',
    options: [
      {
        label: 'إصلاح جهاز أو تطبيق أو كود متعطل.',
        traits: { cs_soft: 3, cs_hw: 3, eng_elec: 2, cs_cyber: 1 },
      },
      {
        label: 'شرح فكرة معقدة بطريقة يفهمها أي أحد.',
        traits: { education: 3, science: 2, media: 1, arts: 1 },
      },
      {
        label: 'كتابة نص مقنع أو تحرير قصة.',
        traits: { arts: 3, media: 3, law: 2, marketing: 1 },
      },
      {
        label: 'تنسيق مساحة أو تصميم شيء جميل وواضح.',
        traits: { design: 3, eng_arch: 2, film: 2, hotel: 1 },
      },
    ],
  },
  {
    tag: 'قيمك',
    text: 'لو تتبرع بوقتك لمشروع واحد، أي مشروع تختار؟',
    options: [
      {
        label: 'تطبيق يسهّل حياة الطلاب ويوفر وقتهم.',
        traits: { cs_soft: 3, education: 2, cs_ai: 1, design: 1 },
      },
      {
        label: 'حملة توعية صحية تصل لأكبر عدد من الناس.',
        traits: { nursing: 2, nutrition: 3, medicine: 2, media: 2 },
      },
      {
        label: 'مشروع زراعي يحافظ على البيئة والموارد.',
        traits: { agriculture: 3, eng_environ: 3, eng_chem: 1, biotech: 1 },
      },
      {
        label: 'مبادرة تدافع عن فئة مهمشة أو تغيّر نظاماً ظالماً.',
        traits: { law: 3, social: 2, criminology: 2, security: 1 },
      },
    ],
  },
  {
    tag: 'أدواتك',
    text: 'أي أداة تستمتع أكثر باستخدامها؟',
    options: [
      {
        label: 'محرر أكواد وطرفية وسجلات نظام.',
        traits: { cs_soft: 3, cs_ai: 2, cs_cyber: 1, cs_hw: 1 },
      },
      {
        label: 'برنامج تصميم أو مونتاج أو رسم رقمي.',
        traits: { design: 3, film: 3, media: 2, eng_arch: 1 },
      },
      {
        label: 'مجهر أو محطة تحاليل أو معدات مختبر.',
        traits: { science: 3, biotech: 3, med_lab: 3, medicine: 1 },
      },
      {
        label: 'جدول بيانات وتقرير مالي أو خطة عمل.',
        traits: { business: 3, economics: 3, marketing: 1, hotel: 1 },
      },
    ],
  },
  {
    tag: 'دورك في الفريق',
    text: 'في فريق العمل، أي دور ترتاح له أكثر؟',
    options: [
      {
        label: 'أفكك الجانب التقني وأبني الحل.',
        traits: { cs_soft: 3, eng_mech: 2, cs_hw: 2, science: 1 },
      },
      {
        label: 'أتابع الجودة والتفاصيل وأمنع الأخطاء.',
        traits: { med_lab: 2, pharmacy: 2, cs_cyber: 2, dentistry: 1 },
      },
      {
        label: 'أتفاوض وأقنع وأربط الناس ببعض.',
        traits: { law: 3, marketing: 3, business: 2, media: 1 },
      },
      {
        label: 'أصنع الشكل والمحتوى وأوصل الفكرة.',
        traits: { design: 3, film: 3, arts: 2, media: 2 },
      },
    ],
  },
  {
    tag: 'طموحك',
    text: 'بعد عشر سنوات، كيف تحب أن يصفك الناس؟',
    options: [
      {
        label: 'بنيت منتجاً تقنياً يستخدمه ملايين الناس.',
        traits: { cs_soft: 3, cs_ai: 3, cs_hw: 1, space: 1 },
      },
      {
        label: 'ساهمت في إنقاذ حياة أو تحسين صحة أسرة.',
        traits: { medicine: 3, nursing: 3, pharmacy: 2, nutrition: 1 },
      },
      {
        label: 'صممت مكاناً أو تجربة تبقى في ذاكرة الناس.',
        traits: { eng_arch: 3, design: 3, film: 2, culinary: 2 },
      },
      {
        label: 'غيّرت سياسة أو نظاماً وحميت حقوق الناس.',
        traits: { law: 3, security: 2, social: 2, criminology: 1 },
      },
    ],
  },
  {
    tag: 'طريقة تعلمك',
    text: 'كيف تحب أن تتعلم مهارة جديدة؟',
    options: [
      {
        label: 'أقرأ الوثائق وأجرب وحدي حتى أفهم كل تفصيلة.',
        traits: { cs_soft: 3, cs_cyber: 2, science: 2, eng_elec: 1 },
      },
      {
        label: 'أتدرب بيدي وأكرر حتى تصل الحركة للإتقان.',
        traits: { eng_mech: 3, dentistry: 3, culinary: 2, agriculture: 1 },
      },
      {
        label: 'أتابع فيديوهات وأحلل الأسلوب وأقلّده.',
        traits: { media: 3, film: 2, arts: 2, marketing: 1 },
      },
      {
        label: 'أناقش وأشرح لغيري وأتعلم من الأسئلة.',
        traits: { education: 3, social: 2, nursing: 2, hotel: 1 },
      },
    ],
  },
  {
    tag: 'اكتشاف جديد',
    text: 'سمعت عن اختراع غيّر العالم. أي تفصيلة تشدك أكثر؟',
    options: [
      {
        label: 'التفاصيل التقنية: كيف يعمل الاختراع من الداخل؟',
        traits: { cs_hw: 3, eng_elec: 3, space: 2, eng_mech: 1 },
      },
      {
        label: 'أثره على صحة الإنسان وطرق العلاج.',
        traits: { medicine: 2, biotech: 3, pharmacy: 2, nursing: 1 },
      },
      {
        label: 'قدرته على حل مشكلة بيئية أو غذائية.',
        traits: { eng_environ: 2, eng_food: 2, agriculture: 2, eng_chem: 2 },
      },
      {
        label: 'من يملكه وكيف سيتغير السوق والقوانين.',
        traits: { business: 2, economics: 2, law: 1, marketing: 1 },
      },
    ],
  },
];

export const QUIZ_META = {
  questionCount: QUESTIONS_DATA.length,
  estimatedMinutes: 4,
  maxSelections: 2,
  majorCount: Object.keys(MAJORS_DATA).length,
};

/**
 * يحسب أعلى التخصصات توافقاً مع الإجابات.
 * answers: كائن مفاتيحه أرقام الأسئلة وقيمه مصفوفة أرقام الخيارات المختارة.
 */
export function calculateQuizResults(answers, limit = 5) {
  const scores = {};
  const maxPerMajor = {};

  Object.keys(MAJORS_DATA).forEach((key) => {
    scores[key] = 0;
    maxPerMajor[key] = 0;
  });

  QUESTIONS_DATA.forEach((question, questionIndex) => {
    const selected = answers[questionIndex] || [];
    if (!selected.length) return;

    const weight = selected.length === 1 ? 1 : 0.65;

    selected.forEach((optionIndex) => {
      const option = question.options[optionIndex];
      if (!option?.traits) return;

      Object.entries(option.traits).forEach(([key, value]) => {
        if (scores[key] !== undefined) scores[key] += value * weight;
      });
    });
  });

  QUESTIONS_DATA.forEach((question) => {
    const bestPerMajor = {};

    question.options.forEach((option) => {
      Object.entries(option.traits || {}).forEach(([key, value]) => {
        if (value > 0 && (bestPerMajor[key] === undefined || value > bestPerMajor[key])) {
          bestPerMajor[key] = value;
        }
      });
    });

    Object.entries(bestPerMajor).forEach(([key, value]) => {
      if (maxPerMajor[key] !== undefined) maxPerMajor[key] += value;
    });
  });

  const ranked = Object.keys(scores)
    .map((key) => ({ key, score: scores[key], max: maxPerMajor[key] }))
    .filter((item) => item.max > 0 && item.score > 0)
    .sort((a, b) => b.score - a.score || b.max - a.max);

  const topScore = ranked[0]?.score || 0;
  if (!topScore) return [];

  return ranked.slice(0, limit).map(({ key, score }) => ({
    key,
    pct: Math.max(1, Math.round((score / topScore) * 96)),
  }));
}
