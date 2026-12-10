import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Star,
  Volume2,
  VolumeX,
  Wind,
  X,
  XCircle,
} from 'lucide-react';
import { saveModuleProgress } from '../data/machinesData';

type ProductType = 'wheat' | 'white_maize';
type SimSpeed = 1 | 0.25 | 0;

interface PinConfig {
  id: number;
  title: string;
  shortLabel: string;
  assembly: 'hood' | 'deck' | 'base';
  localAnchor: [number, number, number];
  camOffset: [number, number, number];
  instructorName: string;
  instructorRole: string;
  avatarUrl: string;
  audioUrl: string;
  transcript: string;
}

interface QuizItem {
  id: number;
  pinRef: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const PINS: PinConfig[] = [
  {
    id: 1,
    title: 'Product Inlet & Adjustable Feed Plate',
    shortLabel: 'Product Inlet',
    assembly: 'hood',
    localAnchor: [0.55, 2.94, 0.25],
    camOffset: [1.4, 3.6, 3.6],
    instructorName: 'Aisha Wheatley',
    instructorRole: 'QA Specialist | SA Female',
    avatarUrl: '/images/avatars/aisha.png',
    audioUrl: '/audio/01_aisha_inlet.mp3',
    transcript:
      'Number one is the Product Inlet at the top of the unit. Raw wheat and heavy impurities build up against an adjustable feed plate, forming a grain seal that blocks pirate air from entering the chamber. A steady, full-width feed curtain is essential. If air channels through bare spots, separation efficiency drops immediately.',
  },
  {
    id: 2,
    title: 'Separating Screen & Eccentric Vibratory Drive',
    shortLabel: 'Separating Screen',
    assembly: 'deck',
    localAnchor: [0.1, 1.52, 0.68],
    camOffset: [0.2, 2.1, 3.8],
    instructorName: 'Caleb Millstone',
    instructorRole: 'Milling Engineer | SA Male',
    avatarUrl: '/images/avatars/caleb.png',
    audioUrl: '/audio/02_caleb_screen.mp3',
    transcript:
      'Number two is the inclined Separating Screen and eccentric vibratory drive. Built with fine woven wire mesh on top and perforated sheet metal underneath, this deck oscillates on steel coil springs via twin eccentric motors at fourteen hundred and forty RPM. Its upward throwing motion grips dense stones and walks them uphill.',
  },
  {
    id: 3,
    title: 'Upward Air Stream & Fluidized Air Cushion',
    shortLabel: 'Upward Air Stream',
    assembly: 'hood',
    localAnchor: [-0.95, 2.55, 0.3],
    camOffset: [-2.1, 3.2, 3.8],
    instructorName: 'Nadia Branwell',
    instructorRole: 'Science Instructor | SA Female',
    avatarUrl: '/images/avatars/nadia.png',
    audioUrl: '/audio/03_nadia_airstream.mp3',
    transcript:
      'Number three is the Upward Air Stream and fluidized air cushion. Overhead aspiration creates around five hundred Pascals of negative pressure across the deck, drawing air uniformly upward through the perforated mesh. Lighter grain kernels lift into buoyant suspension, while dense stones remain too heavy to float.',
  },
  {
    id: 4,
    title: 'Cleaned Product Flow',
    shortLabel: 'Cleaned Product',
    assembly: 'base',
    localAnchor: [-1.78, 0.86, 0.3],
    camOffset: [-3.4, 1.8, 3.2],
    instructorName: 'Thabo Maizewell',
    instructorRole: 'Lead Instructor | SA Male',
    avatarUrl: '/images/avatars/thabo.png',
    audioUrl: '/audio/04_thabo_cleanflow.mp3',
    transcript:
      'Number four shows the Cleaned Product Flow. Because the fluidized white maize kernels float on the air cushion without touching the vibrating mesh, gravity pulls the clean layer smoothly downhill, gliding right over the heavy stones below, into the lower-left discharge chute, safe for the First Break roller mills.',
  },
  {
    id: 5,
    title: 'High-Density Matter Discharge',
    shortLabel: 'Stone Discharge',
    assembly: 'base',
    localAnchor: [1.88, 1.48, 0.2],
    camOffset: [3.4, 2.2, 3.2],
    instructorName: 'Aisha Wheatley',
    instructorRole: 'QA Specialist | SA Female',
    avatarUrl: '/images/avatars/aisha.png',
    audioUrl: '/audio/05_aisha_rejects.mp3',
    transcript:
      'And number five is the High-Density Matter Discharge at the upper right. Stones, glass, and non-ferrous metals sink through the air cushion, stay gripped to the oscillating wire mesh, and climb uphill into the stone trap, protecting your roll flutes from chipping and preventing dust-spark fire hazards.',
  },
];

const QUIZ_QUESTIONS: QuizItem[] = [
  {
    id: 1,
    pinRef: 1,
    question: 'Why is a Dry Destoner required after standard size-grading sieves?',
    options: [
      'To polish the outer bran layer before conditioning',
      'It separates same-size stones, glass, and metal purely by density / specific gravity',
      'To reduce grain moisture content by 4%',
      'To crack whole kernels into coarse semolina',
    ],
    correctIndex: 1,
    explanation:
      'Stones, glass, and metal fragments frequently match the exact dimensions of wheat or White Maize kernels, so size sieves cannot remove them; the Dry Destoner separates strictly by specific gravity.',
  },
  {
    id: 2,
    pinRef: 1,
    question: 'Why does wheat build up against the adjustable feed plate at Inlet 1?',
    options: [
      'To slow down the eccentric vibratory motors',
      'To crush clods of earth before screening',
      'It creates a grain seal to prevent pirate air from entering the aspiration chamber',
      'To magnetize ferrous metal fragments',
    ],
    correctIndex: 2,
    explanation:
      'A steady grain head against the adjustable feed plate blocks unwanted pirate air from short-circuiting the upward suction across the separating deck.',
  },
  {
    id: 3,
    pinRef: 4,
    question: 'Which direction do fluidized wheat kernels vs. heavy stones travel on the inclined deck?',
    options: [
      'Fluidized wheat floats downhill to the lower-left outlet; heavy stones climb uphill to the upper-right stone trap',
      'Both wheat and stones travel downhill together',
      'Wheat climbs uphill while stones slide downhill',
      'Wheat exits through the top exhaust duct while stones fall through the mesh',
    ],
    correctIndex: 0,
    explanation:
      'Upward suction fluidizes lighter grain so gravity pulls it downhill (-X) to Clean Outlet 4, while dense stones stay gripped to the oscillating mesh and walk uphill (+X) to Stone Trap 5.',
  },
  {
    id: 4,
    pinRef: 2,
    question: 'What is the dual-layer construction of the stoning deck?',
    options: [
      'Solid smooth steel plate with no perforations',
      'Fine woven wire mesh on top with perforated sheet metal underneath',
      'Rubber belting fitted with steel flights',
      'Twin fluted cast-iron rollers',
    ],
    correctIndex: 1,
    explanation:
      'Fine woven wire mesh on top grips heavy stones while perforated sheet metal underneath ensures uniform upward air transit.',
  },
  {
    id: 5,
    pinRef: 5,
    question: 'What happens if a stone bypasses the destoner and hits the First Break roller mill?',
    options: [
      'Higher flour extraction yield',
      'Lower electrical current draw on the main drive',
      'It chips the steel roll flutes and can strike a spark inside a dusty casing, creating a fire/explosion hazard',
      'Improved starch damage uniformity',
    ],
    correctIndex: 2,
    explanation:
      'High-speed steel break rolls are severely chipped by stones, and metal-on-stone impact sparks inside dusty mill casings pose a major explosion hazard.',
  },
];

function createBrushedStainlessBump(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createHelicalSpring(radius: number, height: number, turns: number): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = turns * 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, 0.016, 8, false);
}

function createWireMeshTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c9d1cc';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#6c7a72';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  return tex;
}

function createPerforatedTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#adb7b1';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#334039';
  for (let y = 8; y < 256; y += 16) {
    for (let x = 8; x < 256; x += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

const DEFAULT_CAM_POS: [number, number, number] = [-2.35, 2.9, 8.25];
const DEFAULT_CAM_TARGET: [number, number, number] = [0.05, 1.55, 0];

interface DryDestoner3DModuleProps {
  onQuizCompleted?: () => void;
}

export function DryDestoner3DModule({ onQuizCompleted }: DryDestoner3DModuleProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Operator & Simulation State
  const [suctionPa, setSuctionPa] = useState<number>(500);
  const [deckAngleDeg, setDeckAngleDeg] = useState<number>(7);
  const [product, setProduct] = useState<ProductType>('white_maize');
  const [explodedPct, setExplodedPct] = useState<number>(0);
  const [showAirflow, setShowAirflow] = useState<boolean>(true);
  const [xrayHousing, setXrayHousing] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<SimSpeed>(1);
  const [muted, setMuted] = useState<boolean>(false);

  // Pin, Instructor Audio & Guided Tour State
  const [activePinId, setActivePinId] = useState<number | null>(null);
  const [pinScreenPos, setPinScreenPos] = useState<Record<number, { x: number; y: number; visible: boolean }>>({});
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [tourActive, setTourActive] = useState<boolean>(false);
  const tourTimerRef = useRef<number | null>(null);

  // Drawers & Modals
  const [specsOpen, setSpecsOpen] = useState<boolean>(false);
  const [quizOpen, setQuizOpen] = useState<boolean>(false);
  const [quizTab, setQuizTab] = useState<number | 'results'>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // Live refs synced into Three.js animation loop
  const stateRef = useRef({
    suctionPa: 500,
    deckAngleDeg: 7,
    product: 'white_maize' as ProductType,
    explodedPct: 0,
    showAirflow: true,
    xrayHousing: false,
    simSpeed: 1 as SimSpeed,
  });

  useEffect(() => {
    stateRef.current = {
      suctionPa,
      deckAngleDeg,
      product,
      explodedPct,
      showAirflow,
      xrayHousing,
      simSpeed,
    };
  }, [suctionPa, deckAngleDeg, product, explodedPct, showAirflow, xrayHousing, simSpeed]);

  // Camera glide target ref
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...DEFAULT_CAM_POS),
    target: new THREE.Vector3(...DEFAULT_CAM_TARGET),
    active: false,
  });

  const focusPin = useCallback(
    (pinId: number, autoPlayAudio = true) => {
      const pin = PINS.find((p) => p.id === pinId);
      if (!pin) return;
      setActivePinId(pinId);

      const ex = stateRef.current.explodedPct / 100;
      const yShift = pin.assembly === 'hood' ? 2.2 * ex : pin.assembly === 'deck' ? 0.4 * ex : 0;

      cameraGoalRef.current = {
        pos: new THREE.Vector3(pin.camOffset[0], pin.camOffset[1] + yShift, pin.camOffset[2]),
        target: new THREE.Vector3(pin.localAnchor[0], pin.localAnchor[1] + yShift, pin.localAnchor[2]),
        active: true,
      };

      const audio = audioRef.current;
      if (audio) {
        audio.src = pin.audioUrl;
        audio.load();
        setAudioProgress(0);
        if (autoPlayAudio && !muted) {
          audio.play().then(() => setIsAudioPlaying(true)).catch(() => setIsAudioPlaying(false));
        } else {
          setIsAudioPlaying(false);
        }
      }
    },
    [muted]
  );

  const resetCamera = useCallback(() => {
    setActivePinId(null);
    setTourActive(false);
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...DEFAULT_CAM_POS),
      target: new THREE.Vector3(...DEFAULT_CAM_TARGET),
      active: true,
    };
  }, []);

  // Guided Tour auto-advance 1.5s after each ElevenLabs MP3 finishes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      if (audio.duration > 0) setAudioProgress((audio.currentTime / audio.duration) * 100);
    };
    const onLoaded = () => setAudioDuration(audio.duration || 0);
    const onEnded = () => {
      setIsAudioPlaying(false);
      setAudioProgress(100);
      if (tourActive && activePinId !== null) {
        if (activePinId < 5) {
          tourTimerRef.current = window.setTimeout(() => {
            focusPin(activePinId + 1, true);
          }, 1500);
        } else {
          setTourActive(false);
        }
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('ended', onEnded);
    };
  }, [tourActive, activePinId, focusPin]);

  const startGuidedTour = () => {
    setQuizOpen(false);
    setSpecsOpen(false);
    setTourActive(true);
    focusPin(1, true);
  };

  const stopGuidedTour = () => {
    setTourActive(false);
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    }
  };

  // Three.js PBR Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isDarkInit = document.documentElement.classList.contains('dark');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDarkInit ? '#0E1713' : '#F6F7F4');

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      60
    );
    camera.position.set(...DEFAULT_CAM_POS);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.minDistance = 2.4;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.addEventListener('start', () => {
      cameraGoalRef.current.active = false;
    });

    // 3-Point Studio Lighting & Architectural Floor
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8e0dc, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdceeff, 1.0);
    fillLight.position.set(-6, 4, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.7);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    const floorMat = new THREE.MeshStandardMaterial({
      color: isDarkInit ? '#121E19' : '#ECEFEA',
      roughness: 0.92,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(18, 36, '#D4DDD7', '#E3EAE5');
    grid.position.y = 0.002;
    scene.add(grid);

    const onThemeChange = (e: Event) => {
      const isDark = (e as CustomEvent<{ dark: boolean }>).detail?.dark;
      scene.background = new THREE.Color(isDark ? '#0E1713' : '#F6F7F4');
      floorMat.color.set(isDark ? '#121E19' : '#ECEFEA');
    };
    window.addEventListener('sagma-theme-change', onThemeChange);

    // Studio PBR Materials
    const brushedBump = createBrushedStainlessBump();
    const wireTex = createWireMeshTexture();
    const perfTex = createPerforatedTexture();

    const matEmerald = new THREE.MeshStandardMaterial({
      color: 0x005a32,
      metalness: 0.18,
      roughness: 0.42,
    });
    const matEmeraldHousing = new THREE.MeshStandardMaterial({
      color: 0x005a32,
      metalness: 0.18,
      roughness: 0.42,
      transparent: false,
      opacity: 1.0,
    });
    const matStainless = new THREE.MeshStandardMaterial({
      color: 0xd4dde3,
      metalness: 0.85,
      roughness: 0.24,
      bumpMap: brushedBump,
      bumpScale: 0.008,
    });
    const matDarkIron = new THREE.MeshStandardMaterial({ color: 0x262c29, metalness: 0.65, roughness: 0.45 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x161918, metalness: 0.05, roughness: 0.88 });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0xeaf6fb,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      metalness: 0.05,
    });
    const matWireMesh = new THREE.MeshStandardMaterial({
      map: wireTex,
      metalness: 0.78,
      roughness: 0.34,
    });
    const matPerfSheet = new THREE.MeshStandardMaterial({
      map: perfTex,
      metalness: 0.76,
      roughness: 0.36,
    });

    const addBox = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      rz = 0
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.z = rz;
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // =====================================================
    // ASSEMBLY 1: assembly_base_drives (grounded at 0Y)
    // =====================================================
    const assemblyBase = new THREE.Group();
    assemblyBase.name = 'assembly_base_drives';
    scene.add(assemblyBase);

    // 4 bolted floor plates + vertical emerald legs (left height 0.44, right elevated portal height 0.88)
    [
      [-1.42, 0.72, 0.44],
      [-1.42, -0.72, 0.44],
      [1.42, 0.72, 0.88],
      [1.42, -0.72, 0.88],
    ].forEach(([x, z, h]) => {
      addBox(assemblyBase, 0.28, 0.04, 0.28, x, 0.02, z, matDarkIron);
      addBox(assemblyBase, 0.14, h, 0.14, x, h / 2 + 0.04, z, matEmerald);
      // Black rubber vibration-isolation mount + dark-iron flange caps sitting flush on top of each leg
      const mountY = h + 0.1;
      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 16), matDarkIron);
      capBot.position.set(x, mountY - 0.055, z);
      assemblyBase.add(capBot);
      const rub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.1, 16), matRubber);
      rub.position.set(x, mountY, z);
      rub.castShadow = true;
      assemblyBase.add(rub);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 16), matDarkIron);
      capTop.position.set(x, mountY + 0.055, z);
      assemblyBase.add(capTop);
    });

    // Longitudinal emerald H-beams (length 3.05) at Y=0.24, Z=+-0.72 + cross H-beams
    addBox(assemblyBase, 3.05, 0.12, 0.12, 0, 0.24, 0.72, matEmerald);
    addBox(assemblyBase, 3.05, 0.12, 0.12, 0, 0.24, -0.72, matEmerald);
    addBox(assemblyBase, 0.12, 0.12, 1.56, -1.42, 0.24, 0, matEmerald);
    addBox(assemblyBase, 0.12, 0.12, 1.56, 1.42, 0.24, 0, matEmerald);
    addBox(assemblyBase, 0.12, 0.12, 1.56, 1.42, 0.8, 0, matEmerald);

    // Inclined emerald oscillating subframe (position (0, 0.86, 0), rotation.z = 0.175)
    const subFrame = new THREE.Group();
    subFrame.position.set(0, 0.86, 0);
    subFrame.rotation.z = 0.175;
    addBox(subFrame, 3.5, 0.16, 0.12, 0, 0, 0.68, matEmerald);
    addBox(subFrame, 3.5, 0.16, 0.12, 0, 0, -0.68, matEmerald);
    addBox(subFrame, 3.4, 0.26, 1.26, 0, 0.08, 0, matEmerald);
    assemblyBase.add(subFrame);

    // 4 thick steel helical coil springs (6 turns) flush between subframe and separating deck
    const springGeo = createHelicalSpring(0.065, 0.42, 6);
    [
      [-1.12, 0.72, 0.68],
      [-1.12, 0.72, -0.68],
      [1.26, 1.18, 0.68],
      [1.26, 1.18, -0.68],
    ].forEach(([x, y, z]) => {
      const sp = new THREE.Mesh(springGeo, matStainless);
      sp.position.set(x, y, z);
      sp.castShadow = true;
      assemblyBase.add(sp);
    });

    // Twin Finned Vibratory Eccentric Motors (14 radial cooling fins + eccentric end-bells + junction box)
    const buildFinnedMotor = (
      x: number,
      y: number,
      z: number,
      rx: number,
      ry: number,
      rz: number
    ) => {
      const g = new THREE.Group();
      const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.44, 24), matStainless);
      stator.rotation.z = Math.PI / 2;
      stator.castShadow = true;
      g.add(stator);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.014, 0.05), matStainless);
        fin.position.set(0, Math.cos(ang) * 0.16, Math.sin(ang) * 0.16);
        fin.rotation.x = -ang;
        g.add(fin);
      }
      const bellL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 20), matStainless);
      bellL.rotation.z = Math.PI / 2;
      bellL.position.x = -0.25;
      g.add(bellL);
      const bellR = bellL.clone();
      bellR.position.x = 0.25;
      g.add(bellR);
      addBox(g, 0.28, 0.06, 0.26, 0, -0.17, 0, matDarkIron);
      addBox(g, 0.12, 0.1, 0.12, 0, 0.18, 0, matDarkIron);
      g.position.set(x, y, z);
      g.rotation.set(rx, ry, rz);
      assemblyBase.add(g);
    };
    buildFinnedMotor(-2.06, 1.18, 0.18, 0.06, 0.2, 0.28);
    buildFinnedMotor(2.06, 1.72, -0.15, -0.06, Math.PI + 0.2, -0.25);

    // Clean Grain Discharge Chute (Lower-Left -X)
    const cleanHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.13, 0.48, 20), matStainless);
    cleanHopper.position.set(-1.78, 0.72, 0.3);
    cleanHopper.castShadow = true;
    assemblyBase.add(cleanHopper);
    const cleanCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 20), matStainless);
    cleanCollar.position.set(-1.78, 0.4, 0.3);
    assemblyBase.add(cleanCollar);

    // High-Density Rejects Chute (Upper-Right +X)
    const rejHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.1, 0.46, 20), matStainless);
    rejHopper.position.set(1.88, 1.32, 0.2);
    rejHopper.castShadow = true;
    assemblyBase.add(rejHopper);
    const rejCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 20), matStainless);
    rejCollar.position.set(1.88, 0.96, 0.2);
    assemblyBase.add(rejCollar);

    // =====================================================
    // ASSEMBLY 2: assembly_separating_deck (+0.4Y Exploded)
    // =====================================================
    const DECK_CENTER_Y = 1.48;
    const DECK_LENGTH = 3.45;
    const DECK_WIDTH = 1.24;

    const assemblyDeck = new THREE.Group();
    assemblyDeck.name = 'assembly_separating_deck';
    assemblyDeck.position.set(0, DECK_CENTER_Y, 0);
    scene.add(assemblyDeck);

    // Woven wire-mesh deck + perforated stainless under-tray
    addBox(assemblyDeck, DECK_LENGTH, 0.022, DECK_WIDTH, 0, 0.01, 0, matWireMesh);
    addBox(assemblyDeck, DECK_LENGTH, 0.028, DECK_WIDTH, 0, -0.16, 0, matPerfSheet);

    // Central circular pivot hub
    const pivotHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20), matDarkIron);
    pivotHub.rotation.x = Math.PI / 2;
    pivotHub.position.set(0.15, -0.1, 0.66);
    assemblyDeck.add(pivotHub);

    // 10 extruded transverse serrated step ribs
    for (let i = 0; i < 10; i++) {
      const rx = -1.52 + i * 0.34;
      addBox(assemblyDeck, 0.026, 0.024, DECK_WIDTH - 0.04, rx, 0.032, 0, matStainless);
    }

    // Brushed stainless side rails + 4 toggle latches along front cutaway rail
    addBox(assemblyDeck, DECK_LENGTH + 0.08, 0.2, 0.05, 0, -0.06, 0.64, matStainless);
    addBox(assemblyDeck, DECK_LENGTH + 0.08, 0.2, 0.05, 0, -0.06, -0.64, matStainless);
    [-1.25, -0.42, 0.42, 1.25].forEach((lx) => {
      addBox(assemblyDeck, 0.06, 0.1, 0.045, lx, -0.04, 0.68, matDarkIron);
    });

    // =====================================================
    // ASSEMBLY 3: assembly_upper_housing (+1.1Y / -0.8Z Exploded)
    // =====================================================
    const assemblyHousing = new THREE.Group();
    assemblyHousing.name = 'assembly_upper_housing';
    scene.add(assemblyHousing);

    // Solid rear emerald enclosure wall (Z=-0.78) spanning X=-1.92 to +1.94
    addBox(assemblyHousing, 3.86, 1.24, 0.08, 0.01, 1.78, -0.78, matEmeraldHousing, 0.06);
    // Right emerald end wall + right top cap + lifting lug eye
    addBox(assemblyHousing, 0.08, 0.82, 1.56, 1.92, 1.98, 0, matEmeraldHousing);
    addBox(assemblyHousing, 0.56, 0.08, 1.56, 1.66, 2.38, 0, matEmeraldHousing);
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 12, 20), matEmeraldHousing);
    lug.position.set(1.34, 2.46, -0.1);
    assemblyHousing.add(lug);

    // Upper emerald collar framing right-side product inlet (X=0.55, Y=2.62)
    addBox(assemblyHousing, 1.18, 0.56, 0.08, 0.55, 2.62, -0.74, matEmeraldHousing);
    addBox(assemblyHousing, 0.08, 0.56, 1.48, -0.04, 2.62, 0, matEmeraldHousing);
    addBox(assemblyHousing, 0.08, 0.56, 1.48, 1.14, 2.62, 0, matEmeraldHousing);

    // Front-left emerald cheek panel (X=-1.92, Y=1.24, height 0.72)
    addBox(assemblyHousing, 0.08, 0.72, 1.56, -1.92, 1.24, 0, matEmeraldHousing);

    // FLUSH-WELDED Sloped Front-Left Nose Panel with Framed Acrylic Inspection Window
    const noseGroup = new THREE.Group();
    noseGroup.position.set(-1.64, 1.91, 0);
    noseGroup.rotation.z = 0.836;
    addBox(noseGroup, 0.86, 0.07, 1.56, 0, 0, 0, matEmeraldHousing);
    addBox(noseGroup, 0.54, 0.09, 0.94, 0, 0.01, 0, matStainless);
    addBox(noseGroup, 0.44, 0.1, 0.82, 0, 0.015, 0, matGlass);
    assemblyHousing.add(noseGroup);

    // =====================================================
    // ASSEMBLY 4: assembly_hood_inlet (+2.2Y Exploded)
    // =====================================================
    const assemblyHood = new THREE.Group();
    assemblyHood.name = 'assembly_hood_inlet';
    scene.add(assemblyHood);

    // Wide-Rimmed Stainless Feed Hopper seated directly inside emerald inlet collar at (0.55, 2.94, 0)
    addBox(assemblyHood, 1.06, 0.48, 1.32, 0.55, 2.94, 0, matStainless);
    addBox(assemblyHood, 1.24, 0.06, 1.48, 0.55, 3.18, 0, matStainless);
    addBox(assemblyHood, 0.84, 0.34, 0.05, 0.55, 2.94, 0.67, matGlass);
    // Adjustable pirate-air deflector plate + grain pile inside hopper
    addBox(assemblyHood, 0.05, 0.38, 1.22, 0.24, 2.78, 0, matEmerald, -0.24);
    const grainPileMat = new THREE.MeshStandardMaterial({ color: '#F6F3EB', roughness: 0.65 });
    const grainPile = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.34, 16),
      grainPileMat
    );
    grainPile.position.set(0.58, 2.84, 0);
    assemblyHood.add(grainPile);

    // Sloped Stainless Aspiration Plenum/Hood welded from nose top (-1.38, 2.22) to inlet flange (-0.04, 2.28..2.94)
    addBox(assemblyHood, 1.44, 0.52, 1.48, -0.71, 2.54, 0, matStainless, 0.16);
    addBox(assemblyHood, 0.08, 0.68, 1.52, -0.04, 2.6, 0, matStainless);
    // Internal angled stainless air-baffle plates
    addBox(assemblyHood, 0.48, 0.03, 1.38, -0.46, 2.48, 0, matStainless, -0.35);
    addBox(assemblyHood, 0.48, 0.03, 1.38, -0.94, 2.38, 0, matStainless, -0.35);

    // Circular brushed-stainless exhaust duct collar protruding cleanly out of front-left slope
    const exhaustCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.52, 24), matStainless);
    exhaustCollar.position.set(-1.08, 2.74, 0);
    exhaustCollar.rotation.z = 0.64;
    exhaustCollar.castShadow = true;
    assemblyHood.add(exhaustCollar);

    // =====================================================
    // INSTANCED PARTICLES: ~550 Grain Kernels + ~180 Stones
    // =====================================================
    const GRAIN_COUNT = 550;
    const STONE_COUNT = 180;
    const grainMat = new THREE.MeshStandardMaterial({ color: '#F6F3EB', roughness: 0.48, metalness: 0.05 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#4B4E53', roughness: 0.85, metalness: 0.18 });

    const grainMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 8, 8), grainMat, GRAIN_COUNT);
    const stoneMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.026, 0), stoneMat, STONE_COUNT);
    scene.add(grainMesh);
    scene.add(stoneMesh);

    const grains = Array.from({ length: GRAIN_COUNT }, (_, i) => ({
      u: (i / GRAIN_COUNT) + Math.random() * 0.05,
      z: (Math.random() - 0.5) * 1.02,
      speed: 0.2 + Math.random() * 0.1,
      liftSeed: Math.random(),
    }));
    const stones = Array.from({ length: STONE_COUNT }, (_, i) => ({
      u: (i / STONE_COUNT) + Math.random() * 0.05,
      z: (Math.random() - 0.5) * 0.94,
      speed: 0.12 + Math.random() * 0.06,
    }));

    // Subtle Architectural Upward Airflow Arrows
    const airflowGroup = new THREE.Group();
    const arrowMat = new THREE.MeshStandardMaterial({
      color: '#0e7490',
      transparent: true,
      opacity: 0.42,
      roughness: 0.3,
    });
    const arrows: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), arrowMat);
      cone.position.set(-0.95 + (i % 6) * 0.38, 1.3 + Math.random() * 0.6, -0.35 + Math.floor(i / 6) * 0.35);
      airflowGroup.add(cone);
      arrows.push(cone);
    }
    scene.add(airflowGroup);

    const dummy = new THREE.Object3D();
    const projVec = new THREE.Vector3();
    let animId = 0;
    let simTime = 0;
    let lastTs = performance.now();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const st = stateRef.current;
      simTime += dt * st.simSpeed;

      // Exploded view offsets
      const ex = st.explodedPct / 100;
      assemblyDeck.position.y = 1.48 + 0.4 * ex;
      assemblyHousing.position.y = 1.1 * ex;
      assemblyHousing.position.z = -0.8 * ex;
      assemblyHood.position.y = 2.2 * ex;

      // Deck inclination + high-frequency micro-oscillation
      const rad = THREE.MathUtils.degToRad(st.deckAngleDeg);
      assemblyDeck.rotation.z = rad;
      if (st.simSpeed > 0) {
        assemblyDeck.position.x = Math.sin(simTime * 48) * 0.009;
      }

      // X-Ray housing toggle
      matEmeraldHousing.transparent = st.xrayHousing;
      matEmeraldHousing.opacity = st.xrayHousing ? 0.24 : 1.0;

      // Product colour lock (White Maize default vs Soft Wheat)
      const grainHex = st.product === 'wheat' ? '#D8B26E' : '#F6F3EB';
      grainMat.color.set(grainHex);
      grainPileMat.color.set(grainHex);

      // Suction physics regimes (optimal 450–550 Pa)
      const isLow = st.suctionPa < 450;
      const isHigh = st.suctionPa > 550;
      const slopeFactor = st.deckAngleDeg / 7;

      // Update 550 Grain Kernels
      for (let i = 0; i < GRAIN_COUNT; i++) {
        const g = grains[i];
        g.u = (g.u + dt * st.simSpeed * g.speed * slopeFactor) % 1;
        const x = 0.55 - g.u * 1.98;
        const deckY = assemblyDeck.position.y + Math.sin(rad) * x + 0.06;
        let y = deckY + 0.04 + Math.abs(Math.sin(simTime * 11 + i)) * 0.05;

        if (isHigh && g.liftSeed > 0.35 && x < 0.2) {
          // Excessive suction pulls clean grain upward into overhead aspiration hood
          y = deckY + 0.25 + ((simTime * 0.9 + g.liftSeed) % 0.75);
        } else if (x < -1.2) {
          y = deckY - Math.abs(x + 1.2) * 1.4;
        }

        dummy.position.set(x, y, g.z);
        dummy.scale.set(1.35, 0.82, 0.82);
        dummy.rotation.set(0, i, g.u * 5);
        dummy.updateMatrix();
        grainMesh.setMatrixAt(i, dummy.matrix);
      }
      grainMesh.instanceMatrix.needsUpdate = true;

      // Update 180 Angular Dark Slate Stones
      for (let i = 0; i < STONE_COUNT; i++) {
        const s = stones[i];
        s.u = (s.u + dt * st.simSpeed * s.speed) % 1;
        let x: number;
        if (isLow) {
          // Low suction: stones fail to separate and slide downhill into clean wheat chute
          x = 0.45 - s.u * 1.85;
        } else {
          // Optimal/High: stones stay pinned to mesh and walk uphill (+X) into Stone Trap
          x = -0.35 + s.u * 1.82;
        }
        const deckY = assemblyDeck.position.y + Math.sin(rad) * x + 0.045;
        const y =
          !isLow && x > 1.25
            ? deckY - (x - 1.25) * 1.6
            : isLow && x < -1.2
              ? deckY - Math.abs(x + 1.2) * 1.4
              : deckY + Math.abs(Math.sin(simTime * 34 + i)) * 0.012;

        dummy.position.set(x, y, s.z);
        dummy.scale.set(1.0, 0.9, 1.0);
        dummy.rotation.set(i, s.u * 3, 0);
        dummy.updateMatrix();
        stoneMesh.setMatrixAt(i, dummy.matrix);
      }
      stoneMesh.instanceMatrix.needsUpdate = true;

      // Airflow arrows animation
      airflowGroup.visible = st.showAirflow;
      if (st.showAirflow) {
        const airSpeed = (st.suctionPa / 500) * 0.75;
        arrows.forEach((a) => {
          a.position.y += dt * st.simSpeed * airSpeed;
          if (a.position.y > assemblyHood.position.y + 1.95) {
            a.position.y = assemblyDeck.position.y - 0.1;
          }
        });
      }

      // Smooth camera glide
      if (cameraGoalRef.current.active) {
        const step = Math.min(1, dt * 4.5);
        camera.position.lerp(cameraGoalRef.current.pos, step);
        controls.target.lerp(cameraGoalRef.current.target, step);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.03
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Project 3D pin anchors to 2D screen coordinates
      const rect = renderer.domElement.getBoundingClientRect();
      const nextPins: Record<number, { x: number; y: number; visible: boolean }> = {};
      for (const p of PINS) {
        const yShift = p.assembly === 'hood' ? 2.2 * ex : p.assembly === 'deck' ? 0.4 * ex : 0;
        projVec.set(p.localAnchor[0], p.localAnchor[1] + yShift, p.localAnchor[2]);
        projVec.project(camera);
        nextPins[p.id] = {
          x: (projVec.x * 0.5 + 0.5) * rect.width,
          y: (-projVec.y * 0.5 + 0.5) * rect.height,
          visible: projVec.z < 1,
        };
      }
      setPinScreenPos(nextPins);
    };

    animId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('sagma-theme-change', onThemeChange);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      brushedBump.dispose();
      springGeo.dispose();
      wireTex.dispose();
      perfTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activePin = PINS.find((p) => p.id === activePinId) || null;

  const suctionStatus =
    suctionPa < 450
      ? { label: 'Low suction (<450 Pa): stones contaminating clean grain', cls: 'bg-amber-50 text-amber-800 border-amber-300' }
      : suctionPa > 550
        ? { label: 'Excessive suction (>550 Pa): clean grain pulled into exhaust', cls: 'bg-rose-50 text-rose-800 border-rose-300' }
        : { label: 'Optimal fluidization (450–550 Pa · >99.5% stone removal)', cls: 'bg-[#EDF2EE] text-[#005A32] border-[#005A32]/30' };

  const quizScore = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (quizAnswers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleFinishQuiz = () => {
    const stars = quizScore === 5 ? 5 : quizScore >= 4 ? 4 : quizScore >= 3 ? 3 : 2;
    saveModuleProgress('dry-destoner-w3-dia14', {
      completed: true,
      score: quizScore,
      total: QUIZ_QUESTIONS.length,
      stars,
      badgeEarned: 'Dry Destoner Specialist',
      completedAt: new Date().toISOString(),
    });
    setQuizTab('results');
    onQuizCompleted?.();
  };

  return (
    <div className="space-y-6">
      {/* Hidden HTML5 Audio Element (Strictly ElevenLabs MP3s) */}
      <audio ref={audioRef} preload="none" />

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8E1DB] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSpecsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D8E1DB] bg-white px-4 py-2.5 text-sm font-medium text-[#0D1B14] hover:bg-[#EDF2EE] transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#005A32]" />
            <span>Technical Specs</span>
          </button>

          <button
            onClick={() => {
              setQuizOpen(true);
              setQuizTab(0);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#005A32]/30 bg-[#EDF2EE] px-4 py-2.5 text-sm font-semibold text-[#005A32] hover:bg-[#005A32] hover:text-white transition-colors cursor-pointer"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>5-Question Quiz</span>
          </button>

          {tourActive && activePinId !== null && activePinId < 5 && (
            <button
              onClick={() => focusPin(activePinId + 1, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8E1DB] bg-[#F6F7F4] px-3.5 py-2.5 text-sm font-medium text-[#0D1B14] hover:bg-[#EDF2EE] cursor-pointer"
            >
              <SkipForward className="h-4 w-4" />
              <span>Skip Pin</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setMuted((m) => !m);
              if (audioRef.current) audioRef.current.muted = !muted;
            }}
            title={muted ? 'Unmute classroom audio' : 'Mute classroom audio'}
            className="rounded-xl border border-[#D8E1DB] p-2.5 text-[#475A50] hover:bg-[#EDF2EE] hover:text-[#0D1B14] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            onClick={resetCamera}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8E1DB] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0D1B14] hover:bg-[#EDF2EE] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Camera</span>
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Live Suction Badge */}
      <div className="relative h-[66vh] min-h-[520px] w-full overflow-hidden rounded-2xl border border-[#D8E1DB] bg-[#F6F7F4]">
        <div ref={mountRef} className="h-full w-full" />

        {/* Live Physics Status Badge */}
        <div
          className={`pointer-events-none absolute left-4 top-4 z-10 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-xs ${suctionStatus.cls}`}
        >
          {suctionStatus.label}
        </div>

        {/* 3D-Projected Clickable Pins (1-5) */}
        {PINS.map((pin) => {
          const pos = pinScreenPos[pin.id];
          if (!pos || !pos.visible) return null;
          const isSelected = activePinId === pin.id;
          return (
            <button
              key={pin.id}
              onClick={() => focusPin(pin.id, true)}
              style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
              title={`Pin ${pin.id}: ${pin.title}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-md transition-transform duration-150 hover:scale-110 cursor-pointer ${
                isSelected
                  ? 'bg-[#005A32] text-white ring-4 ring-[#005A32]/30 scale-110'
                  : 'bg-white text-[#005A32] border-2 border-[#005A32]'
              }`}
            >
              {pin.id}
            </button>
          );
        })}

        {/* Active SAGMA Instructor Audio Card */}
        {activePin && (
          <div className="absolute bottom-4 right-4 z-20 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#D8E1DB] bg-white/96 p-5 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={activePin.avatarUrl}
                  alt={activePin.instructorName}
                  className="h-12 w-12 rounded-xl object-cover border border-[#D8E1DB]"
                />
                <div>
                  <p className="text-xs font-semibold text-[#005A32]">
                    Pin {activePin.id} · {activePin.instructorName}
                  </p>
                  <h3 className="text-sm font-bold text-[#0D1B14]">{activePin.title}</h3>
                  <p className="text-[11px] text-[#475A50]">{activePin.instructorRole}</p>
                </div>
              </div>
              <button
                onClick={() => setActivePinId(null)}
                className="rounded-lg p-1 text-[#475A50] hover:bg-[#EDF2EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#475A50]">{activePin.transcript}</p>

            {/* ElevenLabs MP3 Scrubber */}
            <div className="mt-3.5 flex items-center gap-3 rounded-xl bg-[#F6F7F4] p-2.5">
              <button
                onClick={() => {
                  const a = audioRef.current;
                  if (!a) return;
                  if (a.paused) {
                    a.play().then(() => setIsAudioPlaying(true)).catch(() => {});
                  } else {
                    a.pause();
                    setIsAudioPlaying(false);
                  }
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#005A32] text-white cursor-pointer"
              >
                {isAudioPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
              </button>
              <div className="flex-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8E1DB]">
                  <div
                    className="h-full rounded-full bg-[#005A32] transition-[width] duration-150"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#475A50]">
                {audioDuration ? `${Math.round(audioDuration)}s` : '--'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Single-Row Bottom Pin Dock (Pins 1-5 + Right-End 2-Min Guided Tour) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {PINS.map((pin) => (
          <button
            key={pin.id}
            onClick={() => focusPin(pin.id, true)}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
              activePinId === pin.id
                ? 'border-[#005A32] bg-[#EDF2EE] text-[#005A32]'
                : 'border-[#D8E1DB] bg-white text-[#0D1B14] hover:border-[#005A32]/50'
            }`}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#005A32] text-xs font-bold text-white">
              {pin.id}
            </span>
            <span className="text-xs font-semibold leading-tight">{pin.shortLabel}</span>
          </button>
        ))}

        <button
          onClick={tourActive ? stopGuidedTour : startGuidedTour}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#005A32] p-3 text-xs font-semibold text-white hover:bg-[#004626] transition-colors cursor-pointer shadow-xs"
        >
          {tourActive ? <Square className="h-4 w-4 shrink-0" /> : <Compass className="h-4 w-4 shrink-0" />}
          <span>{tourActive ? 'Stop Guided Tour' : '2-Min Guided Tour'}</span>
        </button>
      </div>

      {/* Operator Tuning Controls Panel */}
      <div className="grid gap-5 rounded-2xl border border-[#D8E1DB] bg-white p-5 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0D1B14]">
            <span className="inline-flex items-center gap-1.5">
              <Wind className="h-4 w-4 text-[#005A32]" /> Suction Pressure
            </span>
            <span className="text-[#005A32]">{suctionPa} Pa</span>
          </div>
          <input
            type="range"
            min={380}
            max={620}
            step={10}
            value={suctionPa}
            onChange={(e) => setSuctionPa(Number(e.target.value))}
            className="w-full accent-[#005A32] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0D1B14]">
            <span>Deck Inclination</span>
            <span className="text-[#005A32]">{deckAngleDeg}°</span>
          </div>
          <input
            type="range"
            min={4}
            max={9}
            step={0.5}
            value={deckAngleDeg}
            onChange={(e) => setDeckAngleDeg(Number(e.target.value))}
            className="w-full accent-[#005A32] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0D1B14]">
            <button
              type="button"
              onClick={() => setExplodedPct((v) => (v > 0 ? 0 : 100))}
              className="inline-flex items-center gap-1.5 hover:text-[#005A32] cursor-pointer"
              title="Toggle Exploded View (0% / 100%)"
            >
              <Layers className="h-4 w-4 text-[#005A32]" /> Exploded View
            </button>
            <span className="text-[#005A32]">{explodedPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={explodedPct}
            onChange={(e) => setExplodedPct(Number(e.target.value))}
            className="w-full accent-[#005A32] cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setProduct((p) => (p === 'wheat' ? 'white_maize' : 'wheat'))}
            className="rounded-lg border border-[#D8E1DB] bg-[#F6F7F4] px-3 py-1.5 text-xs font-semibold text-[#0D1B14] hover:bg-[#EDF2EE] cursor-pointer"
          >
            Product: {product === 'wheat' ? 'Soft Wheat' : 'White Maize'}
          </button>

          <button
            onClick={() => setShowAirflow((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              showAirflow
                ? 'border-[#005A32] bg-[#005A32] text-white'
                : 'border-[#D8E1DB] bg-white text-[#475A50]'
            }`}
          >
            Airflow
          </button>

          <button
            onClick={() => setXrayHousing((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              xrayHousing
                ? 'border-[#005A32] bg-[#EDF2EE] text-[#005A32]'
                : 'border-[#D8E1DB] bg-white text-[#475A50]'
            }`}
          >
            {xrayHousing ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>X-Ray</span>
          </button>

          <button
            onClick={() => setSimSpeed((s) => (s === 1 ? 0.25 : s === 0.25 ? 0 : 1))}
            className="rounded-lg border border-[#D8E1DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#0D1B14] hover:bg-[#EDF2EE] cursor-pointer"
          >
            Speed: {simSpeed === 0 ? 'Paused' : `${simSpeed}x`}
          </button>
        </div>
      </div>

      {/* Anonymous SAGMA Technical Specifications Drawer */}
      {specsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-2xl border border-[#D8E1DB] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D8E1DB] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0D1B14]">
                  Dry Destoner (120/120 Series) Technical Specifications
                </h2>
                <p className="text-xs text-[#475A50]">
                  SAGMA Module W3 · Page 35 · Diagram 14 · 50 Hz South African Grid
                </p>
              </div>
              <button
                onClick={() => setSpecsOpen(false)}
                className="rounded-lg p-1.5 text-[#475A50] hover:bg-[#EDF2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D8E1DB] text-xs font-semibold text-[#475A50]">
                    <th className="py-2.5 pr-4">Parameter</th>
                    <th className="py-2.5 px-3">65/120 E</th>
                    <th className="py-2.5 px-3">65/120</th>
                    <th className="py-2.5 pl-3 text-[#005A32]">120/120 (Active)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8E1DB]/60 text-xs text-[#0D1B14]">
                  <tr><td className="py-2.5 font-medium">Soft Wheat Throughput</td><td className="px-3">6 t/h</td><td className="px-3">6–12 t/h</td><td className="pl-3 font-semibold">12–22 t/h</td></tr>
                  <tr><td className="py-2.5 font-medium">Durum Wheat Throughput</td><td className="px-3">4 t/h</td><td className="px-3">4–8 t/h</td><td className="pl-3 font-semibold">8–14.5 t/h</td></tr>
                  <tr><td className="py-2.5 font-medium">White Maize Throughput</td><td className="px-3">4.5 t/h</td><td className="px-3">4.5–9 t/h</td><td className="pl-3 font-semibold">9–16.5 t/h</td></tr>
                  <tr><td className="py-2.5 font-medium">Aspiration Air Volume</td><td className="px-3">70 m³/min</td><td className="px-3">70 m³/min</td><td className="pl-3 font-semibold">130 m³/min</td></tr>
                  <tr><td className="py-2.5 font-medium">Negative Air Pressure</td><td className="px-3" colSpan={3}>12 mbar (~500 Pa across stoning deck)</td></tr>
                  <tr><td className="py-2.5 font-medium">Vibratory Drive (1,440 RPM)</td><td className="px-3">1 × 0.3 kW</td><td className="px-3">1 × 0.3 kW</td><td className="pl-3 font-semibold">2 × 0.3 kW</td></tr>
                  <tr><td className="py-2.5 font-medium">Net Weight</td><td className="px-3">310 kg</td><td className="px-3">400 kg</td><td className="pl-3 font-semibold">600 kg</td></tr>
                  <tr><td className="py-2.5 font-medium">120/120 Dimensions &amp; Screen</td><td className="px-3" colSpan={3}>1,600 mm (L) × 1,540 mm (W) × 1,445–1,805 mm (H) · Screen: 120 × 120 cm</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Step-by-Step 5-Question Quiz Modal */}
      {quizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/65 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl rounded-2xl border border-[#D8E1DB] bg-white p-6 shadow-2xl">
            <button
              onClick={() => setQuizOpen(false)}
              className="absolute right-5 top-5 rounded-lg p-1.5 text-[#475A50] hover:bg-[#EDF2EE] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Q1 - Q5 + Results Tabs */}
            <div className="flex flex-wrap gap-1.5 pr-10">
              {QUIZ_QUESTIONS.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setQuizTab(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    quizTab === idx
                      ? 'bg-[#005A32] text-white'
                      : quizAnswers[idx] !== undefined
                        ? 'bg-[#EDF2EE] text-[#005A32]'
                        : 'bg-[#F6F7F4] text-[#475A50]'
                  }`}
                >
                  Q{idx + 1}
                </button>
              ))}
              <button
                onClick={handleFinishQuiz}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  quizTab === 'results' ? 'bg-[#005A32] text-white' : 'bg-[#F6F7F4] text-[#475A50]'
                }`}
              >
                Results
              </button>
            </div>

            {quizTab !== 'results' ? (
              (() => {
                const q = QUIZ_QUESTIONS[quizTab];
                const chosen = quizAnswers[quizTab];
                return (
                  <div className="mt-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#005A32]">
                        Question {quizTab + 1} of 5 · Pin {q.pinRef}
                      </span>
                      <button
                        onClick={() => {
                          setQuizOpen(false);
                          focusPin(q.pinRef, false);
                        }}
                        className="rounded-lg border border-[#005A32]/30 bg-[#EDF2EE] px-3 py-1 text-xs font-semibold text-[#005A32] hover:bg-[#005A32] hover:text-white cursor-pointer"
                      >
                        Focus 3D Part (Pin {q.pinRef})
                      </button>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold text-[#0D1B14]">
                      {q.question}
                    </h3>

                    <div className="mt-4 space-y-2.5">
                      {q.options.map((opt, oi) => {
                        const isChosen = chosen === oi;
                        const isCorrect = oi === q.correctIndex;
                        let cls = 'border-[#D8E1DB] bg-white text-[#0D1B14] hover:border-[#005A32]';
                        if (chosen !== undefined) {
                          if (isCorrect) cls = 'border-[#005A32] bg-[#EDF2EE] text-[#005A32]';
                          else if (isChosen) cls = 'border-rose-500 bg-rose-50 text-rose-800';
                        }
                        return (
                          <button
                            key={oi}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [quizTab]: oi }))}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm font-medium cursor-pointer ${cls}`}
                          >
                            <span>{opt}</span>
                            {chosen !== undefined && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#005A32]" />
                            )}
                            {chosen !== undefined && isChosen && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {chosen !== undefined && (
                      <p className="mt-4 rounded-xl bg-[#F6F7F4] p-3.5 text-xs leading-relaxed text-[#475A50]">
                        <strong className="text-[#0D1B14]">Explanation: </strong>
                        {q.explanation}
                      </p>
                    )}

                    <div className="mt-6 flex items-center justify-between">
                      <button
                        disabled={quizTab === 0}
                        onClick={() => setQuizTab((t) => (typeof t === 'number' && t > 0 ? t - 1 : 0))}
                        className="rounded-xl border border-[#D8E1DB] px-4 py-2 text-xs font-semibold text-[#0D1B14] disabled:opacity-40 cursor-pointer"
                      >
                        ← Previous
                      </button>

                      {quizTab < QUIZ_QUESTIONS.length - 1 ? (
                        <button
                          onClick={() => setQuizTab((t) => (typeof t === 'number' ? t + 1 : 0))}
                          className="rounded-xl bg-[#005A32] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004626] cursor-pointer"
                        >
                          Next Question →
                        </button>
                      ) : (
                        <button
                          onClick={handleFinishQuiz}
                          className="rounded-xl bg-[#005A32] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004626] cursor-pointer"
                        >
                          View Results →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="mt-6 py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#005A32] text-white">
                  <Award className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#0D1B14]">
                  Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </h3>
                <p className="mt-1 text-sm text-[#475A50]">
                  Dry Destoner Specialist badge saved to your SAGMA Mill Directory.
                </p>
                <div className="mt-4 flex justify-center gap-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-6 w-6 ${
                        i < (quizScore === 5 ? 5 : quizScore >= 4 ? 4 : quizScore >= 3 ? 3 : 2)
                          ? 'fill-[#FDB813] text-[#FDB813]'
                          : 'text-[#D8E1DB]'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setQuizOpen(false)}
                  className="mt-6 rounded-xl bg-[#005A32] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004626] cursor-pointer"
                >
                  Return to 3D Destoner
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
