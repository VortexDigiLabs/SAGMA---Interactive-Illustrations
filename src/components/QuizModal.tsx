import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, ChevronRight, Star, X, XCircle } from 'lucide-react';
import { DESTONER_QUIZ_QUESTIONS, saveModuleProgress } from '../data/machinesData';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

export function QuizModal({ isOpen, onClose, onCompleted }: QuizModalProps) {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!isOpen) return null;

  const question = DESTONER_QUIZ_QUESTIONS[currentIdx];
  const total = DESTONER_QUIZ_QUESTIONS.length;

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;
    if (selectedOption === question.correctIndex) setScore((s) => s + 1);
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIdx + 1 < total) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      const stars = score === 5 ? 5 : score >= 4 ? 4 : score >= 3 ? 3 : 2;
      saveModuleProgress('dry-destoner-w3-dia14', {
        completed: true,
        score,
        total,
        stars,
        badgeEarned: 'Dry Destoner Specialist',
        completedAt: new Date().toISOString(),
      });
      setFinished(true);
      onCompleted();
    }
  };

  const handleResetQuiz = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setFinished(false);
  };

  const starsEarned = score === 5 ? 5 : score >= 4 ? 4 : score >= 3 ? 3 : 2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/65 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D8E1DB] bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-lg p-2 text-[#475A50] hover:bg-[#EDF2EE] hover:text-[#0D1B14] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {!finished ? (
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold text-[#005A32]">
              Question {currentIdx + 1} of {total} · Dry Destoner (W3 Pg35 Dia 14)
            </p>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF2EE]">
              <div
                className="h-full rounded-full bg-[#005A32] transition-[width] duration-200"
                style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
              />
            </div>

            <h3 className="mt-6 font-display text-xl font-bold leading-snug text-[#0D1B14]">
              {question.question}
            </h3>

            <div className="mt-6 space-y-3">
              {question.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === question.correctIndex;

                let style = 'border-[#D8E1DB] bg-white text-[#0D1B14] hover:border-[#005A32]';
                if (isSubmitted) {
                  if (isCorrect) {
                    style = 'border-[#005A32] bg-[#EDF2EE] text-[#005A32]';
                  } else if (isSelected && !isCorrect) {
                    style = 'border-rose-500 bg-rose-50 text-rose-800';
                  } else {
                    style = 'border-[#D8E1DB] bg-[#F6F7F4] text-[#475A50]';
                  }
                } else if (isSelected) {
                  style = 'border-[#005A32] bg-[#EDF2EE] text-[#0D1B14]';
                }

                return (
                  <button
                    key={idx}
                    disabled={isSubmitted}
                    onClick={() => setSelectedOption(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-colors duration-150 cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>{option}</span>
                    {isSubmitted && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#005A32]" />
                    )}
                    {isSubmitted && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {isSubmitted && (
              <div className="mt-5 rounded-xl bg-[#F6F7F4] p-4 text-xs leading-relaxed text-[#475A50]">
                <strong className="text-[#0D1B14]">Explanation: </strong>
                {question.explanation}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end">
              {!isSubmitted ? (
                <button
                  disabled={selectedOption === null}
                  onClick={handleSubmitAnswer}
                  className="rounded-xl bg-[#005A32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#004626] disabled:opacity-40 transition-colors duration-150 cursor-pointer"
                >
                  Check answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#005A32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#004626] transition-colors duration-150 cursor-pointer"
                >
                  <span>{currentIdx + 1 < total ? 'Next question' : 'View results & badge'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#005A32] text-white">
              <Award className="h-8 w-8" />
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold text-[#0D1B14]">
              Dry Destoner Specialist badge earned
            </h2>

            <p className="mt-2 text-sm text-[#475A50]">
              You scored <strong className="text-[#005A32]">{score} / {total}</strong> on Module W3, Page 35, Diagram 14. Your badge is saved to the mill directory.
            </p>

            <div className="mt-5 flex items-center justify-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-7 w-7 ${
                    i < starsEarned ? 'fill-[#B97D10] text-[#B97D10]' : 'text-[#D8E1DB]'
                  }`}
                />
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  onClose();
                  navigate('/directory');
                }}
                className="rounded-xl bg-[#005A32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#004626] transition-colors duration-150 cursor-pointer"
              >
                ← Back to directory
              </button>
              <button
                onClick={handleResetQuiz}
                className="rounded-xl border border-[#D8E1DB] bg-white px-5 py-3 text-sm font-semibold text-[#0D1B14] hover:bg-[#EDF2EE] transition-colors duration-150 cursor-pointer"
              >
                Retake quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
