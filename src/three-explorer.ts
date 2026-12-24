import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export type ScenarioId =
  | 'all-way-stop'
  | 'left-turn-yield'
  | 'school-crosswalk'
  | 'curb-hydrant'
  | 'freeway-merge';

type CameraPresetKey = 'driver' | 'aerial' | 'closeup';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

interface ScenarioSpec {
  id: ScenarioId;
  shortLabel: string;
  title: string;
  rule: string;
  chapterId: string;
  cameras: Record<CameraPresetKey, CameraPreset>;
}

const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'all-way-stop',
    shortLabel: 'All-Way Stop',
    title: 'All-Way Stop Right-of-Way',
    rule: 'Stop behind the white limit line. First to stop goes first; on a tie, yield to the car on your right.',
    chapterId: 'way',
    cameras: {
      driver: {pos: [2.6, 2.15, 13.4], target: [0.4, 1.0, -3.5]},
      aerial: {pos: [19, 21, 22], target: [0, 0.5, 0]},
      closeup: {pos: [9.5, 2.8, 10.5], target: [2.5, 1.2, 6.0]},
    },
  },
  {
    id: 'left-turn-yield',
    shortLabel: 'Left Turn Yield',
    title: 'Flashing Yellow Arrow Left Turn',
    rule: 'A flashing yellow arrow allows a left turn only after you yield to oncoming vehicles and pedestrians.',
    chapterId: 'signals',
    cameras: {
      driver: {pos: [2.4, 2.1, 11.8], target: [-1.2, 1.4, -7.5]},
      aerial: {pos: [-18, 20, 21], target: [0, 0.8, 0]},
      closeup: {pos: [-8.2, 4.6, 8.8], target: [-5.5, 4.3, -6.5]},
    },
  },
  {
    id: 'school-crosswalk',
    shortLabel: 'School Crosswalk',
    title: 'School Zone & Crosswalk (25 MPH)',
    rule: 'Slow to 25 mph when children are present. Stop behind the crosswalk line until pedestrians finish crossing.',
    chapterId: 'speed',
    cameras: {
      driver: {pos: [2.6, 2.1, 14.5], target: [0.5, 1.1, 2.5]},
      aerial: {pos: [16, 17, 20], target: [0, 0.6, 4]},
      closeup: {pos: [-7.4, 2.5, 11.6], target: [1.5, 1.1, 6.2]},
    },
  },
  {
    id: 'curb-hydrant',
    shortLabel: 'Curb & Hydrant',
    title: 'Red Curb & 15-Foot Hydrant Clearance',
    rule: 'Never park at a red curb or within 15 feet of a fire hydrant. Keep wheels parallel within 18 inches of the curb.',
    chapterId: 'parking',
    cameras: {
      driver: {pos: [3.2, 2.15, 15.8], target: [5.4, 1.0, 5.2]},
      aerial: {pos: [18, 16, 19], target: [5.5, 0.5, 7.5]},
      closeup: {pos: [1.8, 2.2, 13.8], target: [7.3, 0.9, 9.2]},
    },
  },
  {
    id: 'freeway-merge',
    shortLabel: 'Lane Merge',
    title: 'Safe Merge & 3-Second Following Gap',
    rule: 'Signal 100 ft ahead, match traffic speed, check mirrors and blind spot, and keep at least a 3-second gap.',
    chapterId: 'lanes',
    cameras: {
      driver: {pos: [2.5, 2.2, 16.5], target: [1.5, 1.0, -5.0]},
      aerial: {pos: [17, 18, 22], target: [2.0, 0.6, 3.0]},
      closeup: {pos: [9.8, 3.0, 14.0], target: [2.6, 1.0, 6.0]},
    },
  },
];

const CHAPTER_TO_SCENARIO: Record<string, ScenarioId> = {
  way: 'all-way-stop',
  signs: 'all-way-stop',
  signals: 'left-turn-yield',
  turns: 'left-turn-yield',
  speed: 'school-crosswalk',
  sharing: 'school-crosswalk',
  safety: 'school-crosswalk',
  parking: 'curb-hydrant',
  lanes: 'freeway-merge',
  distance: 'freeway-merge',
  alcohol: 'all-way-stop',
  'test-day': 'all-way-stop',
};

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      (testCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (testCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|software|mesa|basic render|warp/i.test(renderer);
  } catch {
    return false;
  }
}

