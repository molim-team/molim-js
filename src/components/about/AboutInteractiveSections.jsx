'use client';

import React, { useState } from 'react';
import Button from '../ui/Button';
import {
  DEPARTMENTS_DATA,
  VOLUNTEER_RIGHTS,
  VOLUNTEER_DUTIES,
  CERTIFICATES_TABLE,
  WORKFLOW_STEPS,
} from '../../data/aboutData';
import {
  Palette,
  Video,
  Code2,
  Megaphone,
  SearchCheck,
  PenTool,
  Headphones,
  MessagesSquare,
  Radio,
  Handshake,
  ListChecks,
  UserCheck,
  CheckCircle2,
  Award,
  ShieldCheck,
  ClipboardList,
  Workflow,
  Wrench,
  Sparkles,
  ArrowLeft,
  Layers,
} from 'lucide-react';

const DEPT_ICON_MAP = {
  design: Palette,
  montage: Video,
  it: Code2,
  marketing: Megaphone,
  research: SearchCheck,
  writing: PenTool,
  support: Headphones,
  groups: MessagesSquare,
  streams: Radio,
  pr: Handshake,
  tasks: ListChecks,
  hr: UserCheck,
};

const VOLUNTEER_TABS = [
  { id: 'certificates', label: 'الساعات والشهادات', icon: Award },
  { id: 'rights', label: 'حقوق المتطوع', icon: ShieldCheck },
  { id: 'duties', label: 'واجبات المتطوع', icon: ClipboardList },
  { id: 'workflow', label: 'سير العمل والأدوات', icon: Workflow },
];

