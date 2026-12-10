import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Award,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Star,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { saveModuleProgress } from '../data/machinesData';

type ProductType = 'maize' | 'wheat';
type SimSpeed = 1 | 0.25 | 0;
type AssemblyKey = 'base' | 'deck' | 'housing' | 'hood';

interface PinQuiz {
  q: string;
  opts: string[];
  correct: number;
  explanation: string;
}

interface PinDataItem {
  id: number;
  shortLabel: string;
  title: string;
  instructor: string;
  initials: string;
  role: string;
  avatarUrl: string;
  audioUrl: string;
  script: string;
  assemblyKey: AssemblyKey;
  localAnchor: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
  quiz: PinQuiz;
}

const DEFAULT_CAM_POS: [number, number, number] = [-2.35, 2.9, 8.25];
const DEFAULT_CAM_TARGET: [number, number, number] = [0.05, 1.55, 0.0];

const PIN_DATA: PinDataItem[] = [
  {
    id: 1,
    shortLabel: 'Product Inlet',
    title: 'Product Inlet & Feed Plate',
    instructor: 'Aisha Wheatley',
    initials: 'AW',
    role: 'QA Specialist | SA Female',
    avatarUrl: '/images/avatars/aisha.png',
    audioUrl: '/audio/01_aisha_inlet.mp3',
    script:
      'Raw grain and heavy impurities enter at the top-right V-shaped feed hopper and build up against an adjustable feed plate, creating a grain seal that blocks pirate air from entering the aspiration chamber.',
    assemblyKey: 'hood',
    localAnchor: [0.55, 3.05, 0.45],
    camPos: [1.65, 3.45, 3.45],
    camTarget: [0.55, 2.75, 0.0],
    quiz: {
      q: 'Why is a Dry Destoner required after standard size-grading sieves?',
      opts: [
        'It separates same-size stones, glass, and metal purely by density (specific gravity)',
        'It grinds kernels into flour before the roller mills',
        'It washes grain using high-pressure water',
      ],
      correct: 0,
      explanation:
        'Stones, glass, and metal fragments often share the exact dimensions of White Maize or wheat kernels; the Dry Destoner separates them strictly by specific gravity.',
    },
  },
  {
    id: 2,
    shortLabel: 'Separating Screen',
    title: 'Separating Screen & Eccentric Drive',
    instructor: 'Caleb Millstone',
    initials: 'CM',
    role: 'Milling Engineer | SA Male',
    avatarUrl: '/images/avatars/caleb.png',
    audioUrl: '/audio/02_caleb_screen.mp3',
    script:
      'The inclined stoning deck (5°–8°) has fine woven wire mesh on top and perforated sheet metal underneath. Twin eccentric vibratory motors at 1,440 RPM throw heavy stones uphill along the deck.',
    assemblyKey: 'deck',
    localAnchor: [0.0, 1.56, 0.78],
    camPos: [-0.35, 2.1, 3.95],
    camTarget: [0.0, 1.42, 0.05],
    quiz: {
      q: 'Why does grain build up against the adjustable feed plate at Inlet 1?',
      opts: [
        'To create a grain seal that blocks pirate air from entering the chamber',
        'To cool down the vibratory motors',
        'To crush stones before they touch the wire mesh',
      ],
      correct: 0,
      explanation:
        'A steady grain head against the adjustable feed plate blocks unwanted pirate air from short-circuiting upward suction across the separating deck.',
    },
  },
  {
    id: 3,
    shortLabel: 'Upward Air Stream',
    title: 'Upward Air Stream & Air Cushion',
    instructor: 'Nadia Branwell',
    initials: 'NB',
    role: 'Science Instructor | SA Female',
    avatarUrl: '/images/avatars/nadia.png',
    audioUrl: '/audio/03_nadia_airstream.mp3',
    script:
      'Negative pressure (~12 mbar / ~500 Pa across the deck) draws air uniformly upward through the perforated mesh, fluidizing lighter kernels into a buoyant air cushion while dense stones remain on the screen.',
    assemblyKey: 'hood',
    localAnchor: [-0.92, 2.68, 0.45],
    camPos: [-1.85, 3.1, 3.75],
    camTarget: [-0.8, 2.25, 0.0],
    quiz: {
      q: 'Which direction do fluidized grain kernels vs. heavy stones travel on the inclined deck?',
      opts: [
        'Fluidized grain floats downhill to the lower-left outlet; stones climb uphill to the upper-right trap',
        'Both grain and stones travel uphill together',
        'Clean grain drops through the wire mesh underneath',
      ],
      correct: 0,
      explanation:
        'Upward suction fluidizes lighter grain so gravity pulls it downhill (-X) to Clean Outlet 4, while dense stones grip the oscillating mesh and climb uphill (+X) to Stone Discharge 5.',
    },
  },
  {
    id: 4,
    shortLabel: 'Cleaned Product',
    title: 'Cleaned Product Flow',
    instructor: 'Thabo Maizewell',
    initials: 'TM',
    role: 'Lead Instructor | SA Male',
    avatarUrl: '/images/avatars/thabo.png',
    audioUrl: '/audio/04_thabo_cleanflow.mp3',
    script:
      'Suspended on the fluidized air cushion without touching the vibrating mesh, clean white maize or wheat glides smoothly downhill by gravity into the lower-left discharge chute, safe for First Break roller mills.',
    assemblyKey: 'base',
    localAnchor: [-1.82, 0.96, 0.56],
    camPos: [-3.35, 1.85, 3.4],
    camTarget: [-1.62, 1.02, 0.0],
    quiz: {
      q: 'What is the dual-layer construction of the stoning deck?',
      opts: [
        'Fine woven wire mesh on top with perforated sheet metal underneath',
        'Solid steel plate with rubber ribs',
        'Dual magnetic conveyor belts',
      ],
      correct: 0,
      explanation:
        'Fine woven wire mesh on top provides high-friction traction for heavy stones while perforated sheet metal underneath ensures uniform upward air distribution.',
    },
  },
  {
    id: 5,
    shortLabel: 'Stone Discharge',
    title: 'High-Density Matter Discharge',
    instructor: 'Aisha Wheatley',
    initials: 'AW',
    role: 'QA Specialist | SA Female',
    avatarUrl: '/images/avatars/aisha.png',
    audioUrl: '/audio/05_aisha_rejects.mp3',
    script:
      'Stones, glass, and non-ferrous metals sink through the air cushion, grip the vibrating mesh, and climb uphill into the upper-right stone trap—preventing chipped roll flutes and dust-spark fire hazards.',
    assemblyKey: 'base',
    localAnchor: [1.94, 1.56, 0.45],
    camPos: [3.4, 2.35, 3.35],
    camTarget: [1.75, 1.48, 0.0],
    quiz: {
      q: 'What happens if a stone bypasses the destoner and hits the First Break roller mill?',
      opts: [
        'It chips steel roll flutes and can strike a spark inside a dusty casing (fire/explosion hazard)',
        'It dissolves harmlessly into the flour stream',
        'It automatically bounces back into the feed hopper',
      ],
      correct: 0,
      explanation:
        'High-speed steel break rolls are severely chipped by stones, and stone-on-steel sparks inside dusty mill casings create a serious dust-explosion hazard.',
    },
  },
];

function makeBrushedTex(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 114 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.anisotropy = maxAnisotropy;
  return t;
}

function makeWireMeshTex(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#333D42';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#DCE4E9';
  ctx.lineWidth = 2.4;
  for (let i = 0; i <= 256; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  ctx.fillStyle = '#182024';
  for (let x = 3; x < 256; x += 12) {
    for (let y = 3; y < 256; y += 12) {
      ctx.fillRect(x, y, 6, 6);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 7);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  return t;
}

function makeSpring(r: number, h: number, turns: number, tube: number): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, t * h, Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, tube, 12, false);
}

interface DryDestoner3DModuleProps {
  onQuizCompleted?: () => void;
}

