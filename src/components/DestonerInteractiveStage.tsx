import { useEffect, useRef, useState } from 'react';
import { Layers, Pause, Play, RotateCcw } from 'lucide-react';

interface Chapter {
  id: string;
  pin: number;
  title: string;
  speakerKey: string;
  speakerName: string;
  role: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  audioUrl: string;
  avatarUrl: string;
  text: string;
}

const DEFAULT_CHAPTERS: Chapter[] = [
  {
    id: 'pin-1',
    pin: 1,
    title: 'Product Inlet',
    speakerKey: 'aisha',
    speakerName: 'Aisha Wheatley',
    role: 'QA Specialist',
    startSec: 0,
    endSec: 18,
    durationSec: 18,
    audioUrl: '/media/pins/pin1_aisha.mp3',
    avatarUrl: '/images/avatars/aisha.png',
    text: 'Raw wheat enters the top feed hopper and builds up against the adjustable feed plate to block pirate air.',
  },
  {
    id: 'pin-2',
    pin: 2,
    title: 'Separating Screen & Vibratory Drive',
    speakerKey: 'caleb',
    speakerName: 'Caleb Millstone',
    role: 'Milling Engineer',
    startSec: 18,
    endSec: 36,
    durationSec: 18,
    audioUrl: '/media/pins/pin2_caleb.mp3',
    avatarUrl: '/images/avatars/caleb.png',
    text: 'Twin counter-rotating eccentric motors oscillate the inclined wire-mesh deck at 1,440 RPM.',
  },
  {
    id: 'pin-3',
    pin: 3,
    title: 'Upward Air Stream & Air Cushion',
    speakerKey: 'nadia',
    speakerName: 'Nadia Branwell',
    role: 'Science Instructor',
    startSec: 36,
    endSec: 54,
    durationSec: 18,
    audioUrl: '/media/pins/pin3_nadia.mp3',
    avatarUrl: '/images/avatars/nadia.png',
    text: 'Overhead aspiration pulls ~500 Pa upward through the perforated deck, fluidizing lighter wheat kernels.',
  },
  {
    id: 'pin-4',
    pin: 4,
    title: 'Cleaned Product Flow',
    speakerKey: 'thabo',
    speakerName: 'Thabo Maizewell',
    role: 'Lead Instructor',
    startSec: 54,
    endSec: 72,
    durationSec: 18,
    audioUrl: '/media/pins/pin4_thabo.mp3',
    avatarUrl: '/images/avatars/thabo.png',
    text: 'Fluidized wheat kernels float downhill to the lower-left clean wheat discharge chute.',
  },
  {
    id: 'pin-5',
    pin: 5,
    title: 'High-Density Matter Discharge',
    speakerKey: 'aisha',
    speakerName: 'Aisha Wheatley',
    role: 'QA Specialist',
    startSec: 72,
    endSec: 90,
    durationSec: 18,
    audioUrl: '/media/pins/pin5_aisha.mp3',
    avatarUrl: '/images/avatars/aisha.png',
    text: 'Heavy stones, glass, and metal walk uphill to the upper-right stone trap, protecting First Break rolls.',
  },
];

const HOTSPOT_COORDS: Record<number, { x: number; y: number }> = {
  1: { x: 28, y: 20 },
  2: { x: 52, y: 55 },
  3: { x: 50, y: 26 },
  4: { x: 20, y: 70 },
  5: { x: 80, y: 46 },
};

const EXPLODED_ASSEMBLIES = [
  {
    id: 'hood',
    step: 'Assembly 1',
    name: 'Aspiration Hood & Feed Hopper',
    spec: '500 Pa static suction · Adjustable pirate-air feed plate (Pin 1 & Pin 3)',
    offsetY: '-translate-y-4',
  },
  {
    id: 'housing',
    step: 'Assembly 2',
    name: 'Upper Cutaway Housing',
    spec: 'Sealed dust-tight steel chamber with inspection glazing',
    offsetY: '-translate-y-1',
  },
  {
    id: 'deck',
    step: 'Assembly 3',
    name: 'Separating Screen Deck',
    spec: 'Inclined 5°–8° fine wire mesh over perforated sheet metal (Pin 2 & Pin 4)',
    offsetY: 'translate-y-1',
  },
  {
    id: 'base',
    step: 'Assembly 4',
    name: 'Base Frame & Twin Vibratory Motors',
    spec: '2 × 0.55 kW counter-rotating motors at 1,440 RPM + elastomer mounts (Pin 5)',
    offsetY: 'translate-y-4',
  },
];