export default function AboutInteractiveSections() {
  const [selectedDeptId, setSelectedDeptId] = useState(DEPARTMENTS_DATA[0].id);
  const [activeVolTab, setActiveVolTab] = useState('certificates');

  const selectedDept =
    DEPARTMENTS_DATA.find((d) => d.id === selectedDeptId) || DEPARTMENTS_DATA[0];
  const SelectedDeptIcon = DEPT_ICON_MAP[selectedDept.id] || Layers;

  return (
    <>
      {/* ===== الأقسام التطوعية الـ 12 ===== */}
      <section id="departments" className="scroll-mt-24 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a3a6e]/10 dark:bg-sky-500/10 text-[#1a3a6e] dark:text-sky-400 text-xs font-bold">
            <Layers size={14} />
            <span>الدليل التشغيلي لأقسام فريق مُلِم</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            أقسام فريق مُلِم الـ 12
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            تعمل أقسام مُلِم المتخصصة معاً بتكامل لتقديم أفضل تجربة تعليمية للطلاب. اختر أي قسم
            للاطلاع على طبيعة عمله ومهاراته وما ستكتسبه عند الانضمام إليه.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* قائمة الأقسام */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
            {DEPARTMENTS_DATA.map((dept) => {
              const Icon = DEPT_ICON_MAP[dept.id] || Layers;
              const isActive = dept.id === selectedDept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setSelectedDeptId(dept.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-right transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0f1f3d] text-white border-[#0f1f3d] dark:bg-[#ff4500] dark:border-[#ff4500] shadow-md'
                      : 'bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#ff4500]/10 text-[#ff4500]'
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug">
                    {dept.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* تفاصيل القسم المختار */}
          <div className="lg:col-span-7 p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] shrink-0">
                  <SelectedDeptIcon size={24} />
                </span>
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {selectedDept.name}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {selectedDept.shortDesc}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  {selectedDept.experience}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                  {selectedDept.tools}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                  طبيعة العمل والمهام
                </h4>
                <ul className="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                  {selectedDept.tasks.map((task, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 size={16} className="text-[#ff4500] shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                  المهارات المطلوبة
                </h4>
                <ul className="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                  {selectedDept.skills.map((skill, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-[#ff4500] mb-1">
                  <Sparkles size={14} />
                  <span>ماذا ستكتسب من الانضمام؟</span>
                </div>
                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {selectedDept.gain}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                يحصل المتطوع بعد القبول على الدليل التدريبي ومصادر التعلّم الخاصة بالقسم.
              </span>
              <Button href="/molim-apply" variant="primary" size="sm">
                <span>قدّم للتطوّع الآن</span>
                <ArrowLeft size={15} />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== نظام العمل التطوعي والشهادات ===== */}
      <section id="volunteering" className="scroll-mt-24 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold">
            <Award size={14} />
            <span>دليل مُلِم التطوعي</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            نظام التطوع، الحقوق، والشهادات
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            العمل في فريق مُلِم تطوعي بالكامل وغير مدفوع الأجر، ويقوم على وضوح الحقوق والواجبات
            وتوثيق الساعات التطوعية الفعلية.
          </p>
        </div>

        {/* أزرار التبويب */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {VOLUNTEER_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeVolTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveVolTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0f1f3d] text-white border-[#0f1f3d] dark:bg-[#ff4500] dark:border-[#ff4500] shadow-sm'
                    : 'bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
                }`}
              >
                <TabIcon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* محتوى التبويب */}
        <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm">
          {activeVolTab === 'certificates' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                  الساعات التطوعية والشهادات المعتمدة
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300">
                  تُمنح الشهادات وخطابات التوصية وفق عدد الساعات التطوعية الفعلية والمعتمدة من إدارة
                  الفريق:
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-right text-xs md:text-sm">
                  <thead className="bg-[#0f1f3d] text-white">
                    <tr>
                      <th className="py-3.5 px-4 font-bold">الوثيقة المستحقة</th>
                      <th className="py-3.5 px-4 font-bold">عدد الساعات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {CERTIFICATES_TABLE.map((row) => (
                      <tr
                        key={row.document}
                        className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                          {row.document}
                        </td>
                        <td className="py-3.5 px-4 text-[#ff4500] font-bold">{row.hours}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong className="text-amber-700 dark:text-amber-300">ملاحظة مهمة: </strong>
                تُحتسب الساعات بناءً على العمل الفعلي المنجز والمعتمد من إدارة الفريق، ولا يعني
                استيفاء عدد الساعات وحده ضمان الحصول على التوصية؛ إذ تُراعى طبيعة المساهمة وجودة
                الأداء والالتزام. كما تعتمد الترقيات داخل الفريق على الكفاءة والالتزام والمبادرة،
                عبر ثلاثة مستويات: مدير القسم، نائب مدير القسم، وعضو القسم.
              </div>
            </div>
          )}

          {activeVolTab === 'rights' && (
            <div className="space-y-4">
              <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                حقوق المتطوع والتزامات الفريق تجاهه
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {VOLUNTEER_RIGHTS.map((right, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10"
                  >
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-black shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {right}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeVolTab === 'duties' && (
            <div className="space-y-4">
              <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                واجبات المتطوع وضوابط التواصل الداخلي
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {VOLUNTEER_DUTIES.map((duty, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10"
                  >
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ff4500]/15 text-[#ff4500] text-xs font-black shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {duty}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                كما يلتزم جميع الأعضاء باحترام الخصوصية، واستخدام القنوات الرسمية للعمل، وآداب الحوار
                والنقد البنّاء، واحترام الصلاحيات التنظيمية.
              </p>
            </div>
          )}

          {activeVolTab === 'workflow' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white mb-4">
                  آلية إنجاز المهام داخل أقسام مُلِم
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {WORKFLOW_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 space-y-2"
                    >
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#ff4500] text-white text-xs font-black">
                        {item.step}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-start gap-3">
                <Wrench size={20} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <div className="font-bold text-slate-900 dark:text-white">
                    مرونة استخدام الأدوات والبرامج
                  </div>
                  <p>
                    يعتمد فريق مُلِم مبدأ المرونة في اختيار الأدوات؛ يمكن للمبتدئين البدء بأدوات
                    سهلة مثل Canva وCapCut وGoogle Docs، ولأصحاب الخبرة استخدام البرامج
                    الاحترافية المناسبة، فالأولوية دائماً لجودة العمل والالتزام بمتطلباته.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
