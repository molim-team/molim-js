import Link from 'next/link';
import { Award, ArrowLeft, Quote, PenLine } from 'lucide-react';

export default function StoriesPreviewSection({ stories = [] }) {
  return (
    <section className="my-12" aria-label="قصص المقبولين">
      <div className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#152a52] to-[#1a3a6e] text-white p-6 md:p-8 shadow-sm border border-white/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-white/10 px-3 py-1 rounded-full mb-2.5">
              <Award size={14} />
              <span>تجارب واقعية</span>
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              قصص المقبولين حول العالم
            </h2>
            <p className="text-sm md:text-base text-slate-200 mt-1.5 max-w-2xl">
              اقرأ تجارب حقيقية لطلاب قُبلوا في منح وجامعات دولية — كيف استعدوا، وماذا ينصحونك قبل التقديم.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/stories"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#0f1f3d] hover:bg-slate-100 text-xs md:text-sm font-bold transition-colors"
            >
              <span>تصفح جميع القصص</span>
              <ArrowLeft size={15} />
            </Link>
            <Link
              href="/contribute?type=story"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e03d00] text-white text-xs md:text-sm font-bold transition-colors"
            >
              <PenLine size={15} />
              <span>شارك قصتك</span>
            </Link>
          </div>
        </div>

        {stories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stories.map((story) => (
              <Link
                key={story.id}
                href="/stories"
                className="group flex flex-col justify-between p-5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Quote size={18} className="text-amber-300 shrink-0" />
                    {story.country_year && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 truncate">
                        {story.country_year}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white mb-1.5 line-clamp-2 group-hover:text-amber-300 transition-colors">
                    {story.title || story.category || 'قصة قبول'}
                  </h3>
                  {story.major_level && (
                    <p className="text-xs text-sky-200 mb-2.5 truncate">
                      {story.major_level}
                    </p>
                  )}
                  <p className="text-xs md:text-sm text-slate-200/90 leading-relaxed line-clamp-3">
                    {story.advice || story.details}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="font-bold text-white truncate">
                    {story.name || 'طالب مُلم'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-bold shrink-0">
                    <span>اقرأ القصة</span>
                    <ArrowLeft size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white/10 border border-white/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-100 leading-relaxed">
              هل حصلت على قبول في منحة أو جامعة؟ تجربتك قد تكون السبب في قبول طالب آخر. شاركنا قصتك لتُلهم آلاف الطلاب.
            </p>
            <Link
              href="/contribute?type=story"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 hover:underline shrink-0"
            >
              <span>أضف قصة قبولك</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