// =========================================================================
// PROCEDURAL CANVAS TEXTURES (Zero external image requests)
// =========================================================================
function createAsphaltTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#333840';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle aggregate stone speckles for realistic road sheen
  for (let i = 0; i < 6500; i++) {
    const x = (i * 97) % 512;
    const y = ((i * 53) + ((i * 17) % 23)) % 512;
    const v = 42 + ((i * 31) % 28);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function createSidewalkTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbc8be';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#a8a498';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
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
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(12, 16, 24, 0.54)');
  grad.addColorStop(0.58, 'rgba(12, 16, 24, 0.24)');
  grad.addColorStop(1, 'rgba(12, 16, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function createSignTexture(kind: 'stop' | 'school' | 'merge'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  if (kind === 'stop') {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.beginPath();
    const r = 114;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 8) + i * (Math.PI / 4);
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 74px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STOP', 128, 134);
  } else if (kind === 'school') {
    ctx.fillStyle = '#d9ee34';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCHOOL', 128, 92);
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('25', 128, 168);
  } else {
    ctx.fillStyle = '#f5b81d';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MERGE', 128, 108);
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('↖  ↑', 128, 174);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// COMPOSITE MULTI-PART 3D MODELS (Bottom-center pivot at y = 0)
// =========================================================================
interface CarHandle {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  leftBlinkers: THREE.MeshStandardMaterial[];
  rightBlinkers: THREE.MeshStandardMaterial[];
  brakeMat: THREE.MeshStandardMaterial;
}

function createCarGroup(
  bodyColor: number,
  shadowTex: THREE.CanvasTexture,
  castShadows: boolean,
): CarHandle {
  const group = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.24,
    metalness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2c3a,
    roughness: 0.1,
    metalness: 0.15,
    clearcoat: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    roughness: 0.78,
    metalness: 0.12,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.9,
    metalness: 0.04,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd2da,
    roughness: 0.28,
    metalness: 0.82,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xfff2be,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xd92626,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });

  // Lower chassis body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.62, 4.28), paintMat);
  chassis.position.set(0, 0.62, 0);
  chassis.castShadow = castShadows;
  chassis.receiveShadow = castShadows;
  group.add(chassis);

  // Upper greenhouse cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.56, 2.2), glassMat);
  cabin.position.set(0, 1.18, 0.15);
  cabin.castShadow = castShadows;
  group.add(cabin);

  // Roof cap
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.09, 1.92), paintMat);
  roof.position.set(0, 1.48, 0.16);
  roof.castShadow = castShadows;
  group.add(roof);

  // Front & rear bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 0.2), trimMat);
  frontBumper.position.set(0, 0.42, -2.14);
  group.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 0.2), trimMat);
  rearBumper.position.set(0, 0.42, 2.14);
  group.add(rearBumper);

  // Front grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.08), trimMat);
  grille.position.set(0, 0.64, -2.15);
  group.add(grille);

  // Side mirrors
  for (const side of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.14), paintMat);
    mirror.position.set(side * 0.99, 1.02, -0.58);
    group.add(mirror);
  }

  // Headlights & Taillights
  for (const side of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat);
    hl.position.set(side, 0.68, -2.15);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.08), brakeMat);
    tl.position.set(side, 0.72, 2.15);
    group.add(tl);
  }

  // Amber turn signals (front & rear)
  const leftBlinkers: THREE.MeshStandardMaterial[] = [];
  const rightBlinkers: THREE.MeshStandardMaterial[] = [];
  for (const zPos of [-2.15, 2.15]) {
    const lMat = new THREE.MeshStandardMaterial({
      color: 0xd98616,
      emissive: 0xffa617,
      emissiveIntensity: 0,
      roughness: 0.3,
    });
    const lLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), lMat);
    lLamp.position.set(-0.84, 0.68, zPos);
    group.add(lLamp);
    leftBlinkers.push(lMat);

    const rMat = new THREE.MeshStandardMaterial({
      color: 0xd98616,
      emissive: 0xffa617,
      emissiveIntensity: 0,
      roughness: 0.3,
    });
    const rLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), rMat);
    rLamp.position.set(0.84, 0.68, zPos);
    group.add(rLamp);
    rightBlinkers.push(rMat);
  }

  // 4 Wheels + metallic hubcaps
  const wheels: THREE.Mesh[] = [];
  const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.26, 14);
  hubGeo.rotateZ(Math.PI / 2);
  const wheelOffsets: [number, number, number][] = [
    [-0.92, 0.34, -1.32],
    [0.92, 0.34, -1.32],
    [-0.92, 0.34, 1.32],
    [0.92, 0.34, 1.32],
  ];
  for (const [wx, wy, wz] of wheelOffsets) {
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = castShadows;
    const hub = new THREE.Mesh(hubGeo, rimMat);
    tire.add(hub);
    group.add(tire);
    wheels.push(tire);
  }

  // Ground contact shadow plane
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 5.2), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  return {group, wheels, leftBlinkers, rightBlinkers, brakeMat};
}

interface SignalMastHandle {
  group: THREE.Group;
  redMat: THREE.MeshStandardMaterial;
  yellowMat: THREE.MeshStandardMaterial;
  greenMat: THREE.MeshStandardMaterial;
  arrowMat: THREE.MeshStandardMaterial;
}

