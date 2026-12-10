import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Lock, Star } from 'lucide-react';
import {
  getAllProgress,
  MILL_FLOW_SECTIONS,
  type ModuleProgress,
} from '../data/machinesData';

export function DirectoryPage() {
  const [progressMap, setProgressMap] = useState<Record<string, ModuleProgress>>({});

  useEffect(() => {
    setProgressMap(getAllProgress());
  }, []);

  const completedCount = Object.values(progressMap).filter((p) => p.completed).length;

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#D8E1DB] pb-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0D1B14] sm:text-4xl">
            Mill process-flow directory
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#475A50]">
            Follow the real grain milling sequence from raw intake to finished bagging. Select an active cutaway module to inspect internal mechanics and earn your specialist badge.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#D8E1DB] bg-white px-5 py-3">
          <Award className="h-5 w-5 text-[#005A32]" />
          <span className="text-sm font-semibold text-[#0D1B14]">
            {completedCount} specialist {completedCount === 1 ? 'badge' : 'badges'} earned
          </span>
        </div>
      </div>

      <div className="mt-12 space-y-14">
        {MILL_FLOW_SECTIONS.map((section) => (
          <section key={section.id} className="space-y-6">
            <div className="border-l-4 border-[#005A32] pl-4">
              <h2 className="font-display text-2xl font-bold text-[#0D1B14]">{section.title}</h2>
              <p className="mt-1 text-sm text-[#475A50]">{section.subtitle}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {section.machines.map((machine) => {
                const progress = progressMap[machine.id];
                const isActive = machine.status === 'active';

                return (
                  <article
                    key={machine.id}
                    className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-150 ${
                      isActive
                        ? 'border-[#005A32]/40 bg-white shadow-sm hover:border-[#005A32]'
                        : 'border-[#D8E1DB] bg-[#F6F7F4]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#005A32]">
                        {machine.flowStep} · {machine.moduleCode} · {machine.grainType}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#0D1B14]">
                        {machine.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#475A50]">{machine.reference}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#475A50]">
                        {machine.summary}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#D8E1DB] pt-4">
                      {progress?.completed && (
                        <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#005A32]">
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4" />
                            {progress.badgeEarned}
                          </span>
                          <span className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < progress.stars
                                    ? 'fill-[#B97D10] text-[#B97D10]'
                                    : 'text-[#D8E1DB]'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                      )}

                      {isActive ? (
                        <Link
                          to={`/machine/${machine.slug}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#005A32] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#004626]"
                        >
                          <span>{progress?.completed ? 'Review cutaway module' : 'Open cutaway module'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#D8E1DB] bg-white/60 px-5 py-3 text-sm font-medium text-[#475A50]">
                          <Lock className="h-3.5 w-3.5" />
                          <span>Coming next in pipeline</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
