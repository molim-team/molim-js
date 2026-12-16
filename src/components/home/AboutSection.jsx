import { Target, CheckCircle2, MessageCircle, Handshake, ArrowLeft } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="about" className="my-10" aria-label="عن مُلم ومجتمع التليجرام">
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
          عن مُلم ومجتمعنا
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
          رسالتنا، موثوقيتنا، ومجتمعنا التفاعلي على تليجرام
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] mb-4">
            <Target size={24} />
          </span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">من نحن</h3>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            مُلم منصة عربية متخصصة في تجميع أبرز المنح الدراسية حول العالم في مكان واحد، لتسهيل وصول الطلاب العرب إلى فرص التعليم الدولي.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-4">
            <CheckCircle2 size={24} />
          </span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">لماذا مُلم</h3>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            معلوماتنا محدّثة باستمرار ومصدرها المواقع الرسمية للمنح، مع توضيح الشروط والمستندات الدقيقة لتتقدم بثقة.
          </p>
        </div>

        <a
          href="https://t.me/Molim_Team/4"
          target="_blank"
          rel="noreferrer"
          className="group p-6 rounded-2xl bg-gradient-to-br from-[#0f1f3d] to-[#1a3a6e] text-white border border-white/10 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between"
        >
          <div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/10 text-sky-300 mb-4">
              <MessageCircle size={24} />
            </span>
            <h3 className="text-base font-bold mb-2">مجتمع مُلم على تليجرام</h3>
            <p className="text-xs md:text-sm text-slate-200 leading-relaxed mb-4">
              انضم لقروب التليجرام للحصول على آخر أخبار المنح والمواعيد النهائية والتواصل مع طلاب يمرون بنفس تجربتك.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 group-hover:gap-2.5 transition-all">
            <span>انضم الآن</span>
            <ArrowLeft size={14} />
          </span>
        </a>

        <a
          href="https://www.molim.team/molim-apply"
          target="_blank"
          rel="noreferrer"
          className="group p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between"
        >
          <div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] mb-4">
              <Handshake size={24} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              اترك أثر.. وتطوّع معنا
            </h3>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              لديك الشغف لمساعدة زملائك الطلاب؟ انضم لفريقنا وطوّر مهاراتك واحصل على شهادة تطوع موثقة.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] group-hover:gap-2.5 transition-all">
            <span>تطوّع معنا</span>
            <ArrowLeft size={14} />
          </span>
        </a>
      </div>
    </section>
  );
}