function createSignalMast(castShadows: boolean): SignalMastHandle {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x626b75,
    roughness: 0.38,
    metalness: 0.72,
  });
  const housingMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.58,
    metalness: 0.3,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.32, 14), steelMat);
  base.position.y = 0.16;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.6, 14), steelMat);
  pole.position.y = 2.9;
  pole.castShadow = castShadows;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 12), steelMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(3.0, 5.4, 0);
  arm.castShadow = castShadows;
  group.add(arm);

  // Main 3-lens vertical head
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.55, 0.44), housingMat);
  box.position.set(4.5, 4.95, 0);
  box.castShadow = castShadows;
  group.add(box);

  const redMat = new THREE.MeshStandardMaterial({color: 0x3b1212, emissive: 0xff2b2b, emissiveIntensity: 0, roughness: 0.25});
  const yellowMat = new THREE.MeshStandardMaterial({color: 0x3f300a, emissive: 0xffb800, emissiveIntensity: 0, roughness: 0.25});
  const greenMat = new THREE.MeshStandardMaterial({color: 0x0c3621, emissive: 0x14e06e, emissiveIntensity: 1.5, roughness: 0.25});

  const lensGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16);
  lensGeo.rotateX(Math.PI / 2);
  const rLens = new THREE.Mesh(lensGeo, redMat);
  rLens.position.set(4.5, 5.4, 0.23);
  const yLens = new THREE.Mesh(lensGeo, yellowMat);
  yLens.position.set(4.5, 4.95, 0.23);
  const gLens = new THREE.Mesh(lensGeo, greenMat);
  gLens.position.set(4.5, 4.5, 0.23);
  group.add(rLens, yLens, gLens);

  // Left-turn flashing yellow arrow box beside main head
  const arrowBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.42), housingMat);
  arrowBox.position.set(3.85, 4.95, 0);
  group.add(arrowBox);

  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0x453208,
    emissive: 0xffbe14,
    emissiveIntensity: 0,
    roughness: 0.22,
  });
  const arrowLens = new THREE.Mesh(lensGeo, arrowMat);
  arrowLens.position.set(3.85, 4.95, 0.22);
  group.add(arrowLens);

  return {group, redMat, yellowMat, greenMat, arrowMat};
}

function createSignPost(
  kind: 'stop' | 'school' | 'merge',
  castShadows: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x8f98a2,
    roughness: 0.42,
    metalness: 0.72,
  });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.75, 10), postMat);
  post.position.y = 1.375;
  post.castShadow = castShadows;
  group.add(post);

  const tex = createSignTexture(kind);
  const frontMat = new THREE.MeshStandardMaterial({map: tex, roughness: 0.42, metalness: 0.08});
  const backMat = new THREE.MeshStandardMaterial({color: 0xb7bec7, roughness: 0.5, metalness: 0.55});

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.05), [
    backMat,
    backMat,
    backMat,
    backMat,
    frontMat,
    backMat,
  ]);
  plate.position.set(0, 2.45, 0.04);
  if (kind === 'merge') {
    plate.rotation.z = Math.PI / 4;
  }
  plate.castShadow = castShadows;
  group.add(plate);

  return group;
}

function createHydrant(shadowTex: THREE.CanvasTexture, castShadows: boolean): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc3222,
    roughness: 0.3,
    metalness: 0.25,
    clearcoat: 0.55,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xe6eaf0,
    roughness: 0.32,
    metalness: 0.78,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 14), bodyMat);
  base.position.y = 0.08;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.72, 14), bodyMat);
  barrel.position.y = 0.52;
  barrel.castShadow = castShadows;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), bodyMat);
  dome.position.y = 0.88;
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 6), capMat);
  nut.position.y = 1.06;

  const nozzleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.44, 10);
  nozzleGeo.rotateZ(Math.PI / 2);
  const nozzles = new THREE.Mesh(nozzleGeo, capMat);
  nozzles.position.y = 0.66;

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false}),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;

  group.add(base, barrel, dome, nut, nozzles, shadow);
  return group;
}

interface PedestrianHandle {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

function createPedestrian(shadowTex: THREE.CanvasTexture, castShadows: boolean): PedestrianHandle {
  const group = new THREE.Group();
  const pantsMat = new THREE.MeshStandardMaterial({color: 0x2a3b52, roughness: 0.82});
  const jacketMat = new THREE.MeshStandardMaterial({color: 0xf08c28, roughness: 0.65});
  const skinMat = new THREE.MeshStandardMaterial({color: 0xe4b897, roughness: 0.72});
  const packMat = new THREE.MeshStandardMaterial({color: 0x3b4d3e, roughness: 0.8});

  const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.78, 10);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.11, 0.39, 0);
  leftLeg.castShadow = castShadows;

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.11, 0.39, 0);
  rightLeg.castShadow = castShadows;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.24), jacketMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = castShadows;

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.16), packMat);
  pack.position.set(0, 1.1, -0.18);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), skinMat);
  head.position.set(0, 1.56, 0);
  head.castShadow = castShadows;

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false}),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;

  group.add(leftLeg, rightLeg, torso, pack, head, shadow);
  return {group, leftLeg, rightLeg};
}

function createCaliforniaTree(castShadows: boolean): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({color: 0x6b5340, roughness: 0.92});
  const leafMat = new THREE.MeshStandardMaterial({color: 0x4b7444, roughness: 0.82});
  const leafMat2 = new THREE.MeshStandardMaterial({color: 0x5c8750, roughness: 0.78});

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 2.4, 10), trunkMat);
  trunk.position.y = 1.2;
  trunk.castShadow = castShadows;

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), leafMat);
  crown1.position.set(0, 3.2, 0);
  crown1.scale.set(1.15, 0.85, 1.15);
  crown1.castShadow = castShadows;

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), leafMat2);
  crown2.position.set(0.6, 3.7, 0.35);
  crown2.castShadow = castShadows;

  group.add(trunk, crown1, crown2);
  return group;
}