export function DestonerInteractiveStage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>(DEFAULT_CHAPTERS);
  const [activePin, setActivePin] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [explodedView, setExplodedView] = useState(false);

  useEffect(() => {
    fetch('/media/explainer_chapters.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.chapters?.length) setChapters(data.chapters);
      })
      .catch(() => {});
  }, []);

  const currentChapter = chapters.find((c) => c.pin === activePin) || chapters[0];

  const jumpToPin = (pin: number) => {
    setActivePin(pin);
    setExplodedView(false);
    const target = chapters.find((c) => c.pin === pin);
    const v = videoRef.current;
    if (v && target) {
      v.currentTime = target.startSec;
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    const found = chapters.find((c) => t >= c.startSec && t < c.endSec);
    if (found && found.pin !== activePin) {
      setActivePin(found.pin);
    }
  };

  return (
    <section className="space-y-5">
      {/* Top Pin Jump Bar & Exploded View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8E1DB] pb-4">
        <div className="inline-flex flex-wrap rounded-xl bg-[#EDF2EE] p-1">
          {chapters.map((ch) => (
            <button
              key={ch.pin}
              onClick={() => jumpToPin(ch.pin)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                !explodedView && activePin === ch.pin
                  ? 'bg-white text-[#005A32] shadow-xs font-semibold'
                  : 'text-[#475A50] hover:text-[#0D1B14]'
              }`}
            >
              Pin {ch.pin}: {ch.title}
            </button>
          ))}
        </div>

        <button
          onClick={() => setExplodedView((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors duration-150 cursor-pointer ${
            explodedView
              ? 'border-[#005A32] bg-[#005A32] text-white'
              : 'border-[#D8E1DB] bg-white text-[#0D1B14] hover:bg-[#EDF2EE]'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>{explodedView ? 'Exit Exploded View' : 'Exploded View (4 Assemblies)'}</span>
        </button>
      </div>

      {!explodedView ? (
        /* 2-Minute Master Explainer Video + Clickable Hotspots 1-5 */
        <div className="space-y-4">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#D8E1DB] bg-[#0D1B14] shadow-sm">
            <video
              ref={videoRef}
              src="/media/dry_destoner_master_explainer.mp4"
              poster="/images/dry_destoner_hero.jpg"
              playsInline
              controls
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            />

            {/* Clickable Hotspots 1-5 overlaid cleanly */}
            {chapters.map((ch) => {
              const pos = HOTSPOT_COORDS[ch.pin];
              if (!pos) return null;
              const isSelected = activePin === ch.pin;
              return (
                <button
                  key={ch.pin}
                  onClick={() => jumpToPin(ch.pin)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  title={`Pin ${ch.pin}: ${ch.title} (${ch.speakerName})`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold shadow-lg transition-transform duration-150 hover:scale-110 cursor-pointer ${
                    isSelected
                      ? 'bg-[#005A32] text-white ring-4 ring-white/80 scale-110'
                      : 'bg-white/95 text-[#005A32] border-2 border-[#005A32]'
                  }`}
                >
                  {ch.pin}
                </button>
              );
            })}
          </div>

          {/* Active Avatar Instructor Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D8E1DB] bg-white p-5">
            <div className="flex items-center gap-4">
              <img
                src={currentChapter.avatarUrl}
                alt={currentChapter.speakerName}
                className="h-14 w-14 rounded-xl object-cover border border-[#D8E1DB]"
              />
              <div>
                <p className="text-xs font-semibold text-[#005A32]">
                  Pin {currentChapter.pin} · {currentChapter.speakerName} ({currentChapter.role})
                </p>
                <h3 className="text-base font-bold text-[#0D1B14]">{currentChapter.title}</h3>
                <p className="mt-0.5 max-w-2xl text-sm text-[#475A50]">{currentChapter.text}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="inline-flex items-center gap-2 rounded-xl bg-[#005A32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004626] transition-colors duration-150 cursor-pointer"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                onClick={() => jumpToPin(1)}
                className="rounded-xl border border-[#D8E1DB] p-2.5 text-[#475A50] hover:bg-[#EDF2EE] hover:text-[#0D1B14] cursor-pointer"
                title="Restart from Pin 1"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 4-Assembly Exploded View */
        <div className="grid gap-8 rounded-2xl border border-[#D8E1DB] bg-white p-6 lg:grid-cols-12">
          <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#D8E1DB] bg-[#F6F7F4]">
            <img
              src="/images/dry_destoner_hero.jpg"
              alt="Dry Destoner 4-Assembly Exploded Reference"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0D1B14]">
              Four mechanical sub-assemblies
            </h3>
            {EXPLODED_ASSEMBLIES.map((asm) => (
              <div
                key={asm.id}
                className={`rounded-xl border border-[#D8E1DB] bg-[#F6F7F4] p-4 transition-transform duration-300 ${asm.offsetY}`}
              >
                <p className="text-xs font-semibold text-[#005A32]">{asm.step}</p>
                <h4 className="mt-0.5 text-base font-bold text-[#0D1B14]">{asm.name}</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#475A50]">{asm.spec}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
