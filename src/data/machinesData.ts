export interface MachineCard {
  id: string;
  slug: string;
  name: string;
  moduleCode: string;
  reference: string;
  flowStep: string;
  grainType: 'Wheat' | 'White Maize' | 'Wheat & White Maize';
  summary: string;
  status: 'active' | 'coming_next';
  badgeTitle: string;
}

export interface FlowSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  machines: MachineCard[];
}

export interface PartPin {
  id: string;
  number: string;
  name: string;
  diagramRef: string;
  position: [number, number, number];
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  summary: string;
  engineeringNote: string;
  specBadge: string;
}

export interface MicroCallout {
  id: string;
  label: string;
  position: [number, number, number];
  metric: string;
  detail: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleProgress {
  completed: boolean;
  score: number;
  total: number;
  stars: number;
  badgeEarned: string;
  completedAt: string;
  studentName?: string;
}

const STORAGE_KEY = 'sagma_portal_progress_v1';

export function getAllProgress(): Record<string, ModuleProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveModuleProgress(machineId: string, progress: ModuleProgress): void {
  try {
    const current = getAllProgress();
    current[machineId] = progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
}

export const MILL_FLOW_SECTIONS: FlowSection[] = [
  {
    id: 'zone-1',
    number: '01',
    title: 'Section 1: Intake & Grain Cleaning',
    subtitle: 'Raw grain transfer galleries and screenroom density separation before conditioning.',
    machines: [
      {
        id: 'chain-conveyor-w4-dia71',
        slug: 'chain-conveyor-w4-dia71',
        name: 'En-Masse Chain Conveyor',
        moduleCode: 'Module W4',
        reference: 'Page 184 | Diagram 71',
        flowStep: 'Step 1.1',
        grainType: 'Wheat',
        summary: 'Horizontal Redler-type drag chain conveyor moving grain as a solid mass with minimal kernel breakage.',
        status: 'coming_next',
        badgeTitle: 'Intake Conveying Specialist',
      },
      {
        id: 'dry-destoner-w3-dia14',
        slug: 'dry-destoner-w3-dia14',
        name: 'Dry Destoner (Vibrostoner)',
        moduleCode: 'Module W3',
        reference: 'Page 35 | Diagram 14',
        flowStep: 'Step 1.2',
        grainType: 'Wheat',
        summary: 'Fluidized-bed vibrating dry destoner separating heavy stones, glass, and metal from wheat purely by density.',
        status: 'active',
        badgeTitle: 'Dry Destoner Specialist',
      },
      {
        id: 'stoner-w3-dia14',
        slug: 'stoner-w3-dia14',
        name: 'Grain Stoner / Density Separator',
        moduleCode: 'Module W3',
        reference: 'Page 35 | Diagram 14',
        flowStep: 'Step 1.3',
        grainType: 'Wheat',
        summary: 'Differential-aspiration grain stoner focused on vibrational throw angle and deck mesh sizing.',
        status: 'coming_next',
        badgeTitle: 'Density Separation Specialist',
      },
    ],
  },
  {
    id: 'zone-2',
    number: '02',
    title: 'Section 2: Vertical Transport & Conditioning',
    subtitle: 'Multi-floor vertical elevation moving cleaned White Maize and wheat between mill levels.',
    machines: [
      {
        id: 'bucket-elevator-m4-dia69a',
        slug: 'bucket-elevator-m4-dia69a',
        name: 'Centrifugal Bucket Elevator',
        moduleCode: 'Module M4',
        reference: 'Page 181 | Diagram 69a',
        flowStep: 'Step 2.1',
        grainType: 'White Maize',
        summary: 'Vertical belt-and-bucket spine elevating White Maize kernels and grits with anti-runback and ATEX relief.',
        status: 'coming_next',
        badgeTitle: 'Vertical Spine Specialist',
      },
    ],
  },
  {
    id: 'zone-3',
    number: '03',
    title: 'Section 3: Milling, Sifting & Dosing',
    subtitle: 'Controlled volumetric feed and horizontal stock transfer across break and reduction passages.',
    machines: [
      {
        id: 'screw-conveyor-w4-dia71',
        slug: 'screw-conveyor-w4-dia71',
        name: 'Worm / Screw Conveyor',
        moduleCode: 'Module W4',
        reference: 'Page 184 | Diagram 71',
        flowStep: 'Step 3.1',
        grainType: 'Wheat',
        summary: 'U-trough and tubular helicoid flighting for horizontal conveying, blending, and volumetric dosing.',
        status: 'coming_next',
        badgeTitle: 'Volumetric Dosing Specialist',
      },
    ],
  },
  {
    id: 'zone-4',
    number: '04',
    title: 'Section 4: Finished Product & Bagging Carousels',
    subtitle: 'Final meal weighers, high-speed bagging carousels, and palletizing lines ready for Phase 2 expansion.',
    machines: [
      {
        id: 'bagging-carousel-preview',
        slug: 'bagging-carousel-preview',
        name: 'Automated Bagging Carousel',
        moduleCode: 'Phase 2 Pipeline',
        reference: 'Packing House',
        flowStep: 'Step 4.1',
        grainType: 'Wheat & White Maize',
        summary: 'High-speed net weigher and multi-spout bagging carousel for 12.5 kg, 25 kg, and 50 kg mill sacks.',
        status: 'coming_next',
        badgeTitle: 'Packing Line Specialist',
      },
    ],
  },
];

export const DESTONER_PART_PINS: PartPin[] = [
  {
    id: 'pin-6',
    number: '6',
    name: 'Feed Inlet & Adjustable Feed Plate',
    diagramRef: 'Diagram 14 (Ref 6)',
    position: [-0.82, 1.88, 0.2],
    cameraTarget: [-0.82, 1.58, 0],
    cameraPosition: [-2.1, 2.25, 1.9],
    summary: 'Distributes incoming raw wheat evenly across the full deck width while maintaining a solid grain seal.',
    engineeringNote: 'The adjustable feed plate forces wheat to build up slightly at the inlet, preventing unwanted "pirate air" from leaking into the aspiration hood.',
    specBadge: 'Pirate Air Seal',
  },
  {
    id: 'pin-B',
    number: 'B',
    name: 'Preparation & Stratification Zone',
    diagramRef: 'Diagram 14 (Area B)',
    position: [-0.35, 1.06, 0.45],
    cameraTarget: [-0.35, 0.96, 0],
    cameraPosition: [-1.1, 1.65, 2.1],
    summary: 'Marshals the incoming wheat into a steady, uniform bed so air fluidization and density segregation begin immediately.',
    engineeringNote: 'Upward air velocity lifts lighter wheat kernels into a buoyant fluid bed while dense stones sink onto the wire mesh.',
    specBadge: 'Fluidized Bed',
  },
  {
    id: 'pin-deck',
    number: '3',
    name: 'Inclined Vibrating Perforated Deck',
    diagramRef: 'Fine Wire Mesh + Perforated Plate',
    position: [0.35, 1.04, 0.52],
    cameraTarget: [0.25, 0.95, 0],
    cameraPosition: [0.6, 1.55, 2.2],
    summary: 'Dual-layer inclined deck (5 deg to 8 deg) with fine wire mesh on top and perforated sheet metal underneath.',
    engineeringNote: 'Completely enclosed except for the perforated underside so all aspiration air passes strictly upward through the grain layer.',
    specBadge: '5 deg - 8 deg Slope',
  },
  {
    id: 'pin-hood',
    number: '4',
    name: 'Aspiration Hood & Exhaust Collar',
    diagramRef: 'Overhead Suction Plenum',
    position: [0.1, 2.15, 0.1],
    cameraTarget: [0.1, 1.65, 0],
    cameraPosition: [0.8, 2.4, 2.4],
    summary: 'Draws 90 to 120 m3/min of controlled suction air upward through the stoning deck to stratify grain by specific gravity.',
    engineeringNote: 'Static pressure drop is maintained between 450 and 550 Pa; too much air carries wheat into the exhaust, too little lets stones slide down.',
    specBadge: '90 - 120 m3/min',
  },
  {
    id: 'pin-7',
    number: '7',
    name: 'Clean Wheat Discharge Outlet',
    diagramRef: 'Diagram 14 (Ref 7)',
    position: [-1.32, 0.58, 0.25],
    cameraTarget: [-1.25, 0.56, 0],
    cameraPosition: [-2.45, 1.15, 1.75],
    summary: 'Lower-end discharge spout where buoyant, fluidized wheat kernels glide down-slope out of the destoner.',
    engineeringNote: 'Because floating wheat has minimal direct contact with the oscillating mesh, gravity pulls it down the reverse incline to Outlet 7.',
    specBadge: 'Clean Grain Out',
  },
  {
    id: 'pin-9',
    number: '9',
    name: 'Stone Trap & Heavy Fraction Receptacle',
    diagramRef: 'Diagram 14 (Ref 9)',
    position: [1.3, 0.98, 0.18],
    cameraTarget: [1.26, 0.94, 0],
    cameraPosition: [2.4, 1.45, 1.7],
    summary: 'Upper-end discharge box where heavy stones, glass, and metal fragments tail over after climbing the inclined deck.',
    engineeringNote: 'Fitted with a counter-weighted airlock flap to discharge stones without allowing pirate air to short-circuit the final separation zone.',
    specBadge: '>99.5% Removal',
  },
  {
    id: 'pin-motor',
    number: '5',
    name: 'Twin Eccentric Vibro-Motors',
    diagramRef: 'Counter-Rotating Drive Units',
    position: [0.05, 0.72, 0.9],
    cameraTarget: [0.05, 0.72, 0.65],
    cameraPosition: [0.55, 1.05, 2.25],
    summary: 'Pair of 0.55 kW out-of-balance motors running at 1,440 RPM (50 Hz SA grid) generating linear reciprocating throw.',
    engineeringNote: 'Counter-rotation cancels side-to-side forces and focuses pure linear throw up the deck slope to drive stones toward Trap 9.',
    specBadge: '2 x 0.55 kW | 50 Hz',
  },
];

export const DESTONER_MICRO_CALLOUTS: MicroCallout[] = [
  {
    id: 'air-strat',
    label: 'Air Stratification',
    position: [-0.15, 1.48, -0.68],
    metric: '500 Pa Static Suction',
    detail: 'Upward airflow lifts lighter wheat (0.78 g/cm3) while dense stones (2.5+ g/cm3) remain pinned to the mesh.',
  },
  {
    id: 'deck-inc',
    label: 'Deck Inclination',
    position: [0.75, 1.28, -0.65],
    metric: '5 deg to 8 deg Adjustable',
    detail: 'Steeper angles speed up clean wheat discharge; shallower angles increase stone retention time for high-impurity loads.',
  },
  {
    id: 'ecc-throw',
    label: 'Eccentric Throw',
    position: [0.65, 0.45, 0.85],
    metric: '1,440 RPM Linear Stroke',
    detail: 'Twin counter-rotating vibro-motors propel heavy particles in contact with the wire mesh uphill against gravity.',
  },
  {
    id: 'dens-sep',
    label: 'Density Separation',
    position: [-0.95, 0.88, -0.68],
    metric: '10 to 15 t/h Wheat',
    detail: 'Separates same-size stones, glass, and metal that pass straight through standard screenroom sieves.',
  },
];

export const DESTONER_TALKING_POINTS: string[] = [
  'Density-Based Separation: Removes stones, glass, and metal of the exact same size as wheat kernels using specific gravity differences.',
  'Pirate Air Seal: Incoming wheat builds up against the adjustable feed plate at Inlet 6 to block unwanted pirate air.',
  'Upward Air Fluidization: Controlled suction through the fine wire mesh and perforated deck lifts lighter wheat kernels into a floating fluid bed.',
  'Opposite-Direction Flow: Twin eccentric vibro-motors throw heavy stones up the inclined deck into Stone Trap 9, while floating wheat glides down-slope to Clean Outlet 7.',
  'Roller Protection: Effective destoning in the screenroom prevents sparks, dust explosions, and costly flute damage on First Break roller mills.',
];

export const DESTONER_AVATAR_SCRIPT =
  'Welcome to the SAGMA Cleaning House, Flow Zone 1. Today we are exploring the Dry Destoner, also called the Vibrostoner, from Wheat Milling Module 3, Page 35, Diagram 14. Standard sieves separate impurities by size, but stones, glass, and metal fragments often share the exact same dimensions as a wheat kernel. If even one stone reaches the First Break roller mill, it can chip the fluted rolls or strike a spark inside a dusty casing. The dry destoner solves this by separating purely on density. Switch on X-Ray Cutaway mode and follow the grain flow. Wheat enters at Feed Inlet 6 and builds up against an adjustable feed plate, creating an airtight seal that prevents pirate air from disrupting our suction. The grain then spreads evenly across Preparation Area B on an inclined vibrating deck made of fine wire mesh over perforated sheet metal. The overhead aspiration hood draws a carefully balanced stream of air upward through the deck. This upward airflow fluidizes the lighter wheat kernels so they lose contact with the mesh and glide down the slope toward Clean Wheat Outlet 7. Meanwhile, heavier stones sink through the bed, stay in direct contact with the oscillating mesh, and are thrown uphill by the twin eccentric vibro-motors until they tail over into Stone Trap 9. Click the numbered pins to zoom into each component, then test your knowledge with the five-question quiz to earn your Dry Destoner Specialist badge.';

export const DESTONER_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Why is a Dry Destoner required in the cleaning house if wheat has already passed through standard size-grading sieves?',
    options: [
      'To polish the outer bran layer before conditioning',
      'To remove stones, glass, and metal that have the exact same size as wheat kernels using density differences',
      'To dry high-moisture wheat down to 12% moisture',
      'To crack whole wheat into coarse semolina before First Break',
    ],
    correctIndex: 1,
    explanation: 'Stones, glass, and metal fragments often match the dimensions of wheat kernels; the dry destoner separates them strictly by specific gravity.',
  },
  {
    id: 2,
    question: 'In SAGMA Diagram 14, why does incoming wheat build up against the adjustable feed plate at Inlet (6)?',
    options: [
      'To crush clods of earth before they reach the mesh',
      'To create a grain seal that prevents "pirate air" from entering the aspiration chamber',
      'To slow the vibro-motors down during startup',
      'To magnetize ferrous metal particles',
    ],
    correctIndex: 1,
    explanation: 'Maintaining a steady grain head against the adjustable feed plate seals Inlet 6 so pirate air cannot short-circuit the upward deck suction.',
  },
  {
    id: 3,
    question: 'During normal operation, which direction do the fluidized wheat kernels and the heavy stones travel on the inclined vibrating deck?',
    options: [
      'Both wheat and stones travel downhill to Outlet 7',
      'Wheat climbs uphill to Trap 9, while stones slide downhill to Outlet 7',
      'Fluidized wheat floats downhill to Outlet 7, while heavy stones climb uphill to Stone Trap 9',
      'Wheat exits through the top exhaust hood, while stones fall through the wire mesh',
    ],
    correctIndex: 2,
    explanation: 'Upward air fluidizes lighter wheat so it glides down the reverse incline to Outlet 7, while dense stones stay in contact with the oscillating deck and are thrown uphill to Stone Trap 9.',
  },
  {
    id: 4,
    question: 'What is the construction of the stoning deck described in SAGMA Wheat Milling Module 3, Page 35?',
    options: [
      'Solid smooth stainless steel with no air passages',
      'Fine wire mesh on the upper surface and perforated sheet metal on the underside',
      'Rubber conveyor belting with steel cleats',
      'Cast-iron fluted rollers rotating at differential speeds',
    ],
    correctIndex: 1,
    explanation: 'The stoning deck combines fine wire mesh on top with perforated sheet metal underneath to allow uniform upward air transit while supporting the grain bed.',
  },
  {
    id: 5,
    question: 'What is the primary operational risk if a stone bypasses the Dry Destoner and reaches the First Break roller mill?',
    options: [
      'Increased flour extraction yield',
      'Chipped roll flutes and potential spark ignition inside a dusty mill casing',
      'Lower electrical power consumption on the roller mill',
      'Improved starch damage levels in the finished flour',
    ],
    correctIndex: 1,
    explanation: 'Stones striking high-speed steel break rolls can severely chip the flutes and generate sparks capable of igniting flour dust.',
  },
];