// =========================================================================
// MAIN 3D EXPLORER OVERLAY INSTANCE
// =========================================================================
interface ExplorerSession {
  setScenario: (id: ScenarioId) => void;
  close: () => void;
}

let activeSession: ExplorerSession | null = null;

export function closeThreeExplorer(): void {
  if (activeSession) {
    activeSession.close();
    activeSession = null;
  }
}

export function openThreeExplorer(chapterOrScenario?: string): void {
  const resolvedId: ScenarioId =
    SCENARIOS.some((s) => s.id === chapterOrScenario)
      ? (chapterOrScenario as ScenarioId)
      : CHAPTER_TO_SCENARIO[chapterOrScenario || ''] || 'all-way-stop';

  if (activeSession) {
    activeSession.setScenario(resolvedId);
    return;
  }

  const isSoftwareGl = detectSoftwareWebGL();

  // Full-bleed viewport overlay container (zero backdrop-filter over WebGL!)
  const root = document.createElement('div');
  root.id = 'ds-three-overlay';
  root.className = 'ds-three-overlay';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '3D California Driving Scenario Explorer');

  const canvasHost = document.createElement('div');
  canvasHost.className = 'ds-three-canvas-host';
  root.appendChild(canvasHost);

  // Top-left minimal scenario HUD card
  const hudCard = document.createElement('div');
  hudCard.className = 'ds-three-hud';
  const hudKicker = document.createElement('div');
  hudKicker.className = 'ds-three-hud-kicker';
  hudKicker.textContent = '3D Driver’s Seat · California DMV';
  const hudTitle = document.createElement('h2');
  hudTitle.className = 'ds-three-hud-title';
  const hudRule = document.createElement('p');
  hudRule.className = 'ds-three-hud-rule';
  hudCard.append(hudKicker, hudTitle, hudRule);
  root.appendChild(hudCard);

  // Top-right close button
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ds-three-close-btn';
  closeBtn.textContent = '✕ Close 3D';
  closeBtn.setAttribute('aria-label', 'Close 3D scenario explorer');
  root.appendChild(closeBtn);

  // Compact collapsible bottom control dock (<= 15% viewport height)
  const dockWrap = document.createElement('div');
  dockWrap.className = 'ds-three-dock-wrap';

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'ds-three-dock-toggle';
  dockToggleBtn.textContent = '▾ Hide Controls';
  dockToggleBtn.setAttribute('aria-expanded', 'true');

  const dockBar = document.createElement('div');
  dockBar.className = 'ds-three-dock';

  const scenarioGroup = document.createElement('div');
  scenarioGroup.className = 'ds-three-dock-group';
  const scenarioButtons = new Map<ScenarioId, HTMLButtonElement>();
  for (const sc of SCENARIOS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-three-dock-btn';
    btn.textContent = sc.shortLabel;
    btn.onclick = () => selectScenario(sc.id);
    scenarioGroup.appendChild(btn);
    scenarioButtons.set(sc.id, btn);
  }

  const sep = document.createElement('span');
  sep.className = 'ds-three-dock-sep';
  sep.setAttribute('aria-hidden', 'true');

  const camGroup = document.createElement('div');
  camGroup.className = 'ds-three-dock-group';
  const camLabels: Array<[CameraPresetKey, string]> = [
    ['driver', "Driver's Seat"],
    ['aerial', 'Aerial'],
    ['closeup', 'Close-Up'],
  ];
  const camButtons = new Map<CameraPresetKey, HTMLButtonElement>();
  for (const [key, label] of camLabels) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-three-dock-btn';
    btn.textContent = label;
    btn.onclick = () => jumpCameraPreset(key);
    camGroup.appendChild(btn);
    camButtons.set(key, btn);
  }

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'ds-three-dock-btn ds-three-play-btn';
  playBtn.textContent = '⏸ Pause';

  dockBar.append(scenarioGroup, sep, camGroup, playBtn);
  dockWrap.append(dockToggleBtn, dockBar);
  root.appendChild(dockWrap);
  document.body.appendChild(root);

  // =========================================================================
  // THREE.JS RENDERER, SCENE, LIGHTING & ENVIRONMENT
  // =========================================================================
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvasHost.clientWidth, canvasHost.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const skyColor = 0xc9dff2;
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(skyColor, 0.0095);

  // Studio IBL via RoomEnvironment on EVERY device (prevents flat/dark reflections)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.65;
  envScene.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(50, canvasHost.clientWidth / canvasHost.clientHeight, 0.25, 220);
  camera.position.set(18, 20, 22);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 4.2;
  controls.maxDistance = 64;
  controls.target.set(0, 0.5, 0);

  // Warm California sun key light + cool sky / warm ground HemisphereLight
  const sunLight = new THREE.DirectionalLight(0xfff1d9, 2.25);
  sunLight.position.set(24, 38, 20);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -32;
  sunLight.shadow.camera.right = 32;
  sunLight.shadow.camera.top = 32;
  sunLight.shadow.camera.bottom = -32;
  sunLight.shadow.camera.near = 4;
  sunLight.shadow.camera.far = 96;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbcd8f8, 0x716a5e, 0.72);
  scene.add(hemiLight);

  // =========================================================================
  // STATIC CALIFORNIA INTERSECTION ENVIRONMENT
  // =========================================================================
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const asphaltTex = createAsphaltTexture(maxAniso);
  const sidewalkTex = createSidewalkTexture(maxAniso);
  const shadowTex = createContactShadowTexture();

  // Grass & landscape ground plane
  const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({color: 0x8fa875, roughness: 0.94, metalness: 0}),
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.06;
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Asphalt roads (North-South + East-West intersection)
  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.86,
    metalness: 0.04,
  });
  const nsRoad = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 130), roadMat);
  nsRoad.rotation.x = -Math.PI / 2;
  nsRoad.position.y = 0.0;
  nsRoad.receiveShadow = true;
  scene.add(nsRoad);

  const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(130, 11.6), roadMat);
  ewRoad.rotation.x = -Math.PI / 2;
  ewRoad.position.y = 0.004;
  ewRoad.receiveShadow = true;
  scene.add(ewRoad);

  // Sidewalk quadrants & raised concrete curbs
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: sidewalkTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const quadrantSigns: Array<[number, number]> = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (const [sx, sz] of quadrantSigns) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(44, 0.22, 44), sidewalkMat);
    pad.position.set(sx * 28.0, 0.06, sz * 28.0);
    pad.receiveShadow = true;
    scene.add(pad);
  }

  // Painted Road Markings (double yellow centerlines, white limit lines, zebra crosswalks)
  const yellowPaintMat = new THREE.MeshStandardMaterial({color: 0xeab308, roughness: 0.65});
  const whitePaintMat = new THREE.MeshStandardMaterial({color: 0xf5f7fa, roughness: 0.6});

  // Double-yellow lines on all 4 approaches
  for (const offset of [-0.14, 0.14]) {
    for (const zCenter of [26, -26]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 36), yellowPaintMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(offset, 0.015, zCenter);
      scene.add(line);
    }
    for (const xCenter of [26, -26]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(36, 0.11), yellowPaintMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(xCenter, 0.015, offset);
      scene.add(line);
    }
  }

  // Limit lines & Crosswalks at all 4 intersection approaches
  const addCrosswalkNS = (zPos: number) => {
    for (let x = -4.6; x <= 4.61; x += 1.15) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.3), whitePaintMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.016, zPos);
      scene.add(stripe);
    }
  };
  const addCrosswalkEW = (xPos: number) => {
    for (let z = -4.6; z <= 4.61; z += 1.15) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.55), whitePaintMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(xPos, 0.016, z);
      scene.add(stripe);
    }
  };
  addCrosswalkNS(6.9);
  addCrosswalkNS(-6.9);
  addCrosswalkEW(6.9);
  addCrosswalkEW(-6.9);

  // Stop limit lines
  const limitGeo = new THREE.PlaneGeometry(5.2, 0.36);
  const southLimit = new THREE.Mesh(limitGeo, whitePaintMat);
  southLimit.rotation.x = -Math.PI / 2;
  southLimit.position.set(2.9, 0.017, 8.65);
  scene.add(southLimit);

  const northLimit = new THREE.Mesh(limitGeo, whitePaintMat);
  northLimit.rotation.x = -Math.PI / 2;
  northLimit.position.set(-2.9, 0.017, -8.65);
  scene.add(northLimit);

  const eastLimit = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 5.2), whitePaintMat);
  eastLimit.rotation.x = -Math.PI / 2;
  eastLimit.position.set(8.65, 0.017, -2.9);
  scene.add(eastLimit);

  // Subtle background California buildings & trees around the block
  const buildingColors = [0xdcd5c7, 0xd4c6b2, 0xc9d2d8, 0xe1d6c5];
  const buildingSpecs: Array<[number, number, number, number, number]> = [
    [16, 17, 9, 6.2, 8],
    [-17, 17, 10, 5.4, 8],
    [17, -17, 11, 7.2, 9],
    [-17, -16, 9, 5.8, 8],
    [29, 14, 8, 4.8, 7],
    [-28, -14, 9, 6.4, 8],
  ];
  buildingSpecs.forEach(([bx, bz, bw, bh, bd], idx) => {
    const bGroup = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshStandardMaterial({color: buildingColors[idx % buildingColors.length], roughness: 0.86}),
    );
    wall.position.y = bh / 2 + 0.16;
    wall.castShadow = !isSoftwareGl;
    wall.receiveShadow = true;
    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(bw + 0.3, 0.32, bd + 0.3),
      new THREE.MeshStandardMaterial({color: 0x6c655d, roughness: 0.78}),
    );
    roofTrim.position.y = bh + 0.32;
    bGroup.add(wall, roofTrim);
    bGroup.position.set(bx, 0, bz);
    scene.add(bGroup);
  });

  const treeCoords: Array<[number, number]> = [
    [10.2, 14.5],
    [-10.2, 13.8],
    [10.4, -13.2],
    [-10.4, -14.0],
    [16.5, 9.8],
    [-16.2, -9.8],
  ];
  for (const [tx, tz] of treeCoords) {
    const tree = createCaliforniaTree(!isSoftwareGl);
    tree.position.set(tx, 0.16, tz);
    scene.add(tree);
  }

  // =========================================================================
  // INTERACTIVE ACTORS & SCENARIO PROPS
  // =========================================================================
  const playerCar = createCarGroup(0x1b6a56, shadowTex, !isSoftwareGl); // Driver's Seat emerald sedan
  const oncomingCar = createCarGroup(0xc93b2b, shadowTex, !isSoftwareGl); // Crimson oncoming/cross sedan
  const thirdCar = createCarGroup(0x2f5f9e, shadowTex, !isSoftwareGl); // Cobalt traffic/parked sedan
  scene.add(playerCar.group, oncomingCar.group, thirdCar.group);

  // Traffic signal mast arm (used in Left Turn Yield scenario)
  const signalMast = createSignalMast(!isSoftwareGl);
  signalMast.group.position.set(-6.6, 0.16, -6.6);
  scene.add(signalMast.group);

  // Road signs (toggled cleanly by scenario)
  const stopSignSouth = createSignPost('stop', !isSoftwareGl);
  stopSignSouth.position.set(6.4, 0.16, 8.8);
  const stopSignEast = createSignPost('stop', !isSoftwareGl);
  stopSignEast.position.set(8.8, 0.16, -6.4);
  stopSignEast.rotation.y = Math.PI / 2;
  const schoolSign = createSignPost('school', !isSoftwareGl);
  schoolSign.position.set(6.4, 0.16, 10.6);
  const mergeSign = createSignPost('merge', !isSoftwareGl);
  mergeSign.position.set(6.4, 0.16, 11.2);
  scene.add(stopSignSouth, stopSignEast, schoolSign, mergeSign);

  // Hydrant + Red Curb + 15-ft Clearance Zone (used in Curb & Hydrant scenario)
  const hydrantGroup = new THREE.Group();
  const hydrant = createHydrant(shadowTex, !isSoftwareGl);
  hydrant.position.set(6.8, 0.17, 10.5);
  hydrantGroup.add(hydrant);

  const redCurb = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 11.2),
    new THREE.MeshStandardMaterial({color: 0xc92525, roughness: 0.6}),
  );
  redCurb.position.set(5.96, 0.08, 10.5);
  hydrantGroup.add(redCurb);

  const clearanceZone = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 9.2),
    new THREE.MeshBasicMaterial({color: 0xe53e3e, transparent: true, opacity: 0.22, depthWrite: false}),
  );
  clearanceZone.rotation.x = -Math.PI / 2;
  clearanceZone.position.set(4.5, 0.022, 10.5);
  hydrantGroup.add(clearanceZone);
  scene.add(hydrantGroup);

  // Pedestrian actor (used in School Crosswalk & Left Turn scenarios)
  const pedestrian = createPedestrian(shadowTex, !isSoftwareGl);
  scene.add(pedestrian.group);

  // =========================================================================
  // STATE, CAMERA TRANSITIONS & SCENARIO ANIMATION
  // =========================================================================
  let currentScenario: ScenarioSpec = SCENARIOS[0];
  let currentPreset: CameraPresetKey = 'driver';
  let paused = false;
  let simTime = 0;
  let dockCollapsed = false;

  // Pre-allocated scratch vectors for zero-GC animation loop
  const desiredCamPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  let isCameraGliding = false;

  controls.addEventListener('start', () => {
    // Cancel scripted preset glide the instant the user drags/zooms manually
    isCameraGliding = false;
  });

  function setBlinkers(car: CarHandle, left: boolean, right: boolean, pulse: number): void {
    const lVal = left ? pulse * 1.9 : 0;
    const rVal = right ? pulse * 1.9 : 0;
    for (const m of car.leftBlinkers) m.emissiveIntensity = lVal;
    for (const m of car.rightBlinkers) m.emissiveIntensity = rVal;
  }

  function applyScenarioVisibility(id: ScenarioId): void {
    stopSignSouth.visible = id === 'all-way-stop';
    stopSignEast.visible = id === 'all-way-stop';
    signalMast.group.visible = id === 'left-turn-yield';
    schoolSign.visible = id === 'school-crosswalk';
    hydrantGroup.visible = id === 'curb-hydrant';
    mergeSign.visible = id === 'freeway-merge';
    pedestrian.group.visible = id === 'school-crosswalk';
    oncomingCar.group.visible = id !== 'curb-hydrant';
    thirdCar.group.visible = id === 'curb-hydrant' || id === 'freeway-merge';
  }

  function jumpCameraPreset(preset: CameraPresetKey): void {
    currentPreset = preset;
    const cfg = currentScenario.cameras[preset];
    desiredCamPos.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    desiredTarget.set(cfg.target[0], cfg.target[1], cfg.target[2]);
    isCameraGliding = true;
    for (const [key, btn] of camButtons.entries()) {
      btn.setAttribute('aria-pressed', String(key === preset));
    }
  }

  function selectScenario(id: ScenarioId): void {
    const found = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
    currentScenario = found;
    simTime = 0;
    hudTitle.textContent = found.title;
    hudRule.textContent = found.rule;
    applyScenarioVisibility(found.id);
    for (const [key, btn] of scenarioButtons.entries()) {
      btn.setAttribute('aria-pressed', String(key === found.id));
    }
    jumpCameraPreset(currentPreset);
    updateScenarioActors(0);
  }

  function updateScenarioActors(t: number): void {
    const blinkerPulse = Math.sin(t * 7.5) > 0 ? 1 : 0;
    const id = currentScenario.id;

    if (id === 'all-way-stop') {
      // Player car approaches south limit line and waits while crimson car on right crosses first
      const cycle = t % 9;
      const playerZ = cycle < 2.2 ? 15.5 - (cycle / 2.2) * 4.5 : cycle < 6.2 ? 11.0 : 11.0 - ((cycle - 6.2) / 2.8) * 14.5;
      playerCar.group.position.set(2.8, 0, playerZ);
      playerCar.group.rotation.y = 0;
      playerCar.brakeMat.emissiveIntensity = cycle >= 2.2 && cycle < 6.2 ? 1.5 : 0.35;
      setBlinkers(playerCar, false, false, 0);

      // Car on right (East approach heading West) goes first through the intersection
      const eastX = cycle < 1.5 ? 11.0 : cycle < 5.8 ? 11.0 - ((cycle - 1.5) / 4.3) * 26.0 : -15.0;
      oncomingCar.group.position.set(eastX, 0, -2.8);
      oncomingCar.group.rotation.y = Math.PI / 2;
      oncomingCar.brakeMat.emissiveIntensity = cycle < 1.5 ? 1.5 : 0.3;
      setBlinkers(oncomingCar, false, false, 0);
      return;
    }

    if (id === 'left-turn-yield') {
      // Flashing yellow arrow + green straight signal
      signalMast.redMat.emissiveIntensity = 0;
      signalMast.yellowMat.emissiveIntensity = 0;
      signalMast.greenMat.emissiveIntensity = 1.65;
      signalMast.arrowMat.emissiveIntensity = blinkerPulse * 2.1;

      const cycle = t % 9;
      // Player waits at intersection with left turn signal blinking until oncoming clears, then turns left
      if (cycle < 5.4) {
        playerCar.group.position.set(2.3, 0, 9.6 - Math.min(2.2, cycle * 0.9));
        playerCar.group.rotation.y = 0;
        playerCar.brakeMat.emissiveIntensity = 1.4;
      } else {
        const u = Math.min(1, (cycle - 5.4) / 3.0);
        const angle = u * (Math.PI / 2);
        const cx = -3.2;
        const cz = 7.4;
        playerCar.group.position.set(cx + Math.cos(angle) * 5.5, 0, cz - Math.sin(angle) * 5.5);
        playerCar.group.rotation.y = angle;
        playerCar.brakeMat.emissiveIntensity = 0.35;
      }
      setBlinkers(playerCar, true, false, blinkerPulse);

      // Oncoming red sedan drives straight south through green light
      const onZ = -22 + (cycle / 5.2) * 38;
      oncomingCar.group.position.set(-2.8, 0, cycle < 5.5 ? onZ : 22);
      oncomingCar.group.rotation.y = Math.PI;
      setBlinkers(oncomingCar, false, false, 0);
      return;
    }

    if (id === 'school-crosswalk') {
      const cycle = t % 8.5;
      // Pedestrian walks across south crosswalk from right curb (+5.4) to left curb (-5.4)
      const walkU = Math.min(1, cycle / 5.4);
      pedestrian.group.position.set(5.4 - walkU * 10.8, 0.02, 6.9);
      pedestrian.group.rotation.y = -Math.PI / 2;
      const stride = walkU < 1 ? Math.sin(t * 7.2) * 0.42 : 0;
      pedestrian.leftLeg.rotation.x = stride;
      pedestrian.rightLeg.rotation.x = -stride;

      // Player car stays stopped behind limit line until pedestrian clears crosswalk
      const pZ = cycle < 5.8 ? 11.2 : 11.2 - ((cycle - 5.8) / 2.7) * 14.0;
      playerCar.group.position.set(2.8, 0, pZ);
      playerCar.group.rotation.y = 0;
      playerCar.brakeMat.emissiveIntensity = cycle < 5.8 ? 1.6 : 0.3;
      setBlinkers(playerCar, false, false, 0);

      // Opposite lane sedan also stops behind north limit line
      oncomingCar.group.position.set(-2.8, 0, -11.5);
      oncomingCar.group.rotation.y = Math.PI;
      oncomingCar.brakeMat.emissiveIntensity = 1.4;
      setBlinkers(oncomingCar, false, false, 0);
      return;
    }

    if (id === 'curb-hydrant') {
      // Legal parked car well past the 15-ft red hydrant zone
      thirdCar.group.position.set(4.5, 0, 18.2);
      thirdCar.group.rotation.y = 0;
      thirdCar.brakeMat.emissiveIntensity = 0.2;
      setBlinkers(thirdCar, false, false, 0);

      // Player car gently cruises past the red curb zone in main travel lane
      const cruiseZ = 19.5 - ((t * 2.4) % 24);
      playerCar.group.position.set(2.3, 0, cruiseZ);
      playerCar.group.rotation.y = 0;
      playerCar.brakeMat.emissiveIntensity = 0.25;
      setBlinkers(playerCar, false, false, 0);
      return;
    }

    // Freeway merge + 3-second gap
    const cycle = t % 7.5;
    const u = cycle / 7.5;
    // Lead car in travel lane
    oncomingCar.group.position.set(2.1, 0, 10 - u * 30);
    oncomingCar.group.rotation.y = 0;
    setBlinkers(oncomingCar, false, false, 0);

    // Player car maintains safe 3-second gap behind lead car
    playerCar.group.position.set(2.1, 0, 21 - u * 30);
    playerCar.group.rotation.y = 0;
    playerCar.brakeMat.emissiveIntensity = 0.25;
    setBlinkers(playerCar, false, false, 0);

    // Merging cobalt car signals left and smoothly merges into gap
    const mergeBlend = THREE.MathUtils.smoothstep(u, 0.22, 0.72);
    thirdCar.group.position.set(4.65 - mergeBlend * 2.55, 0, 15.5 - u * 30);
    thirdCar.group.rotation.y = mergeBlend > 0.02 && mergeBlend < 0.98 ? 0.14 : 0;
    setBlinkers(thirdCar, mergeBlend < 0.85, false, blinkerPulse);
  }

  // Toggle Pause/Play & Collapsible Dock
  playBtn.onclick = () => {
    paused = !paused;
    playBtn.textContent = paused ? '▶ Play' : '⏸ Pause';
  };

  function toggleDock(): void {
    dockCollapsed = !dockCollapsed;
    dockBar.hidden = dockCollapsed;
    dockToggleBtn.textContent = dockCollapsed ? '▴ Show Controls' : '▾ Hide Controls';
    dockToggleBtn.setAttribute('aria-expanded', String(!dockCollapsed));
  }
  dockToggleBtn.onclick = toggleDock;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeThreeExplorer();
      return;
    }
    if (e.key.toLowerCase() === 'h') {
      e.stopPropagation();
      toggleDock();
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      paused = !paused;
      playBtn.textContent = paused ? '▶ Play' : '⏸ Pause';
    }
  };
  window.addEventListener('keydown', onKeyDown, true);

  const onResize = () => {
    camera.aspect = canvasHost.clientWidth / canvasHost.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvasHost.clientWidth, canvasHost.clientHeight, false);
  };
  window.addEventListener('resize', onResize);

  // Start selected scenario immediately
  selectScenario(resolvedId);
  // Snap camera immediately on first open so frame 1 is framed cleanly
  const initCam = currentScenario.cameras[currentPreset];
  camera.position.set(initCam.pos[0], initCam.pos[1], initCam.pos[2]);
  controls.target.set(initCam.target[0], initCam.target[1], initCam.target[2]);
  controls.update();
  isCameraGliding = false;

  // =========================================================================
  // ANIMATION LOOP WITH SOFTWARE-WEBGL FENCE-SYNC PACING
  // =========================================================================
  let disposed = false;
  let rafId = 0;
  let lastNow = performance.now();
  const gl = renderer.getContext() as WebGL2RenderingContext;

  function scheduleNextFrame(fn: () => void): void {
    if (disposed) return;
    if (isSoftwareGl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        gl.flush();
        const waitFence = () => {
          if (disposed) {
            try {
              gl.deleteSync(sync);
            } catch {}
            return;
          }
          const status = gl.clientWaitSync(sync, 0, 0);
          if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
            gl.deleteSync(sync);
            rafId = requestAnimationFrame(fn);
          } else {
            rafId = requestAnimationFrame(waitFence);
          }
        };
        rafId = requestAnimationFrame(waitFence);
        return;
      }
    }
    rafId = requestAnimationFrame(fn);
  }

  function tick(): void {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    if (!paused) {
      simTime += dt;
      updateScenarioActors(simTime);
    }

    if (isCameraGliding) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 5.5, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 5.5, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 5.5, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 5.5, dt);
      if (
        camera.position.distanceTo(desiredCamPos) < 0.06 &&
        controls.target.distanceTo(desiredTarget) < 0.06
      ) {
        isCameraGliding = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
    scheduleNextFrame(tick);
  }

  rafId = requestAnimationFrame(tick);

  function close(): void {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('resize', onResize);
    controls.dispose();
    envTarget.dispose();
    asphaltTex.dispose();
    sidewalkTex.dispose();
    shadowTex.dispose();
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && 'map' in m && (m as THREE.MeshStandardMaterial).map) {
            (m as THREE.MeshStandardMaterial).map?.dispose();
          }
          m?.dispose();
        }
      }
    });
    renderer.dispose();
    root.remove();
  }

  closeBtn.onclick = () => closeThreeExplorer();

  activeSession = {
    setScenario: selectScenario,
    close,
  };
}

// Expose global bridge for ai-layer.js
(window as unknown as {DriversSeat3D?: unknown}).DriversSeat3D = {
  open: openThreeExplorer,
  close: closeThreeExplorer,
};
