import { DESTONER_TALKING_POINTS } from '../data/machinesData';

const AVATAR_ROSTER = [
  {
    name: 'Thabo Maizewell',
    role: 'Lead Instructor (SA Male)',
    pin: 'Pin 4: Cleaned Product Flow',
    img: '/images/avatars/thabo.png',
  },
  {
    name: 'Aisha Wheatley',
    role: 'QA Specialist (SA Female)',
    pin: 'Pin 1 & Pin 5: Inlet & Stone Trap',
    img: '/images/avatars/aisha.png',
  },
  {
    name: 'Caleb Millstone',
    role: 'Milling Engineer (SA Male)',
    pin: 'Pin 2: Screen & Vibratory Drive',
    img: '/images/avatars/caleb.png',
  },
  {
    name: 'Nadia Branwell',
    role: 'Science Instructor (SA Female)',
    pin: 'Pin 3: Upward Air Stream',
    img: '/images/avatars/nadia.png',
  },
];

export function AvatarGuidePanel() {
  return (
    <section className="grid gap-10 border-t border-[#D8E1DB] pt-10 lg:grid-cols-12">
      {/* 5 Core Engineering Talking Points */}
      <div className="lg:col-span-7 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#0D1B14]">
          Five key principles to master
        </h2>

        <ol className="space-y-4">
          {DESTONER_TALKING_POINTS.map((point, idx) => {
            const [title, ...rest] = point.split(':');
            return (
              <li
                key={idx}
                className="flex items-start gap-3.5 border-b border-[#D8E1DB]/70 pb-4 last:border-b-0"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF2EE] text-xs font-bold text-[#005A32]">
                  {idx + 1}
                </span>
                <p className="text-base leading-relaxed text-[#475A50]">
                  <strong className="font-semibold text-[#0D1B14]">{title}:</strong>
                  {rest.join(':')}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Locked 4-Avatar SAGMA Instructor Team */}
      <div className="lg:col-span-5 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#0D1B14]">
          Your SAGMA instructors
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {AVATAR_ROSTER.map((av) => (
            <div
              key={av.name}
              className="flex items-center gap-3.5 rounded-xl border border-[#D8E1DB] bg-white p-3.5"
            >
              <img
                src={av.img}
                alt={av.name}
                className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[#D8E1DB]"
              />
              <div>
                <h3 className="text-sm font-bold text-[#0D1B14]">{av.name}</h3>
                <p className="text-xs text-[#475A50]">{av.role}</p>
                <p className="text-xs font-medium text-[#005A32]">{av.pin}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
