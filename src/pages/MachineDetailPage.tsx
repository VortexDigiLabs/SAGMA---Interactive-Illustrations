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
    <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-5 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/directory"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005A32] hover:text-[#004626] transition-colors duration-150"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to directory</span>
          </Link>
          <span className="text-xs text-[#D8E1DB]">|</span>
          <span className="text-xs font-medium text-[#475A50]">
            Dry Destoner (Vibrostoner) &bull; Module W3 &bull; Page 35 &bull; Diagram 14 &bull; Flow Zone 1 (Cleaning House)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {progress?.completed && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#005A32]/30 bg-[#EDF2EE] px-3 py-1.5 text-xs font-semibold text-[#005A32]">
              <Award className="h-3.5 w-3.5" />
              <span>{progress.badgeEarned}</span>
              <span className="flex items-center gap-0.5 ml-1">
                {Array.from({ length: progress.stars }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-[#B97D10] text-[#B97D10]" />
                ))}
              </span>
            </div>
          )}

          <button
            onClick={() => setQuizOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#005A32] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#004626] cursor-pointer"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Module Certification Quiz</span>
          </button>
        </div>
      </div>

      {/* High-Detail 1-to-1 AI Studio 3D Dry Destoner PBR Module (120/120 Series) */}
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