export function DryDestoner3DModule({ onQuizCompleted }: DryDestoner3DModuleProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pinMarkerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Live Interactive Controls State
  const [suctionPa, setSuctionPa] = useState<number>(500);
  const [tiltDeg, setTiltDeg] = useState<number>(7.0);
  const [explodePct, setExplodePct] = useState<number>(0);
  const [product, setProduct] = useState<ProductType>('maize');
  const [showAirflow, setShowAirflow] = useState<boolean>(true);
  const [xray, setXray] = useState<boolean>(false);
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const [muted, setMuted] = useState<boolean>(false);

  // Active Pin, ElevenLabs Audio & 2-Min Guided Tour
  const [activePinIdx, setActivePinIdx] = useState<number | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [audioCurrentSec, setAudioCurrentSec] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [tourActive, setTourActive] = useState<boolean>(false);
  const tourTimerRef = useRef<number | null>(null);

  // Modals (Quiz + Technical Specs)
  const [specsOpen, setSpecsOpen] = useState<boolean>(false);
  const [quizOpen, setQuizOpen] = useState<boolean>(false);
  const [quizStep, setQuizStep] = useState<number>(0); // 0..4 = Q1..Q5, 5 = Results
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([null, null, null, null, null]);

  // Mutable simulation ref read at 60fps by Three.js animation loop
  const simStateRef = useRef({
    suctionPa: 500,
    tiltDeg: 7.0,
    explodeTarget: 0,
    explodeCurrent: 0,
    product: 'maize' as ProductType,
    showAirflow: true,
    xray: false,
    speed: 1 as SimSpeed,
    camAnim: false,
    camGoalPos: new THREE.Vector3(...DEFAULT_CAM_POS),
    camGoalTarget: new THREE.Vector3(...DEFAULT_CAM_TARGET),
  });

  useEffect(() => {
    simStateRef.current.suctionPa = suctionPa;
    simStateRef.current.tiltDeg = tiltDeg;
    simStateRef.current.explodeTarget = explodePct / 100;
    simStateRef.current.product = product;
    simStateRef.current.showAirflow = showAirflow;
    simStateRef.current.xray = xray;
    simStateRef.current.speed = speed;
  }, [suctionPa, tiltDeg, explodePct, product, showAirflow, xray, speed]);

  const selectPin = useCallback(
    (idx: number, autoPlayAudio = true) => {
      const pin = PIN_DATA[idx];
      if (!pin) return;
      setActivePinIdx(idx);

      const e = simStateRef.current.explodeTarget;
      const offY =
        pin.assemblyKey === 'hood'
          ? 2.2 * e
          : pin.assemblyKey === 'housing'
            ? 1.1 * e
            : pin.assemblyKey === 'deck'
              ? 0.4 * e
              : 0;
      const offZ = pin.assemblyKey === 'housing' ? -0.8 * e : 0;

      simStateRef.current.camGoalPos.set(
        pin.camPos[0],
        pin.camPos[1] + offY,
        pin.camPos[2] + offZ
      );
      simStateRef.current.camGoalTarget.set(
        pin.camTarget[0],
        pin.camTarget[1] + offY,
        pin.camTarget[2] + offZ
      );
      simStateRef.current.camAnim = true;

      const audio = audioRef.current;
      if (audio) {
        audio.src = pin.audioUrl;
        audio.muted = muted;
        audio.load();
        setAudioProgress(0);
        setAudioCurrentSec(0);
        if (autoPlayAudio && !muted) {
          audio
            .play()
            .then(() => setIsAudioPlaying(true))
            .catch(() => setIsAudioPlaying(false));
        } else {
          setIsAudioPlaying(false);
        }
      }
    },
    [muted]
  );

  const resetCamera = useCallback(() => {
    setActivePinIdx(null);
    setTourActive(false);
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    }
    simStateRef.current.camGoalPos.set(...DEFAULT_CAM_POS);
    simStateRef.current.camGoalTarget.set(...DEFAULT_CAM_TARGET);
    simStateRef.current.camAnim = true;
  }, []);

  // ElevenLabs HTML5 Audio Events & 2-Min Guided Tour Auto-Advance (1.5s after clip ends)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setAudioCurrentSec(audio.currentTime || 0);
      if (audio.duration > 0) {
        setAudioProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    const onLoadedMetadata = () => {
      setAudioDuration(audio.duration || 0);
    };
    const onEnded = () => {
      setIsAudioPlaying(false);
      setAudioProgress(100);
      if (tourActive && activePinIdx !== null) {
        if (activePinIdx < PIN_DATA.length - 1) {
          tourTimerRef.current = window.setTimeout(() => {
            selectPin(activePinIdx + 1, true);
          }, 1500);
        } else {
          setTourActive(false);
        }
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [tourActive, activePinIdx, selectPin]);

  useEffect(() => {
    return () => {
      if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    };
  }, []);

  const startGuidedTour = () => {
    setQuizOpen(false);
    setSpecsOpen(false);
    setTourActive(true);
    selectPin(0, true);
  };

  const stopGuidedTour = () => {
    setTourActive(false);
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    }
  };

  // =========================================================================
  // EXACT 1-TO-1 VERIFIED THREE.JS SCENE, GEOMETRY, PBR & PARTICLE PHYSICS
  // =========================================================================
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F6F7F4');

    const initW = container.clientWidth || 1200;
    const initH = container.clientHeight || 680;

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
    camera.position.set(...DEFAULT_CAM_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.2;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.update();

    const onControlsStart = () => {
      simStateRef.current.camAnim = false;
    };
    controls.addEventListener('start', onControlsStart);

    // 3-Point Bright Architectural Studio Lighting (Upscaled 2048px crisp shadow map)
    const keyLight = new THREE.DirectionalLight(0xfff9f0, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 3.6;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.6;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.012;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2f0fa, 1.0);
    fillLight.position.set(-6, 4.5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.65);
    rimLight.position.set(0, 5.5, -6);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8e0dc, 0.55);
    scene.add(hemiLight);

    // Studio Floor & Architectural Grid
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xeff2ee,
      roughness: 0.9,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(24, 24, 0xcbd6cf, 0xdfe6e1);
    grid.position.y = 0.004;
    scene.add(grid);

    // Procedural PBR Materials with Maximum Anisotropic Filtering
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const brushedTex = makeBrushedTex(maxAniso);
    const wireMeshTex = makeWireMeshTex(maxAniso);

    const matEmerald = new THREE.MeshStandardMaterial({
      color: 0x005a32,
      metalness: 0.18,
      roughness: 0.42,
    });
    const matEmeraldHousing = new THREE.MeshStandardMaterial({
      color: 0x005a32,
      metalness: 0.18,
      roughness: 0.42,
      side: THREE.DoubleSide,
    });
    const matStainless = new THREE.MeshStandardMaterial({
      color: 0xd4dde3,
      metalness: 0.85,
      roughness: 0.24,
      bumpMap: brushedTex,
      bumpScale: 0.008,
    });
    const matStainlessDark = new THREE.MeshStandardMaterial({
      color: 0x8e9ba5,
      metalness: 0.82,
      roughness: 0.3,
      bumpMap: brushedTex,
      bumpScale: 0.01,
    });
    const matMotor = new THREE.MeshStandardMaterial({
      color: 0xc4cfd6,
      metalness: 0.8,
      roughness: 0.28,
    });
    const matRubber = new THREE.MeshStandardMaterial({
      color: 0x1d2124,
      metalness: 0.05,
      roughness: 0.88,
    });
    const matSpring = new THREE.MeshStandardMaterial({
      color: 0x76838d,
      metalness: 0.86,
      roughness: 0.26,
    });
    const matIron = new THREE.MeshStandardMaterial({
      color: 0x2c343a,
      metalness: 0.65,
      roughness: 0.5,
    });
    const matMesh = new THREE.MeshStandardMaterial({
      map: wireMeshTex,
      bumpMap: wireMeshTex,
      bumpScale: 0.018,
      metalness: 0.78,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0xe6f7ff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.05,
      ior: 1.49,
      side: THREE.DoubleSide,
    });

    // =========================================================================
    // FLUSH-WELDED 4-ASSEMBLY DRY DESTONER GEOMETRY (1-TO-1 AI STUDIO)
    // =========================================================================
    const machineRoot = new THREE.Group();
    scene.add(machineRoot);

    const DECK_CENTER_Y = 1.48;
    const DECK_LENGTH = 3.45;
    const DECK_WIDTH = 1.24;

    const addM = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      parent: THREE.Object3D,
      p: [number, number, number] = [0, 0, 0],
      r: [number, number, number] = [0, 0, 0]
    ) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(p[0], p[1], p[2]);
      m.rotation.set(r[0], r[1], r[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // 1. BASE & DRIVES (assembly_base_drives)
    const assembly_base_drives = new THREE.Group();
    assembly_base_drives.name = 'assembly_base_drives';
    machineRoot.add(assembly_base_drives);

    const createHBeam = (len: number, h: number, w: number, mat: THREE.Material) => {
      const g = new THREE.Group();
      addM(new THREE.BoxGeometry(len, 0.028, w), mat, g, [0, h / 2 - 0.014, 0]);
      addM(new THREE.BoxGeometry(len, 0.028, w), mat, g, [0, -h / 2 + 0.014, 0]);
      addM(new THREE.BoxGeometry(len, h - 0.056, 0.026), mat, g, [0, 0, 0]);
      return g;
    };

    (
      [
        [-1.42, -0.72, 0.44],
        [1.42, -0.72, 0.88],
        [-1.42, 0.72, 0.44],
        [1.42, 0.72, 0.88],
      ] as [number, number, number][]
    ).forEach(([fx, fz, h]) => {
      addM(new THREE.BoxGeometry(0.34, 0.036, 0.3), matEmerald, assembly_base_drives, [fx, 0.018, fz]);
      addM(new THREE.BoxGeometry(0.16, h, 0.16), matEmerald, assembly_base_drives, [fx, 0.036 + h / 2, fz]);
    });

    const fSkid = createHBeam(3.05, 0.16, 0.14, matEmerald);
    fSkid.position.set(0, 0.24, 0.72);
    assembly_base_drives.add(fSkid);

    const rSkid = createHBeam(3.05, 0.16, 0.14, matEmerald);
    rSkid.position.set(0, 0.24, -0.72);
    assembly_base_drives.add(rSkid);

    [-1.42, 1.42].forEach((cx) => {
      const c = createHBeam(1.42, 0.16, 0.14, matEmerald);
      c.rotation.y = Math.PI / 2;
      c.position.set(cx, 0.24, 0);
      assembly_base_drives.add(c);
    });

    const cHigh = createHBeam(1.42, 0.16, 0.14, matEmerald);
    cHigh.rotation.y = Math.PI / 2;
    cHigh.position.set(1.42, 0.8, 0);
    assembly_base_drives.add(cHigh);

    (
      [
        [-1.42, 0.54, -0.72],
        [1.42, 0.98, -0.72],
        [-1.42, 0.54, 0.72],
        [1.42, 0.98, 0.72],
      ] as [number, number, number][]
    ).forEach(([rx, ry, rz]) => {
      addM(new THREE.CylinderGeometry(0.135, 0.135, 0.025, 24), matIron, assembly_base_drives, [
        rx,
        ry - 0.06,
        rz,
      ]);
      addM(new THREE.CylinderGeometry(0.115, 0.125, 0.11, 24), matRubber, assembly_base_drives, [
        rx,
        ry,
        rz,
      ]);
      addM(new THREE.CylinderGeometry(0.135, 0.135, 0.025, 24), matIron, assembly_base_drives, [
        rx,
        ry + 0.06,
        rz,
      ]);
    });

    const subFrame = new THREE.Group();
    subFrame.position.set(0, 0.86, 0);
    subFrame.rotation.z = 0.175;
    assembly_base_drives.add(subFrame);
    addM(new THREE.BoxGeometry(3.55, 0.14, 0.12), matEmerald, subFrame, [0, 0.05, 0.72]);
    addM(new THREE.BoxGeometry(3.55, 0.14, 0.12), matEmerald, subFrame, [0, 0.05, -0.72]);
    addM(new THREE.BoxGeometry(2.6, 0.08, 1.32), matEmerald, subFrame, [0, -0.1, 0]);

    const springGeo = makeSpring(0.072, 0.3, 6, 0.017);
    (
      [
        [-1.12, 0.72, 0.68],
        [1.26, 1.18, 0.68],
        [-1.12, 0.72, -0.68],
        [1.26, 1.18, -0.68],
      ] as [number, number, number][]
    ).forEach(([sx, sy, sz]) => {
      addM(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20), matIron, assembly_base_drives, [sx, sy, sz]);
      addM(springGeo, matSpring, assembly_base_drives, [sx, sy + 0.01, sz]);
      addM(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20), matIron, assembly_base_drives, [
        sx,
        sy + 0.31,
        sz,
      ]);
    });

    const createMotor = () => {
      const g = new THREE.Group();
      addM(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 24), matMotor, g);
      addM(new THREE.CylinderGeometry(0.168, 0.168, 0.14, 24), matStainless, g, [0, 0.23, 0]);
      addM(new THREE.CylinderGeometry(0.168, 0.168, 0.14, 24), matStainless, g, [0, -0.23, 0]);
      const finGeo = new THREE.BoxGeometry(0.014, 0.3, 0.045);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const f = addM(finGeo, matMotor, g, [Math.cos(a) * 0.152, 0, Math.sin(a) * 0.152]);
        f.rotation.y = -a;
      }
      addM(new THREE.BoxGeometry(0.24, 0.3, 0.09), matStainlessDark, g, [0.14, 0, 0]);
      addM(new THREE.BoxGeometry(0.11, 0.13, 0.11), matIron, g, [-0.16, 0, 0.04]);
      return g;
    };

    const mLeft = createMotor();
    mLeft.position.set(-2.06, 1.18, 0.18);
    mLeft.rotation.set(0.06, 0.2, 0.28);
    assembly_base_drives.add(mLeft);

    const mRight = createMotor();
    mRight.position.set(2.06, 1.72, -0.15);
    mRight.rotation.set(-0.06, Math.PI + 0.2, -0.25);
    assembly_base_drives.add(mRight);

    // Chutes (Formed Shroud + 4-Sided Pyramid Funnels + Spout Collars)
    addM(
      new THREE.BoxGeometry(0.46, 0.34, 0.84),
      matStainless,
      assembly_base_drives,
      [-1.78, 0.86, 0.3],
      [0, 0, 0.12]
    );
    const cFun = new THREE.CylinderGeometry(0.24, 0.13, 0.42, 4);
    cFun.rotateY(Math.PI / 4);
    addM(cFun, matStainless, assembly_base_drives, [-1.82, 0.56, 0.32]);
    addM(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 20), matStainlessDark, assembly_base_drives, [
      -1.82,
      0.34,
      0.32,
    ]);

    addM(
      new THREE.BoxGeometry(0.42, 0.32, 0.78),
      matStainless,
      assembly_base_drives,
      [1.88, 1.48, 0.2],
      [0, 0, -0.1]
    );
    const rFun = new THREE.CylinderGeometry(0.21, 0.12, 0.48, 4);
    rFun.rotateY(Math.PI / 4);
    addM(rFun, matStainless, assembly_base_drives, [1.9, 1.12, 0.2]);
    addM(new THREE.CylinderGeometry(0.125, 0.125, 0.1, 20), matStainlessDark, assembly_base_drives, [
      1.9,
      0.88,
      0.2,
    ]);

    // 2. SEPARATING DECK (assembly_separating_deck)
    const assembly_separating_deck = new THREE.Group();
    assembly_separating_deck.name = 'assembly_separating_deck';
    machineRoot.add(assembly_separating_deck);

    const deckTilt = new THREE.Group();
    deckTilt.position.set(0, DECK_CENTER_Y, 0);
    assembly_separating_deck.add(deckTilt);

    addM(new THREE.BoxGeometry(DECK_LENGTH, 0.022, DECK_WIDTH), matMesh, deckTilt);
    addM(
      new THREE.BoxGeometry(DECK_LENGTH - 0.18, 0.025, DECK_WIDTH - 0.08),
      matStainlessDark,
      deckTilt,
      [0, -0.16, 0]
    );
    addM(
      new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20),
      matStainless,
      deckTilt,
      [0.15, -0.1, DECK_WIDTH / 2 + 0.04],
      [Math.PI / 2, 0, 0]
    );
    addM(
      new THREE.BoxGeometry(DECK_LENGTH + 0.08, 0.14, 0.055),
      matStainless,
      deckTilt,
      [0, 0.035, DECK_WIDTH / 2 + 0.025]
    );
    addM(
      new THREE.BoxGeometry(DECK_LENGTH + 0.08, 0.14, 0.055),
      matStainless,
      deckTilt,
      [0, 0.035, -DECK_WIDTH / 2 - 0.025]
    );

    const ribShape = new THREE.Shape();
    ribShape.moveTo(0, 0);
    ribShape.lineTo(0.042, 0);
    ribShape.lineTo(0.034, 0.026);
    ribShape.lineTo(0, 0.008);
    ribShape.closePath();
    const ribGeo = new THREE.ExtrudeGeometry(ribShape, {
      depth: DECK_WIDTH - 0.08,
      bevelEnabled: false,
    });
    ribGeo.translate(-0.02, 0.011, -(DECK_WIDTH - 0.08) / 2);
    for (let i = 0; i < 10; i++) {
      addM(ribGeo, matStainless, deckTilt, [-DECK_LENGTH * 0.44 + (i / 9) * (DECK_LENGTH * 0.88), 0, 0]);
    }

    [-1.25, -0.42, 0.42, 1.25].forEach((lx) => {
      addM(new THREE.BoxGeometry(0.08, 0.055, 0.028), matStainlessDark, deckTilt, [
        lx,
        0.03,
        DECK_WIDTH / 2 + 0.066,
      ]);
      addM(
        new THREE.BoxGeometry(0.03, 0.11, 0.024),
        matStainless,
        deckTilt,
        [lx, 0.08, DECK_WIDTH / 2 + 0.086],
        [0.22, 0, 0]
      );
    });

    // 3. UPPER CUTAWAY HOUSING (assembly_upper_housing — FLUSH-WELDED OPEN NOSE WINDOW)
    const assembly_upper_housing = new THREE.Group();
    assembly_upper_housing.name = 'assembly_upper_housing';
    machineRoot.add(assembly_upper_housing);

    const rearShape = new THREE.Shape();
    rearShape.moveTo(-1.92, 0.9);
    rearShape.lineTo(1.94, 1.56);
    rearShape.lineTo(1.94, 2.38);
    rearShape.lineTo(-1.92, 2.18);
    rearShape.closePath();
    addM(
      new THREE.ExtrudeGeometry(rearShape, { depth: 0.06, bevelEnabled: false }),
      matEmeraldHousing,
      assembly_upper_housing,
      [0, 0, -0.78]
    );
    addM(new THREE.BoxGeometry(0.06, 0.88, 1.54), matEmeraldHousing, assembly_upper_housing, [
      1.92,
      1.98,
      -0.02,
    ]);
    addM(new THREE.BoxGeometry(0.56, 0.06, 1.54), matEmeraldHousing, assembly_upper_housing, [
      1.66,
      2.38,
      -0.02,
    ]);
    addM(new THREE.TorusGeometry(0.075, 0.022, 12, 24), matEmerald, assembly_upper_housing, [
      1.34,
      2.46,
      -0.1,
    ]);
    addM(new THREE.BoxGeometry(1.18, 0.46, 0.06), matEmeraldHousing, assembly_upper_housing, [
      0.55,
      2.66,
      -0.74,
    ]);
    addM(new THREE.BoxGeometry(0.06, 0.46, 1.48), matEmeraldHousing, assembly_upper_housing, [
      1.14,
      2.66,
      -0.02,
    ]);
    addM(new THREE.BoxGeometry(0.06, 0.46, 1.48), matEmeraldHousing, assembly_upper_housing, [
      -0.04,
      2.66,
      -0.02,
    ]);
    addM(new THREE.BoxGeometry(0.06, 0.72, 1.54), matEmeraldHousing, assembly_upper_housing, [
      -1.92,
      1.24,
      -0.02,
    ]);

    // Flush-welded sloped front-left nose panel (-1.92, 1.60) -> (-1.36, 2.22)
    const nose = new THREE.Group();
    nose.position.set(-1.64, 1.91, 0.0);
    nose.rotation.z = 0.836;
    assembly_upper_housing.add(nose);
    addM(new THREE.BoxGeometry(0.86, 0.055, 0.34), matEmeraldHousing, nose, [0, 0, -0.6]);
    addM(new THREE.BoxGeometry(0.86, 0.055, 0.34), matEmeraldHousing, nose, [0, 0, 0.6]);
    addM(new THREE.BoxGeometry(0.2, 0.055, 0.9), matEmeraldHousing, nose, [-0.33, 0, 0]);
    addM(new THREE.BoxGeometry(0.2, 0.055, 0.9), matEmeraldHousing, nose, [0.33, 0, 0]);
    addM(new THREE.BoxGeometry(0.5, 0.068, 0.04), matStainlessDark, nose, [0, 0.008, 0.42]);
    addM(new THREE.BoxGeometry(0.5, 0.068, 0.04), matStainlessDark, nose, [0, 0.008, -0.42]);
    addM(new THREE.BoxGeometry(0.04, 0.068, 0.88), matStainlessDark, nose, [-0.23, 0.008, 0]);
    addM(new THREE.BoxGeometry(0.04, 0.068, 0.88), matStainlessDark, nose, [0.23, 0.008, 0]);
    nose.add(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.8), matGlass));

    // 4. ASPIRATION HOOD & FEED HOPPER (assembly_hood_inlet)
    const assembly_hood_inlet = new THREE.Group();
    assembly_hood_inlet.name = 'assembly_hood_inlet';
    machineRoot.add(assembly_hood_inlet);

    const hopper = new THREE.Group();
    hopper.position.set(0.55, 2.94, 0.0);
    assembly_hood_inlet.add(hopper);
    addM(new THREE.BoxGeometry(0.96, 0.045, 1.06), matStainless, hopper, [0, 0.36, 0]);
    addM(new THREE.BoxGeometry(0.84, 0.24, 0.04), matStainless, hopper, [0, 0.24, -0.46]);
    addM(new THREE.BoxGeometry(0.84, 0.24, 0.04), matStainless, hopper, [0, 0.24, 0.46]);
    addM(new THREE.BoxGeometry(0.04, 0.24, 0.96), matStainless, hopper, [-0.4, 0.24, 0]);
    addM(new THREE.BoxGeometry(0.04, 0.24, 0.96), matStainless, hopper, [0.4, 0.24, 0]);
    addM(new THREE.BoxGeometry(0.68, 0.62, 0.04), matStainless, hopper, [0, -0.18, -0.42]);
    addM(new THREE.BoxGeometry(0.04, 0.62, 0.86), matStainless, hopper, [-0.32, -0.18, 0]);
    addM(new THREE.BoxGeometry(0.04, 0.62, 0.86), matStainless, hopper, [0.32, -0.18, 0]);
    const hGlass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.018), matGlass);
    hGlass.position.set(0, -0.18, 0.42);
    hopper.add(hGlass);
    const hopperPileMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.7 });
    addM(new THREE.BoxGeometry(0.56, 0.18, 0.72), hopperPileMat, hopper, [0, 0.04, 0]);

    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(-1.38, 2.22);
    hoodShape.lineTo(-0.04, 2.28);
    hoodShape.lineTo(-0.04, 2.94);
    hoodShape.lineTo(-0.76, 2.94);
    hoodShape.lineTo(-1.38, 2.48);
    hoodShape.closePath();
    addM(
      new THREE.ExtrudeGeometry(hoodShape, { depth: 0.045, bevelEnabled: false }),
      matStainless,
      assembly_hood_inlet,
      [0, 0, -0.74]
    );
    addM(new THREE.BoxGeometry(0.76, 0.045, 1.48), matStainless, assembly_hood_inlet, [-0.4, 2.94, 0]);
    addM(
      new THREE.BoxGeometry(0.84, 0.045, 1.48),
      matStainless,
      assembly_hood_inlet,
      [-1.06, 2.68, 0],
      [0, 0, 0.64]
    );
    addM(new THREE.BoxGeometry(0.06, 0.7, 1.52), matStainlessDark, assembly_hood_inlet, [-0.04, 2.62, 0]);
    addM(
      new THREE.BoxGeometry(0.54, 0.03, 1.24),
      matStainlessDark,
      assembly_hood_inlet,
      [-0.54, 2.4, -0.04],
      [0, 0, -0.28]
    );
    addM(
      new THREE.BoxGeometry(0.42, 0.03, 1.24),
      matStainlessDark,
      assembly_hood_inlet,
      [-0.95, 2.24, -0.04],
      [0, 0, 0.16]
    );

    const duct = new THREE.Group();
    duct.position.set(-1.08, 2.74, 0);
    duct.rotation.z = 0.64;
    assembly_hood_inlet.add(duct);
    addM(new THREE.CylinderGeometry(0.26, 0.27, 0.28, 32, 1, true), matStainless, duct, [0, 0.12, 0]);
    addM(
      new THREE.TorusGeometry(0.268, 0.022, 12, 32),
      matStainlessDark,
      duct,
      [0, 0.25, 0],
      [Math.PI / 2, 0, 0]
    );

    const assemblies: Record<AssemblyKey, THREE.Group> = {
      base: assembly_base_drives,
      deck: assembly_separating_deck,
      housing: assembly_upper_housing,
      hood: assembly_hood_inlet,
    };

    // =========================================================================
    // DUAL-STREAM 3-PHASE PARTICLE PHYSICS (SMOOTH KERNELS + STONES + AIRFLOW)
    // =========================================================================
    const GRAIN_COUNT = 520;
    const STONE_COUNT = 160;
    const grainGeo = new THREE.SphereGeometry(0.028, 14, 12);
    grainGeo.scale(1.35, 0.65, 1.05); // Smooth flat-dent White Maize silhouette
    const grainMat = new THREE.MeshStandardMaterial({
      color: 0xf6f3eb,
      roughness: 0.52,
      metalness: 0.04,
    });
    const grainMesh = new THREE.InstancedMesh(grainGeo, grainMat, GRAIN_COUNT);
    grainMesh.castShadow = true;
    grainMesh.receiveShadow = true;
    grainMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(grainMesh);

    const stoneGeo = new THREE.DodecahedronGeometry(0.04, 0);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x4b4e53,
      roughness: 0.85,
      metalness: 0.12,
    });
    const stoneMesh = new THREE.InstancedMesh(stoneGeo, stoneMat, STONE_COUNT);
    stoneMesh.castShadow = true;
    stoneMesh.receiveShadow = true;
    stoneMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(stoneMesh);

    const getDeckY = (x: number, tiltDegVal: number) =>
      DECK_CENTER_Y + x * Math.tan((tiltDegVal * Math.PI) / 180);

    const dummy = new THREE.Object3D();
    const grains = Array.from({ length: GRAIN_COUNT }, () => ({
      phase: Math.random() < 0.2 ? 0 : Math.random() < 0.82 ? 1 : 2,
      x: 0.3 + Math.random() * 0.5,
      y: 1.8 + Math.random() * 1.1,
      z: (Math.random() - 0.5) * 0.82,
      vx: -0.8,
      vy: -1.2,
      fh: 0.06 + Math.random() * 0.15,
      seed: Math.random() * 6.28,
      rx: Math.random() * 3,
      ry: Math.random() * 3,
      rz: Math.random() * 3,
      sc: 0.85 + Math.random() * 0.32,
    }));
    grains.forEach((g) => {
      if (g.phase === 1) {
        g.x = -1.7 + Math.random() * 2.45;
        g.y = getDeckY(g.x, 7.0) + g.fh;
      } else if (g.phase === 2) {
        g.x = -1.8;
        g.y = 0.34 + Math.random() * 0.7;
        g.z = 0.32;
      }
    });

    const stones = Array.from({ length: STONE_COUNT }, () => ({
      phase: Math.random() < 0.18 ? 0 : Math.random() < 0.84 ? 1 : 2,
      x: 0.34 + Math.random() * 0.42,
      y: 1.8 + Math.random() * 1.1,
      z: (Math.random() - 0.5) * 0.78,
      vx: 0.32,
      vy: -1.8,
      seed: Math.random() * 6.28,
      rx: Math.random() * 3,
      ry: Math.random() * 3,
      rz: Math.random() * 3,
      sx: 0.75 + Math.random() * 0.6,
      sy: 0.65 + Math.random() * 0.5,
      sz: 0.75 + Math.random() * 0.6,
    }));
    stones.forEach((s) => {
      if (s.phase === 1) {
        s.x = 0.25 + Math.random() * 1.45;
        s.y = getDeckY(s.x, 7.0) + 0.036;
      } else if (s.phase === 2) {
        s.x = 1.9;
        s.y = 0.85 + Math.random() * 0.82;
        s.z = 0.2;
      }
    });

    const airflowGroup = new THREE.Group();
    scene.add(airflowGroup);
    const airArrows: {
      mesh: THREE.Group;
      mat: THREE.MeshBasicMaterial;
      bx: number;
      bz: number;
      p: number;
    }[] = [];
    const shaftG = new THREE.CylinderGeometry(0.011, 0.011, 0.26, 10);
    const headG = new THREE.ConeGeometry(0.032, 0.09, 12);
    for (let ix = 0; ix < 8; ix++) {
      for (let iz = 0; iz < 2; iz++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x0e8a56,
          transparent: true,
          opacity: 0.55,
        });
        const g = new THREE.Group();
        const sh = new THREE.Mesh(shaftG, mat);
        sh.position.y = 0.13;
        const hd = new THREE.Mesh(headG, mat);
        hd.position.y = 0.29;
        g.add(sh, hd);
        airflowGroup.add(g);
        airArrows.push({
          mesh: g,
          mat,
          bx: -1.35 + ix * 0.38,
          bz: (iz - 0.5) * 0.55,
          p: (ix * 0.15 + iz * 0.4) % 1,
        });
      }
    }

    // =========================================================================
    // 60FPS ANIMATION LOOP + DIRECT DOM PIN PROJECTION (ZERO REACT JITTER)
    // =========================================================================
    const clock = new THREE.Clock();
    const tmpV = new THREE.Vector3();
    let simT = 0;
    let animId = 0;
    let prevXray = false;
    let prevProd: ProductType = 'maize';

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const st = simStateRef.current;
      const rawDt = Math.min(clock.getDelta(), 0.05);
      const dt = rawDt * st.speed;
      simT += dt;

      // Sync X-Ray & Product Material changes cleanly
      if (st.xray !== prevXray) {
        prevXray = st.xray;
        matEmeraldHousing.transparent = st.xray;
        matEmeraldHousing.opacity = st.xray ? 0.22 : 1.0;
        matEmeraldHousing.depthWrite = !st.xray;
        matEmeraldHousing.needsUpdate = true;
      }
      if (st.product !== prevProd) {
        prevProd = st.product;
        const hex = st.product === 'maize' ? 0xf6f3eb : 0xd8b26e;
        grainMat.color.setHex(hex);
        hopperPileMat.color.setHex(hex);
      }

      // Smooth Exploded View Interpolation
      st.explodeCurrent += (st.explodeTarget - st.explodeCurrent) * Math.min(1, rawDt * 7.5);
      const e = st.explodeCurrent;
      assembly_base_drives.position.set(0, 0, 0);
      assembly_separating_deck.position.set(0, 0.4 * e, 0);
      assembly_upper_housing.position.set(0, 1.1 * e, -0.8 * e);
      assembly_hood_inlet.position.set(0, 2.2 * e, 0);

      const deckRad = (st.tiltDeg * Math.PI) / 180;
      deckTilt.rotation.z = deckRad;
      const vib = st.speed > 0 ? Math.sin(simT * 42) * 0.01 : 0;
      deckTilt.position.set(vib, DECK_CENTER_Y + vib * 0.4, 0);

      const deckOffY = assembly_separating_deck.position.y;
      const hoodOffY = assembly_hood_inlet.position.y;
      const isLowAir = st.suctionPa < 450;
      const isHighAir = st.suctionPa > 550;

      // Update 520 Grains (Phase 0 Falling Stream -> Phase 1 Air Cushion -> Phase 2 Outlet Chute)
      for (let i = 0; i < GRAIN_COUNT; i++) {
        const g = grains[i];
        if (dt > 0) {
          if (g.phase === 0) {
            g.vy -= 4.8 * dt;
            g.y += g.vy * dt;
            const land = getDeckY(g.x, st.tiltDeg) + (isLowAir ? 0.03 : g.fh);
            if (g.y <= land) {
              g.y = land;
              g.phase = 1;
              g.vx = -0.82;
            }
          } else if (g.phase === 1) {
            if (isHighAir && i % 3 === 0) {
              g.y += 1.65 * dt;
              g.x += (-1.05 - g.x) * 1.4 * dt;
              if (g.y > 2.85) {
                g.phase = 0;
                g.x = 0.3 + Math.random() * 0.5;
                g.y = 2.95;
                g.vy = -1.0;
              }
            } else {
              g.x += (isLowAir ? -0.45 : -0.95) * (st.tiltDeg / 7.0) * dt;
              const bob = isLowAir ? 0.006 : Math.sin(simT * 11 + g.seed) * 0.03;
              g.y = getDeckY(g.x, st.tiltDeg) + (isLowAir ? 0.03 : g.fh) + bob;
              if (g.x <= -1.7) {
                g.phase = 2;
                g.vy = -0.8;
              }
            }
          } else {
            g.x += (-1.82 - g.x) * 3.0 * dt;
            g.z += (0.32 - g.z) * 2.5 * dt;
            g.vy -= 5.2 * dt;
            g.y += g.vy * dt;
            if (g.y < 0.28) {
              g.phase = 0;
              g.x = 0.3 + Math.random() * 0.5;
              g.y = 2.95;
              g.z = (Math.random() - 0.5) * 0.72;
              g.vy = -1.0;
            }
          }
        }
        const exY =
          g.phase === 0
            ? hoodOffY * Math.max(0, (g.y - 1.6) / 1.4)
            : g.phase === 1
              ? deckOffY
              : 0;
        dummy.position.set(g.x, g.y + exY, g.z);
        dummy.rotation.set(g.rx + simT, g.ry, g.rz);
        dummy.scale.setScalar(g.sc);
        dummy.updateMatrix();
        grainMesh.setMatrixAt(i, dummy.matrix);
      }
      grainMesh.instanceMatrix.needsUpdate = true;

      // Update 160 Heavy Stones (Phase 0 Falling Stream -> Phase 1 Uphill Mesh Grip -> Phase 2 Stone Trap)
      for (let i = 0; i < STONE_COUNT; i++) {
        const s = stones[i];
        if (dt > 0) {
          if (s.phase === 0) {
            s.vy -= 6.4 * dt;
            s.y += s.vy * dt;
            const dY = getDeckY(s.x, st.tiltDeg) + 0.036;
            if (s.y <= dY) {
              s.y = dY;
              s.phase = 1;
            }
          } else if (s.phase === 1) {
            if (isLowAir && i % 2 === 0) {
              s.x -= 0.42 * dt;
              s.y = getDeckY(s.x, st.tiltDeg) + 0.034;
              if (s.x <= -1.7) {
                s.phase = 0;
                s.x = 0.34 + Math.random() * 0.42;
                s.y = 2.95;
                s.vy = -1.4;
              }
            } else {
              const hop = Math.abs(Math.sin(simT * 21 + s.seed));
              s.x += 0.34 * (0.6 + 0.85 * hop) * (7.0 / st.tiltDeg) * dt;
              s.y = getDeckY(s.x, st.tiltDeg) + 0.034 + hop * 0.02;
              if (s.x >= 1.72) {
                s.phase = 2;
                s.vy = -0.6;
              }
            }
          } else {
            s.x += (1.9 - s.x) * 3.0 * dt;
            s.z += (0.2 - s.z) * 2.5 * dt;
            s.vy -= 6.0 * dt;
            s.y += s.vy * dt;
            if (s.y < 0.8) {
              s.phase = 0;
              s.x = 0.34 + Math.random() * 0.42;
              s.y = 2.95;
              s.z = (Math.random() - 0.5) * 0.68;
              s.vy = -1.4;
            }
          }
        }
        const exY =
          s.phase === 0
            ? hoodOffY * Math.max(0, (s.y - 1.6) / 1.4)
            : s.phase === 1
              ? deckOffY
              : 0;
        dummy.position.set(s.x, s.y + exY, s.z);
        dummy.rotation.set(s.rx, s.ry, s.rz - simT);
        dummy.scale.set(s.sx, s.sy, s.sz);
        dummy.updateMatrix();
        stoneMesh.setMatrixAt(i, dummy.matrix);
      }
      stoneMesh.instanceMatrix.needsUpdate = true;

      // Update Curved-Pull Stemmed Airflow Arrows
      airflowGroup.visible = st.showAirflow;
      if (st.showAirflow) {
        const airSpeed = 0.35 + ((st.suctionPa - 380) / 240) * 0.45;
        for (let i = 0; i < airArrows.length; i++) {
          const a = airArrows[i];
          a.p = (a.p + airSpeed * dt) % 1;
          const t = a.p;
          const y0 = getDeckY(a.bx, st.tiltDeg) - 0.18 + deckOffY;
          const y1 = 2.75 + hoodOffY * 0.85;
          const pull = t * t * 0.55;
          a.mesh.position.set(
            a.bx + (-1.08 - a.bx) * pull,
            y0 + (y1 - y0) * t,
            a.bz * (1 - pull * 0.4)
          );
          a.mat.opacity = Math.sin(t * Math.PI) * 0.65;
        }
      }

      // Smooth Camera Glide
      if (st.camAnim) {
        const a = Math.min(1, rawDt * 4.5);
        camera.position.lerp(st.camGoalPos, a);
        controls.target.lerp(st.camGoalTarget, a);
        if (
          camera.position.distanceTo(st.camGoalPos) < 0.02 &&
          controls.target.distanceTo(st.camGoalTarget) < 0.02
        ) {
          st.camAnim = false;
        }
      }

      controls.update();

      // Direct 60fps DOM Pin Projection
      const w = container.clientWidth;
      const h = container.clientHeight;
      for (let idx = 0; idx < PIN_DATA.length; idx++) {
        const p = PIN_DATA[idx];
        const el = pinMarkerRefs.current[idx];
        if (!el) continue;
        tmpV.set(p.localAnchor[0], p.localAnchor[1], p.localAnchor[2]);
        assemblies[p.assemblyKey].localToWorld(tmpV);
        tmpV.project(camera);
        if (tmpV.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        } else {
          const sx = ((tmpV.x * 0.5 + 0.5) * w).toFixed(1);
          const sy = ((-tmpV.y * 0.5 + 0.5) * h).toFixed(1);
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate(-50%, -50%) translate3d(${sx}px, ${sy}px, 0)`;
        }
      }

      renderer.render(scene, camera);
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
      controls.removeEventListener('start', onControlsStart);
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
      brushedTex.dispose();
      wireMeshTex.dispose();
      springGeo.dispose();
      ribGeo.dispose();
      grainGeo.dispose();
      stoneGeo.dispose();
      shaftG.dispose();
      headG.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activePin = activePinIdx !== null ? PIN_DATA[activePinIdx] : null;

  const regimeStatus =
    suctionPa < 450
      ? {
          text: 'Low suction (<450 Pa): Stones contaminating clean grain outlet',
          cls: 'bg-[#FEF6E7] border-[#F2C97D] text-[#B45309]',
        }
      : suctionPa > 550
        ? {
            text: 'Excessive suction (>550 Pa): Clean grain pulled into exhaust hood',
            cls: 'bg-[#FDECEC] border-[#F2B5B5] text-[#C62828]',
          }
        : {
            text: `Optimal fluidization (${suctionPa} Pa • >99.5% stone removal)`,
            cls: 'bg-[#ECF8F1] border-[#B7DFC9] text-[#00382B]',
          };

  const quizCorrectCount = PIN_DATA.reduce(
    (acc, p, idx) => (quizAnswers[idx] === p.quiz.correct ? acc + 1 : acc),
    0
  );

  const openQuizAt = (stepIdx?: number) => {
    if (typeof stepIdx === 'number' && stepIdx >= 0 && stepIdx < PIN_DATA.length) {
      setQuizStep(stepIdx);
    }
    setQuizOpen(true);
  };

  const finishAndSaveQuiz = () => {
    const stars =
      quizCorrectCount === 5 ? 5 : quizCorrectCount >= 4 ? 4 : quizCorrectCount >= 3 ? 3 : 2;
    saveModuleProgress('dry-destoner-w3-dia14', {
      completed: true,
      score: quizCorrectCount,
      total: PIN_DATA.length,
      stars,
      badgeEarned: 'Dry Destoner Specialist',
      completedAt: new Date().toISOString(),
    });
    setQuizStep(5);
    onQuizCompleted?.();
  };

  const formatSec = (s: number) => {
    if (!Number.isFinite(s) || s <= 0) return '0:00';
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="relative h-[80vh] min-h-[650px] w-full overflow-hidden rounded-2xl border border-[#D8E1DB] bg-[#F6F7F4] shadow-sm select-none">
      {/* Hidden HTML5 Audio Element (Strictly Approved South African ElevenLabs MP3s) */}
      <audio ref={audioRef} preload="none" />

      {/* 3D WebGL Studio Mount */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* ================= FLOATING TOP GLASS HUD + FLOW-POSITIONED STATUS & INSTRUCTOR CARD ================= */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-col gap-2">
        <header
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.93)', color: '#0D1B14' }}
          className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8E1DB] px-3 py-2 shadow-[0_4px_18px_rgba(13,27,20,0.06)] backdrop-blur-md"
        >
        <div className="flex items-center gap-2.5">
          <div
            style={{ backgroundColor: '#00382B', color: '#FDB813' }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg font-display text-xs font-extrabold tracking-wide"
          >
            SG
          </div>
          <div>
            <h2
              style={{ color: '#00382B' }}
              className="font-display text-[13.5px] font-extrabold leading-tight"
            >
              Dry Destoner (120/120 Series)
            </h2>
            <span style={{ color: '#475A50' }} className="block text-[11px]">
              SAGMA Module W3 &bull; Density Separation Lab
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Suction Pressure Pill */}
          <div
            style={{ backgroundColor: '#F4F6F4', color: '#475A50' }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E1DB] px-2 py-1 text-[11px] font-semibold"
          >
            <span>Suction</span>
            <input
              type="range"
              min={380}
              max={620}
              step={5}
              value={suctionPa}
              onChange={(e) => setSuctionPa(Number(e.target.value))}
              className="h-1 w-[70px] accent-[#005A32] cursor-pointer"
            />
            <span style={{ color: '#00382B' }} className="min-w-[40px] text-right font-bold tabular-nums">
              {suctionPa} Pa
            </span>
          </div>

          {/* Deck Inclination Pill */}
          <div
            style={{ backgroundColor: '#F4F6F4', color: '#475A50' }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E1DB] px-2 py-1 text-[11px] font-semibold"
          >
            <span>Tilt</span>
            <input
              type="range"
              min={4}
              max={9}
              step={0.5}
              value={tiltDeg}
              onChange={(e) => setTiltDeg(Number(e.target.value))}
              className="h-1 w-[64px] accent-[#005A32] cursor-pointer"
            />
            <span style={{ color: '#00382B' }} className="min-w-[30px] text-right font-bold tabular-nums">
              {tiltDeg.toFixed(1)}&deg;
            </span>
          </div>

          {/* Exploded View Toggle + Slider Pill */}
          <div
            style={{ backgroundColor: '#F4F6F4', color: '#475A50' }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E1DB] px-1.5 py-1 text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setExplodePct((p) => (p > 5 ? 0 : 100))}
              style={
                explodePct > 0
                  ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                  : { backgroundColor: '#FFFFFF', color: '#0D1B14' }
              }
              className="rounded-md border border-[#D8E1DB] px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Explode
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={explodePct}
              onChange={(e) => setExplodePct(Number(e.target.value))}
              className="h-1 w-[64px] accent-[#005A32] cursor-pointer"
            />
            <span style={{ color: '#00382B' }} className="min-w-[30px] text-right font-bold tabular-nums">
              {explodePct}%
            </span>
          </div>

          {/* Product Toggle (White Maize default <-> Soft Wheat) */}
          <button
            type="button"
            onClick={() => setProduct((p) => (p === 'maize' ? 'wheat' : 'maize'))}
            style={{ backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }}
            className="rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer"
          >
            {product === 'maize' ? 'White Maize' : 'Soft Wheat'}
          </button>

          {/* Airflow Vectors Toggle */}
          <button
            type="button"
            onClick={() => setShowAirflow((v) => !v)}
            style={
              showAirflow
                ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                : { backgroundColor: '#FFFFFF', color: '#0D1B14' }
            }
            className="rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer"
          >
            Airflow
          </button>

          {/* X-Ray Housing Toggle */}
          <button
            type="button"
            onClick={() => setXray((v) => !v)}
            style={
              xray
                ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                : { backgroundColor: '#FFFFFF', color: '#0D1B14' }
            }
            className="rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer"
          >
            X-Ray
          </button>

          {/* Speed Toggle (1x / 0.25x / Paused) */}
          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.25 : s === 0.25 ? 0 : 1))}
            style={
              speed !== 1
                ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                : { backgroundColor: '#FFFFFF', color: '#0D1B14' }
            }
            className="rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer"
          >
            {speed === 1 ? 'Speed: 1x' : speed === 0.25 ? 'Speed: 0.25x' : 'Paused'}
          </button>

          {/* Technical Specs Button */}
          <button
            type="button"
            onClick={() => setSpecsOpen(true)}
            style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold hover:border-[#005A32] transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#005A32]" />
            <span>Specs</span>
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              if (audioRef.current) audioRef.current.muted = next;
            }}
            title={muted ? 'Unmute voiceover audio' : 'Mute voiceover audio'}
            style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
            className="rounded-lg border border-[#D8E1DB] p-1.5 hover:border-[#005A32] transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#C62828]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#005A32]" />
            )}
          </button>

          {/* Reset Camera */}
          <button
            type="button"
            onClick={resetCamera}
            style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold hover:border-[#005A32] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>

          {/* Gold Quiz Pill */}
          <button
            type="button"
            onClick={() => openQuizAt(0)}
            style={{ backgroundColor: '#FFF8E6', borderColor: '#E2B857', color: '#7C5300' }}
            className="rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold hover:brightness-95 transition-all cursor-pointer"
          >
            Quiz ({quizCorrectCount}/5)
          </button>
        </div>
        </header>

        {/* Sub-HUD Row: Live Fluidization Status Pill (Left) + Slide-In Instructor Audio Card (Right) */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`pointer-events-none rounded-full border px-3 py-1.5 text-[11.5px] font-semibold shadow-xs transition-colors ${regimeStatus.cls}`}
          >
            {regimeStatus.text}
          </div>

          {activePin && activePinIdx !== null && (
            <section
              style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
              className="pointer-events-auto w-[355px] max-w-[calc(100vw-36px)] max-h-[calc(80vh-155px)] overflow-y-auto rounded-2xl border border-[#D8E1DB] p-4 shadow-[0_14px_36px_rgba(13,27,20,0.16)]"
            >
              <div className="mb-2.5 flex items-start justify-between gap-2">
                <div>
                  <span
                    style={{ backgroundColor: '#E8F3EE', color: '#005A32' }}
                    className="mb-1 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  >
                    Pin {activePin.id} of 5
                  </span>
                  <h3 className="font-display text-[15px] font-extrabold leading-snug">
                    {activePin.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePinIdx(null)}
                  style={{ backgroundColor: '#F6F7F4', color: '#475A50' }}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#D8E1DB] hover:bg-[#E8F3EE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* SAGMA Portrait + Role */}
              <div
                style={{ backgroundColor: '#F6F7F4' }}
                className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-[#D8E1DB] p-2.5"
              >
                <img
                  src={activePin.avatarUrl}
                  alt={activePin.instructor}
                  className="h-10 w-10 shrink-0 rounded-full border border-[#005A32]/30 object-cover"
                />
                <div>
                  <strong className="block text-[12.5px] font-bold">{activePin.instructor}</strong>
                  <span style={{ color: '#475A50' }} className="text-[11px]">
                    {activePin.role}
                  </span>
                </div>
              </div>

              {/* ElevenLabs HTML5 Audio Player & Scrub Bar */}
              <div
                style={{ backgroundColor: '#F4F7F5' }}
                className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-[#D8E1DB] px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    const a = audioRef.current;
                    if (!a) return;
                    if (a.paused) {
                      a.play()
                        .then(() => setIsAudioPlaying(true))
                        .catch(() => {});
                    } else {
                      a.pause();
                      setIsAudioPlaying(false);
                    }
                  }}
                  style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg cursor-pointer"
                  title={isAudioPlaying ? 'Pause voiceover' : 'Play voiceover'}
                >
                  {isAudioPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 ml-0.5" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={audioProgress}
                  onChange={(e) => {
                    const pct = Number(e.target.value);
                    setAudioProgress(pct);
                    const a = audioRef.current;
                    if (a && a.duration > 0) {
                      a.currentTime = (pct / 100) * a.duration;
                    }
                  }}
                  className="h-1.5 flex-1 accent-[#005A32] cursor-pointer"
                />

                <span
                  style={{ color: '#475A50' }}
                  className="text-[10.5px] font-semibold tabular-nums"
                >
                  {formatSec(audioCurrentSec)} / {formatSec(audioDuration)}
                </span>
              </div>

              {/* Transcript Box */}
              <p
                style={{ backgroundColor: '#FAFBFA', color: '#0D1B14' }}
                className="mb-3 rounded-r-lg border-l-[3px] border-[#005A32] px-3 py-2.5 text-[12.5px] leading-relaxed select-text"
              >
                {activePin.script}
              </p>

              {/* Card Footer */}
              <div className="flex items-center justify-between gap-2 border-t border-[#D8E1DB] pt-2.5">
                <button
                  type="button"
                  onClick={() => openQuizAt(activePinIdx)}
                  style={{ backgroundColor: '#FFF8E6', borderColor: '#E2B857', color: '#7C5300' }}
                  className="rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer"
                >
                  Answer Q{activePin.id}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectPin((activePinIdx + 4) % 5, true)}
                    style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                    className="rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#E8F3EE] cursor-pointer"
                  >
                    &larr; Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPin((activePinIdx + 1) % 5, true)}
                    style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                    className="rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#004626] cursor-pointer"
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* ================= FLOATING BOTTOM-LEFT PHYSICS LEGEND ================= */}
      <aside
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.92)', color: '#475A50' }}
        className="pointer-events-none absolute bottom-[68px] left-3.5 z-15 hidden flex-col gap-1.5 rounded-xl border border-[#D8E1DB] px-3 py-2 text-[11px] shadow-xs backdrop-blur-md md:flex"
      >
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
            style={{ backgroundColor: product === 'maize' ? '#F6F3EB' : '#D8B26E' }}
          />
          <span>
            {product === 'maize'
              ? 'White Maize (Fluidized, Downhill -X)'
              : 'Soft Wheat (Fluidized, Downhill -X)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
            style={{ backgroundColor: '#4B4E53' }}
          />
          <span>Heavy Stones / Glass (Mesh Grip, Uphill +X)</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
            style={{ backgroundColor: '#0E8A56' }}
          />
          <span>Upward Aspiration Air Stream (~{suctionPa} Pa)</span>
        </div>
      </aside>

      {/* ================= 3D-PROJECTED PINS LAYER (HOVER LABELS + 60FPS REFS) ================= */}
      <div className="pointer-events-none absolute inset-0 z-12 overflow-hidden">
        {PIN_DATA.map((pin, idx) => {
          const isActive = activePinIdx === idx;
          return (
            <button
              key={pin.id}
              ref={(el) => {
                pinMarkerRefs.current[idx] = el;
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectPin(idx, true);
              }}
              className="group absolute top-0 left-0 flex items-center gap-1.5 cursor-pointer"
              style={{ transform: 'translate(-50%, -50%)', opacity: 0 }}
            >
              <span
                style={
                  isActive
                    ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#FDB813' }
                    : { backgroundColor: '#FFFFFF', color: '#00382B', borderColor: '#005A32' }
                }
                className={`grid h-7 w-7 place-items-center rounded-full border-2 font-display text-xs font-extrabold shadow-[0_4px_12px_rgba(0,56,43,0.24)] transition-transform duration-150 group-hover:scale-115 ${
                  isActive ? 'scale-115' : ''
                }`}
              >
                {pin.id}
              </span>
              <span
                style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                className={`pointer-events-none rounded-md border border-[#D8E1DB] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shadow-md transition-all duration-150 ${
                  isActive
                    ? 'translate-x-0 opacity-100'
                    : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {pin.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================= FLOATING SINGLE-ROW BOTTOM PIN DOCK + 2-MIN GUIDED TOUR ================= */}
      <nav className="absolute bottom-3 left-1/2 z-20 max-w-[calc(100%-20px)] -translate-x-1/2">
        <div
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.93)' }}
          className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[#D8E1DB] px-2 py-1.5 shadow-[0_6px_20px_rgba(13,27,20,0.08)] backdrop-blur-md"
        >
          {PIN_DATA.map((pin, idx) => {
            const isActive = activePinIdx === idx;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => selectPin(idx, true)}
                style={
                  isActive
                    ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                    : { backgroundColor: '#FFFFFF', color: '#0D1B14' }
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E1DB] px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors hover:border-[#005A32] cursor-pointer"
              >
                <span
                  style={
                    isActive
                      ? { backgroundColor: '#FDB813', color: '#00382B' }
                      : { backgroundColor: '#E8F3EE', color: '#00382B' }
                  }
                  className="grid h-[18px] w-[18px] place-items-center rounded-full text-[10.5px] font-extrabold"
                >
                  {pin.id}
                </span>
                <span className="hidden sm:inline">{pin.shortLabel}</span>
              </button>
            );
          })}

          {/* Right-End 2-Min Guided Tour Button */}
          <button
            type="button"
            onClick={tourActive ? stopGuidedTour : startGuidedTour}
            style={
              tourActive
                ? { backgroundColor: '#C62828', color: '#FFFFFF', borderColor: '#C62828' }
                : { backgroundColor: '#00382B', color: '#FDB813', borderColor: '#00382B' }
            }
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-bold whitespace-nowrap transition-opacity hover:opacity-95 cursor-pointer"
          >
            {tourActive ? (
              <Square className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Compass className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{tourActive ? 'Stop Tour' : '2-Min Guided Tour'}</span>
          </button>

          {tourActive && activePinIdx !== null && activePinIdx < PIN_DATA.length - 1 && (
            <button
              type="button"
              onClick={() => selectPin(activePinIdx + 1, true)}
              style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8E1DB] px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              title="Skip to next pin"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </nav>

      {/* ================= ANONYMOUS TECHNICAL SPECIFICATIONS MODAL ================= */}
      {specsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/55 p-4 backdrop-blur-xs">
          <div
            style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
            className="w-full max-w-3xl rounded-2xl border border-[#D8E1DB] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D8E1DB] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold" style={{ color: '#00382B' }}>
                  Dry Destoner (120/120 Series) Technical Specifications
                </h2>
                <p className="text-xs" style={{ color: '#475A50' }}>
                  SAGMA Module W3 &bull; Page 35 &bull; Diagram 14 &bull; 50 Hz South African Grid
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSpecsOpen(false)}
                className="rounded-lg p-1.5 hover:bg-[#E8F3EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr
                    className="border-b border-[#D8E1DB] text-xs font-semibold"
                    style={{ color: '#475A50' }}
                  >
                    <th className="py-2.5 pr-4">Parameter</th>
                    <th className="px-3 py-2.5">65/120 E</th>
                    <th className="px-3 py-2.5">65/120</th>
                    <th className="py-2.5 pl-3" style={{ color: '#005A32' }}>
                      120/120 (Active)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8E1DB]/60 text-xs">
                  <tr>
                    <td className="py-2.5 font-medium">White Maize Throughput</td>
                    <td className="px-3">4.5 t/h</td>
                    <td className="px-3">4.5–9 t/h</td>
                    <td className="pl-3 font-semibold">9–16.5 t/h</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Soft Wheat Throughput</td>
                    <td className="px-3">6 t/h</td>
                    <td className="px-3">6–12 t/h</td>
                    <td className="pl-3 font-semibold">12–22 t/h</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Durum Wheat Throughput</td>
                    <td className="px-3">4 t/h</td>
                    <td className="px-3">4–8 t/h</td>
                    <td className="pl-3 font-semibold">8–14.5 t/h</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Aspiration Air Volume</td>
                    <td className="px-3">70 m&sup3;/min</td>
                    <td className="px-3">70 m&sup3;/min</td>
                    <td className="pl-3 font-semibold">130 m&sup3;/min</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Negative Air Pressure</td>
                    <td className="px-3" colSpan={3}>
                      12 mbar (~500 Pa across stoning deck; optimal 450–550 Pa)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Vibratory Drive (1,440 RPM)</td>
                    <td className="px-3">1 &times; 0.3 kW</td>
                    <td className="px-3">1 &times; 0.3 kW</td>
                    <td className="pl-3 font-semibold">2 &times; 0.3 kW</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">Net Weight</td>
                    <td className="px-3">310 kg</td>
                    <td className="px-3">400 kg</td>
                    <td className="pl-3 font-semibold">600 kg</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">120/120 Dimensions &amp; Screen</td>
                    <td className="px-3" colSpan={3}>
                      1,600 mm (L) &times; 1,540 mm (W) &times; 1,445–1,805 mm (H) &bull; Screen: 120 &times; 120 cm
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP-BY-STEP 5-QUESTION QUIZ MODAL ================= */}
      {quizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/50 p-4 backdrop-blur-xs">
          <div
            style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
            className="flex max-h-[88vh] w-[600px] max-w-full flex-col overflow-hidden rounded-2xl border border-[#D8E1DB] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D8E1DB] px-5 py-3.5">
              <h2 className="font-display text-base font-extrabold" style={{ color: '#00382B' }}>
                SAGMA Dry Destoner — 5-Question Assessment
              </h2>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                style={{ backgroundColor: '#F6F7F4', color: '#475A50' }}
                className="grid h-7 w-7 place-items-center rounded-lg border border-[#D8E1DB] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Stepper Pills (Q1 - Q5 + Results) */}
            <div
              style={{ backgroundColor: '#F6F7F4' }}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E1DB] px-5 py-2.5"
            >
              <div className="flex flex-wrap gap-1.5">
                {PIN_DATA.map((p, i) => {
                  const ans = quizAnswers[i];
                  const isCurrent = quizStep === i;
                  let styleObj: React.CSSProperties = {
                    backgroundColor: '#FFFFFF',
                    color: '#475A50',
                    borderColor: '#D8E1DB',
                  };
                  if (isCurrent) {
                    styleObj = { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' };
                  } else if (ans !== null) {
                    styleObj =
                      ans === p.quiz.correct
                        ? { backgroundColor: '#E8F3EE', color: '#00382B', borderColor: '#005A32' }
                        : { backgroundColor: '#FDECEC', color: '#C62828', borderColor: '#C62828' };
                  }
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setQuizStep(i)}
                      style={styleObj}
                      className="rounded-lg border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
                    >
                      Q{i + 1}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={finishAndSaveQuiz}
                  style={
                    quizStep === 5
                      ? { backgroundColor: '#005A32', color: '#FFFFFF', borderColor: '#005A32' }
                      : { backgroundColor: '#FFFFFF', color: '#475A50', borderColor: '#D8E1DB' }
                  }
                  className="rounded-lg border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
                >
                  Results
                </button>
              </div>
              <span style={{ color: '#005A32' }} className="text-xs font-bold">
                Score: {quizCorrectCount} / 5
              </span>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {quizStep < 5 ? (
                (() => {
                  const pin = PIN_DATA[quizStep];
                  const chosen = quizAnswers[quizStep];
                  return (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ backgroundColor: '#E8F3EE', color: '#005A32' }}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        >
                          Question {quizStep + 1} of 5 &bull; Pin {pin.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizOpen(false);
                            selectPin(quizStep, false);
                          }}
                          style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                          className="rounded-lg border border-[#D8E1DB] px-2.5 py-1 text-[11.5px] font-semibold hover:border-[#005A32] hover:bg-[#E8F3EE] cursor-pointer"
                        >
                          Focus 3D Part (Pin {pin.id})
                        </button>
                      </div>

                      <h3 className="my-3 font-display text-[15px] font-bold leading-snug">
                        {pin.quiz.q}
                      </h3>

                      <div className="flex flex-col gap-2">
                        {pin.quiz.opts.map((txt, oi) => {
                          const isCorrect = oi === pin.quiz.correct;
                          const isChosen = chosen === oi;
                          let optStyle: React.CSSProperties = {
                            backgroundColor: '#FAFBFA',
                            color: '#0D1B14',
                            borderColor: '#D8E1DB',
                          };
                          if (chosen !== null) {
                            if (isCorrect) {
                              optStyle = {
                                backgroundColor: '#E8F3EE',
                                color: '#00382B',
                                borderColor: '#005A32',
                              };
                            } else if (isChosen) {
                              optStyle = {
                                backgroundColor: '#FDECEC',
                                color: '#C62828',
                                borderColor: '#C62828',
                              };
                            }
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={chosen !== null}
                              onClick={() =>
                                setQuizAnswers((prev) => {
                                  const next = [...prev];
                                  next[quizStep] = oi;
                                  return next;
                                })
                              }
                              style={optStyle}
                              className="flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[12.5px] font-medium transition-colors cursor-pointer disabled:cursor-default"
                            >
                              <span>
                                {String.fromCharCode(65 + oi)}. {txt}
                              </span>
                              {chosen !== null && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#005A32]" />
                              )}
                              {chosen !== null && isChosen && !isCorrect && (
                                <XCircle className="h-4 w-4 shrink-0 text-[#C62828]" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {chosen !== null && (
                        <div
                          style={{ backgroundColor: '#F6F7F4', color: '#475A50' }}
                          className="mt-3 rounded-xl p-3 text-xs leading-relaxed"
                        >
                          <strong
                            style={{ color: chosen === pin.quiz.correct ? '#005A32' : '#C62828' }}
                          >
                            {chosen === pin.quiz.correct ? 'Correct! ' : 'Review: '}
                          </strong>
                          {pin.quiz.explanation}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="py-5 text-center">
                  <div
                    style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
                  >
                    <Award className="h-7 w-7" />
                  </div>
                  <div
                    style={{ color: '#005A32' }}
                    className="mt-3 font-display text-3xl font-extrabold"
                  >
                    {quizCorrectCount} / 5 ({Math.round(quizCorrectCount * 20)}%)
                  </div>
                  <p style={{ color: '#475A50' }} className="mt-1.5 text-sm">
                    {quizCorrectCount === 5
                      ? 'Mastery achieved! Dry Destoner Specialist badge saved to your Mill Directory.'
                      : 'Dry Destoner Specialist progress saved — click any Q1–Q5 tab above to review missed items in 3D.'}
                  </p>
                  <div className="mt-4 flex justify-center gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const stars =
                        quizCorrectCount === 5
                          ? 5
                          : quizCorrectCount >= 4
                            ? 4
                            : quizCorrectCount >= 3
                              ? 3
                              : 2;
                      return (
                        <Star
                          key={i}
                          className={`h-6 w-6 ${
                            i < stars ? 'fill-[#FDB813] text-[#FDB813]' : 'text-[#D8E1DB]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              style={{ backgroundColor: '#F6F7F4' }}
              className="flex items-center justify-between border-t border-[#D8E1DB] px-5 py-3"
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={quizStep === 0}
                  onClick={() => setQuizStep((s) => Math.max(0, s - 1))}
                  style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                  className="rounded-lg border border-[#D8E1DB] px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  &larr; Previous
                </button>
                {quizStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setQuizStep((s) => s + 1)}
                    style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                    className="rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Next Question &rarr;
                  </button>
                ) : quizStep === 4 ? (
                  <button
                    type="button"
                    onClick={finishAndSaveQuiz}
                    style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                    className="rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    View Results &rarr;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers([null, null, null, null, null]);
                      setQuizStep(0);
                    }}
                    style={{ backgroundColor: '#005A32', color: '#FFFFFF' }}
                    className="rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Restart Quiz
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers([null, null, null, null, null]);
                    setQuizStep(0);
                  }}
                  style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                  className="rounded-lg border border-[#D8E1DB] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setQuizOpen(false)}
                  style={{ backgroundColor: '#FFFFFF', color: '#0D1B14' }}
                  className="rounded-lg border border-[#D8E1DB] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
