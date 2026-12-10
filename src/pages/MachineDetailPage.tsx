import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, ClipboardCheck, Star } from 'lucide-react';
import { DryDestoner3DModule } from '../components/DryDestoner3DModule';
import { AvatarGuidePanel } from '../components/AvatarGuidePanel';
import { QuizModal } from '../components/QuizModal';
import { getAllProgress, type ModuleProgress } from '../data/machinesData';

export function MachineDetailPage() {
  const [quizOpen, setQuizOpen] = useState(false);
  const [progress, setProgress] = useState<ModuleProgress | null>(null);

  const refreshProgress = () => {
    const all = getAllProgress();
    setProgress(all['dry-destoner-w3-dia14'] || null);
  };

  useEffect(() => {
    refreshProgress();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8 sm:py-12 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E1DB] pb-6">
        <div className="space-y-2">
          <Link
            to="/directory"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#005A32] hover:text-[#004626] transition-colors duration-150"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to directory</span>
          </Link>

          <h1 className="font-display text-3xl font-extrabold text-[#0D1B14] sm:text-4xl">
            Dry Destoner (Vibrostoner)
          </h1>
          <p className="text-sm text-[#475A50]">
            Module W3 · Page 35 · Diagram 14 · Flow Zone 1 (Cleaning House)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {progress?.completed && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#005A32]/30 bg-[#EDF2EE] px-4 py-2.5 text-xs font-semibold text-[#005A32]">
              <Award className="h-4 w-4" />
              <span>{progress.badgeEarned}</span>
              <span className="flex items-center gap-0.5 ml-1">
                {Array.from({ length: progress.stars }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#B97D10] text-[#B97D10]" />
                ))}
              </span>
            </div>
          )}

          <button
            onClick={() => setQuizOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#005A32] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#004626] cursor-pointer"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Test your knowledge (5 questions)</span>
          </button>
        </div>
      </div>

      {/* High-Detail 3D Dry Destoner PBR Module (120/120 Series) */}
      <DryDestoner3DModule onQuizCompleted={refreshProgress} />

      {/* 5 Core Talking Points & 2-Minute South African Avatar Guide */}
      <AvatarGuidePanel />

      <QuizModal
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        onCompleted={refreshProgress}
      />
    </main>
  );
}
