import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Wind, X } from 'lucide-react';
import { DESTONER_PART_PINS, type PartPin } from '../data/machinesData';

// Pin coordinates mapped cleanly onto the 16:9 photorealistic studio cutaway render
const PIN_COORDS: Record<string, { x: number; y: number }> = {
  'pin-6': { x: 28, y: 24 },
  'pin-B': { x: 40, y: 49 },
  'pin-deck': { x: 54, y: 52 },
  'pin-hood': { x: 51, y: 20 },
  'pin-7': { x: 18, y: 69 },
  'pin-9': { x: 80, y: 53 },
  'pin-motor': { x: 50, y: 74 },
};

const STORY_STEPS = [
  { id: 'overview', label: 'Full machine', pinId: null },
  { id: 'feed', label: '1. Feed seal', pinId: 'pin-6' },
  { id: 'fluidize', label: '2. Air fluidization', pinId: 'pin-B' },
  { id: 'wheat', label: '3. Clean wheat', pinId: 'pin-7' },
  { id: 'stones', label: '4. Stone trap', pinId: 'pin-9' },
];

export function DestonerViewer3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activePin, setActivePin] = useState<PartPin | null>(null);
  const [flowRunning, setFlowRunning] = useState(true);
  const [airflowPa, setAirflowPa] = useState(500);

  // Live visual storytelling physics overlay (fluidized golden wheat down-slope vs. heavy stones up-slope + upward air)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const wheat = Array.from({ length: 44 }, (_, i) => ({
      u: i / 44,
      lane: (Math.random() - 0.5) * 26,
      speed: 0.0028 + Math.random() * 0.0014,
    }));
    const stones = Array.from({ length: 16 }, (_, i) => ({
      u: i / 16,
      lane: (Math.random() - 0.5) * 18,
      speed: 0.0016 + Math.random() * 0.0008,
    }));
    const airLines = Array.from({ length: 14 }, (_, i) => ({
      xFrac: 0.3 + (i / 14) * 0.42,
      u: Math.random(),
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const airFactor = airflowPa / 500;

      // Upward aspiration airflow streams
      ctx.strokeStyle = 'rgba(0, 90, 50, 0.24)';
      ctx.lineWidth = 1.6;
      airLines.forEach((a) => {
        if (flowRunning) a.u = (a.u + 0.009 * airFactor) % 1;
        const x = w * a.xFrac;
        const yBottom = h * 0.62 - a.u * h * 0.34;
        ctx.beginPath();
        ctx.moveTo(x, yBottom);
        ctx.lineTo(x, yBottom - 22);
        ctx.stroke();
      });

      // Fluidized golden wheat gliding DOWN-SLOPE (from center-right to left Outlet 7)
      wheat.forEach((p) => {
        if (flowRunning) p.u = (p.u + p.speed * airFactor) % 1;
        const x = w * (0.64 - p.u * 0.44);
        const deckY = h * (0.48 + p.u * 0.14);
        const hover = Math.sin(p.u * 24) * 4 * airFactor;
        ctx.fillStyle = '#D99B26';
        ctx.beginPath();
        ctx.ellipse(x, deckY - 8 + p.lane * 0.25 + hover, 4.5, 2.6, -0.25, 0, Math.PI * 2);
        ctx.fill();
      });

      // Heavy dark stones climbing UP-SLOPE (from feed zone to right Stone Trap 9)
      stones.forEach((s) => {
        if (flowRunning) s.u = (s.u + s.speed) % 1;
        const x = w * (0.34 + s.u * 0.45);
        const deckY = h * (0.58 - s.u * 0.07);
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(x, deckY + s.lane * 0.2, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [flowRunning, airflowPa]);

  const activeCoord = activePin ? PIN_COORDS[activePin.id] : null;
  const stageTransform = activeCoord
    ? `scale(1.65) translate(${50 - activeCoord.x}%, ${50 - activeCoord.y}%)`
    : 'scale(1) translate(0%, 0%)';

  return (
    <section className="space-y-4">
      {/* Guided Visual Storytelling Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8E1DB] pb-4">
        <div className="inline-flex flex-wrap rounded-xl bg-[#EDF2EE] p-1">
          {STORY_STEPS.map((step) => {
            const isCurrent =
              (step.pinId === null && !activePin) || activePin?.id === step.pinId;
            return (
              <button
                key={step.id}
                onClick={() => {
                  if (!step.pinId) {
                    setActivePin(null);
                  } else {
                    const found = DESTONER_PART_PINS.find((p) => p.id === step.pinId) || null;
                    setActivePin(found);
                  }
                }}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  isCurrent
                    ? 'bg-white text-[#005A32] shadow-sm font-semibold'
                    : 'text-[#475A50] hover:text-[#0D1B14]'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2.5 text-sm text-[#475A50]">
            <Wind className="h-4 w-4 text-[#005A32]" />
            <span>Suction {airflowPa} Pa</span>
            <input
              type="range"
              min={380}
              max={620}
              step={10}
              value={airflowPa}
              onChange={(e) => setAirflowPa(Number(e.target.value))}
              className="w-24 accent-[#005A32] cursor-pointer"
            />
          </label>

          <button
            onClick={() => setFlowRunning((v) => !v)}
            className="rounded-lg border border-[#D8E1DB] bg-white px-3.5 py-2 text-sm font-medium text-[#0D1B14] hover:bg-[#EDF2EE] transition-colors duration-150 cursor-pointer"
          >
            {flowRunning ? 'Pause flow' : 'Resume flow'}
          </button>

          {activePin && (
            <button
              onClick={() => setActivePin(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E1DB] bg-white px-3.5 py-2 text-sm font-medium text-[#0D1B14] hover:bg-[#EDF2EE] transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset view</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Photorealistic Cutaway Storytelling Stage */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#D8E1DB] bg-[#F4F6F3] shadow-sm">
        <div
          className="relative h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: stageTransform }}
        >
          <img
            src="/images/destoner_cutaway_hero.png"
            alt="Buhler MTSD Dry Destoner industrial cutaway"
            className="h-full w-full object-cover"
          />

          {/* Live Particle & Airflow Physics Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Clickable Numbered SAGMA Diagram 14 Pins */}
          {DESTONER_PART_PINS.map((pin) => {
            const coord = PIN_COORDS[pin.id];
            if (!coord) return null;
            const isSelected = activePin?.id === pin.id;
            return (
              <button
                key={pin.id}
                onClick={() => setActivePin(isSelected ? null : pin)}
                style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                title={pin.name}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-md transition-transform duration-150 hover:scale-110 cursor-pointer ${
                  isSelected
                    ? 'bg-[#005A32] text-white ring-4 ring-[#005A32]/30 scale-110'
                    : 'bg-white text-[#005A32] border-2 border-[#005A32]'
                }`}
              >
                {pin.number}
              </button>
            );
          })}
        </div>

        {/* Clean Flow Legend */}
        <div className="pointer-events-none absolute bottom-4 left-4 hidden sm:flex items-center gap-5 rounded-xl border border-[#D8E1DB] bg-white/92 px-4 py-2 text-xs font-medium text-[#0D1B14] backdrop-blur-sm">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D99B26]" />
            Fluidized wheat (down-slope to Outlet 7)
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1E293B]" />
            Heavy stones (up-slope to Trap 9)
          </span>
        </div>

        {/* Active Part Engineering Drawer */}
        {activePin && (
          <div className="absolute bottom-4 right-4 z-20 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#D8E1DB] bg-white/96 p-5 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#005A32]">
                  Pin {activePin.number} · {activePin.diagramRef}
                </p>
                <h3 className="mt-1 text-base font-bold text-[#0D1B14]">{activePin.name}</h3>
              </div>
              <button
                onClick={() => setActivePin(null)}
                className="rounded-lg p-1 text-[#475A50] hover:bg-[#EDF2EE] hover:text-[#0D1B14] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#0D1B14]">{activePin.summary}</p>
            <p className="mt-2.5 border-t border-[#D8E1DB] pt-2.5 text-xs leading-relaxed text-[#475A50]">
              <strong className="text-[#0D1B14]">Engineering note: </strong>
              {activePin.engineeringNote}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
