import * as THREE from "three";

import {
  carpetTexture,
  displayScreen,
  fabricTexture,
  grooveTexture,
  slatTexture,
} from "./studio-textures";
import { LIGHT_COLORS, type HotspotId, type LightName, type ViewPreset } from "./studio-types";

export type { HotspotId, LightName, ViewPreset };
export { LIGHT_COLORS };

const ROOM_R = 4.55;
const ROOM_H = 3.12;
const DADO = 1.1;
const RECESS_R = 2.28;
const DEFAULT_YAW = 0.32;
const DEFAULT_PITCH = -0.06;
const DEFAULT_RADIUS = 3.35;
const EYE_Y = 1.62;

const PRESETS: Record<ViewPreset, { yaw: number; pitch: number; radius: number }> = {
  console: { yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH, radius: DEFAULT_RADIUS },
  booth: { yaw: 1.38, pitch: -0.04, radius: 2.95 },
  lounge: { yaw: -1.28, pitch: 0.02, radius: 3.02 },
  reset: { yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH, radius: DEFAULT_RADIUS },
};

export type StudioEngine = {
  setLight: (name: LightName, brightness: number) => void;
  setView: (preset: ViewPreset) => void;
  setSoundLevel: (level: number) => void;
  setReducedMotion: (v: boolean) => void;
  pulseConsole: () => void;
  pulseBooth: () => void;
  pulseWave: () => void;
  pulseCeiling: () => void;
  resize: () => void;
  dispose: () => void;
};

export function createStudioEngine(
  host: HTMLElement,
  opts: {
    hotspotEls: Record<HotspotId, HTMLElement | null>;
    onFirstInteract: () => void;
    onWebglLost: () => void;
  },
): StudioEngine {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const mobile = host.clientWidth < 640 || ("ontouchstart" in window && window.innerWidth < 900);
  const renderer = track(
    new THREE.WebGLRenderer({
      antialias: !mobile,
      powerPreference: "high-performance",
      alpha: false,
    }),
  );
  const canvas = renderer.domElement;
  canvas.setAttribute(
    "aria-label",
    "Interactive 3D studio room. Drag horizontally to look around.",
  );
  canvas.className = "absolute inset-0 h-full w-full touch-pan-y bg-[#121318]";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.touchAction = "pan-y";
  host.appendChild(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5));
  renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121318);

  const camera = new THREE.PerspectiveCamera(
    50,
    (host.clientWidth || 1) / (host.clientHeight || 1),
    0.08,
    40,
  );

  const ledColor = new THREE.Color(LIGHT_COLORS.Ice);
  const amberColor = new THREE.Color("#ff9a42");
  let brightness = 0.92;
  let soundLevel = 0;
  let reduced = false;
  let consoleActive = 0;
  let boothPulse = 0;
  let wavePulse = 0;
  let ceilingPulse = 0;

  const ledMats: THREE.MeshStandardMaterial[] = [];
  const glowMats: THREE.MeshBasicMaterial[] = [];
  const pointLights: THREE.PointLight[] = [];
  const hemi = new THREE.HemisphereLight(LIGHT_COLORS.Ice, 0x2a2622, 0.42);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight(0xf2f0ec, 0.16);
  scene.add(ambient);

  const carpet = track(carpetTexture());
  const fabric = track(fabricTexture());
  const slats = track(slatTexture());
  const grooves = track(grooveTexture());
  const screen = displayScreen();
  track(screen.texture);

  const wallUpper = track(
    new THREE.MeshStandardMaterial({
      color: 0xd6d4d0,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.BackSide,
    }),
  );
  const wallLower = track(
    new THREE.MeshStandardMaterial({
      color: 0xb8b6b2,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.BackSide,
    }),
  );
  const plaster = track(
    new THREE.MeshStandardMaterial({ color: 0xe4e2de, roughness: 0.72, metalness: 0.04 }),
  );
  const darkCeil = track(
    new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.92, metalness: 0.05 }),
  );
  const deskMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe7e5e1,
      roughness: 0.38,
      metalness: 0.06,
      clearcoat: 0.22,
      clearcoatRoughness: 0.35,
    }),
  );
  const silver = track(
    new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.28, metalness: 0.82 }),
  );
  const blackMat = track(
    new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.42, metalness: 0.35 }),
  );
  const darkFabric = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a2c30,
      roughness: 0.9,
      metalness: 0.02,
      map: fabric,
    }),
  );
  const ledMat = makeLed(ledColor, 2.4);
  const glowMat = makeGlow(ledColor, 0.42);
  const amberLed = makeLed(amberColor, 3.6);
  const amberGlow = makeGlow(amberColor, 0.55);
  ledMats.push(ledMat);
  glowMats.push(glowMat);

  const floor = new THREE.Mesh(
    track(new THREE.CircleGeometry(ROOM_R + 0.04, 64)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x8a8884,
        roughness: 0.96,
        metalness: 0.0,
        map: carpet,
      }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const lower = new THREE.Mesh(
    track(new THREE.CylinderGeometry(ROOM_R, ROOM_R, DADO, 64, 1, true)),
    wallLower,
  );
  lower.position.y = DADO / 2;
  lower.receiveShadow = true;
  scene.add(lower);

  const upperH = ROOM_H - DADO;
  const upper = new THREE.Mesh(
    track(new THREE.CylinderGeometry(ROOM_R, ROOM_R, upperH, 64, 1, true)),
    wallUpper,
  );
  upper.position.y = DADO + upperH / 2;
  upper.receiveShadow = true;
  scene.add(upper);

  addCoveShelf(DADO, 0.05);
  addCoveShelf(ROOM_H - 0.06, 0.04);
  addLedRing(DADO + 0.035, ROOM_R - 0.05, 0.018, true);
  addLedRing(ROOM_H - 0.085, ROOM_R - 0.05, 0.02, true);
  addPerimeterLights(DADO + 0.08, 3, 2.2);
  addPerimeterLights(ROOM_H - 0.22, 4, 3.2);

  const ceiling = new THREE.Mesh(
    track(new THREE.RingGeometry(RECESS_R, ROOM_R + 0.06, 64)),
    darkCeil,
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ROOM_H;
  scene.add(ceiling);

  const well = new THREE.Mesh(
    track(new THREE.CylinderGeometry(RECESS_R, RECESS_R, 0.42, 96, 1, true)),
    darkCeil,
  );
  well.position.y = ROOM_H + 0.21;
  scene.add(well);

  const dome = new THREE.Mesh(
    track(new THREE.CircleGeometry(RECESS_R - 0.01, 64)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x1a1a1c,
        roughness: 0.9,
        metalness: 0.08,
        map: grooves,
      }),
    ),
  );
  dome.rotation.x = Math.PI / 2;
  dome.position.y = ROOM_H + 0.42;
  scene.add(dome);

  for (let i = 0; i < 18; i += 1) {
    const r = 0.28 + (i / 17) * (RECESS_R - 0.42);
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(r, 0.011, 6, 80)),
      track(
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0x121214 : 0x222226,
          roughness: 0.85,
          metalness: 0.12,
        }),
      ),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ROOM_H + 0.4 - (i % 2) * 0.01;
    scene.add(ring);
  }

  const lip = new THREE.Mesh(track(new THREE.TorusGeometry(RECESS_R, 0.03, 10, 96)), plaster);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = ROOM_H - 0.01;
  scene.add(lip);
  addLedRing(ROOM_H - 0.03, RECESS_R, 0.028, true);
  addLedRing(ROOM_H - 0.03, RECESS_R, 0.07, false);

  const drum = new THREE.Group();
  drum.position.y = ROOM_H - 0.02;
  scene.add(drum);
  const drumBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.4, 0.42, 0.3, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.55, metalness: 0.25 })),
  );
  drumBody.position.y = 0.08;
  drum.add(drumBody);
  const drumCap = new THREE.Mesh(track(new THREE.CircleGeometry(0.4, 48)), darkCeil);
  drumCap.rotation.x = Math.PI / 2;
  drumCap.position.y = 0.23;
  drum.add(drumCap);
  [0.34, 0.22, 0.12].forEach((r, i) => {
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(r, 0.022 - i * 0.003, 10, 64)),
      i === 0 ? amberLed : amberLed,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.08;
    drum.add(ring);
    const g = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.05 - i * 0.008, 8, 48)), amberGlow);
    g.rotation.x = Math.PI / 2;
    g.position.y = -0.08;
    drum.add(g);
  });
  const drumDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.08, 24)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xffb060,
        emissive: amberColor,
        emissiveIntensity: 3.2,
        roughness: 0.35,
      }),
    ),
  );
  drumDisc.rotation.x = Math.PI / 2;
  drumDisc.position.y = -0.082;
  drum.add(drumDisc);

  const spot = new THREE.SpotLight(0xffc078, 38, 9, Math.PI / 3.2, 0.55, 1.6);
  spot.position.set(0, ROOM_H - 0.12, 0);
  spot.target.position.set(0, 0.7, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
  spot.shadow.bias = -0.0008;
  spot.shadow.normalBias = 0.03;
  scene.add(spot);
  scene.add(spot.target);
  const drumFill = new THREE.PointLight(0xffb060, 6.5, 5.5, 1.8);
  drumFill.position.set(0, ROOM_H - 0.2, 0);
  scene.add(drumFill);

  const ceilingAnchor = new THREE.Object3D();
  ceilingAnchor.position.set(0, ROOM_H - 0.15, 0);
  scene.add(ceilingAnchor);

  const faders: THREE.Mesh[] = [];
  const speakerCones: THREE.MeshStandardMaterial[] = [];
  const waveRibbons: { geo: THREE.PlaneGeometry; base: Float32Array }[] = [];

  buildDesk();
  buildChair();
  buildBooth();
  buildLounge();
  buildBack();

  function buildDesk() {
    const top = new THREE.Mesh(track(roundRectGeo(3.28, 0.09, 1.22, 0.38, 0.03)), deskMat);
    top.position.y = 0.78;
    top.castShadow = true;
    top.receiveShadow = true;
    scene.add(top);

    for (const x of [-0.92, 0.92]) {
      const leg = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.21, 0.46, 8, 20)), deskMat);
      leg.position.set(x, 0.38, 0);
      leg.castShadow = true;
      scene.add(leg);
    }

    const mixerWell = new THREE.Mesh(
      track(roundRectGeo(1.08, 0.012, 0.42, 0.08, 0.004)),
      track(new THREE.MeshStandardMaterial({ color: 0xc8c6c2, roughness: 0.45, metalness: 0.12 })),
    );
    mixerWell.position.set(-0.42, 0.868, 0.04);
    scene.add(mixerWell);
    const mixer = new THREE.Mesh(
      track(roundRectGeo(1.0, 0.028, 0.36, 0.07, 0.008)),
      track(new THREE.MeshStandardMaterial({ color: 0xf3f1ed, roughness: 0.28, metalness: 0.22 })),
    );
    mixer.position.set(-0.42, 0.882, 0.04);
    mixer.castShadow = true;
    scene.add(mixer);

    for (let i = 0; i < 8; i += 1) {
      const knob = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16)),
        silver,
      );
      knob.position.set(-0.76 + i * 0.1, 0.91, -0.06);
      scene.add(knob);
      const slot = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.006, 0.16)), blackMat);
      slot.position.set(-0.76 + i * 0.1, 0.908, 0.1);
      scene.add(slot);
      const fader = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.028, 0.014, 0.022)),
        track(new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.4, metalness: 0.5 })),
      );
      fader.position.set(-0.76 + i * 0.1, 0.918, 0.04 + (i % 3) * 0.02);
      scene.add(fader);
      faders.push(fader);
    }

    const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.34, 0.016)), blackMat);
    bezel.position.set(0.62, 1.12, -0.18);
    bezel.castShadow = true;
    scene.add(bezel);
    const glass = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.51, 0.31, 0.008)),
      track(
        new THREE.MeshStandardMaterial({
          map: screen.texture,
          emissive: 0xffffff,
          emissiveMap: screen.texture,
          emissiveIntensity: 0.55,
          roughness: 0.22,
          metalness: 0.1,
        }),
      ),
    );
    glass.position.set(0.62, 1.12, -0.17);
    scene.add(glass);
    const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.16, 0.03)), silver);
    neck.position.set(0.62, 0.92, -0.22);
    scene.add(neck);
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.012, 0.12)), silver);
    foot.position.set(0.62, 0.835, -0.16);
    scene.add(foot);

    addBoom(-1.28, 0.18, 1);
    addBoom(1.22, -0.12, -1);

    const consoleAnchor = new THREE.Object3D();
    consoleAnchor.position.set(0.2, 1.05, 0);
    consoleAnchor.name = "console";
    scene.add(consoleAnchor);
  }

  function addBoom(x: number, z: number, dir: number) {
    const group = new THREE.Group();
    group.position.set(x, 0.87, z);
    scene.add(group);
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.036, 0.03, 16)), silver);
    group.add(base);
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 10)), silver);
    post.position.set(0, 0.22, 0);
    group.add(post);
    const joint = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 12, 12)), silver);
    joint.position.set(0, 0.44, 0);
    group.add(joint);
    const reach = new THREE.Mesh(track(new THREE.CylinderGeometry(0.009, 0.009, 0.72, 10)), silver);
    reach.position.set(-dir * 0.28, 0.5, 0.08);
    reach.rotation.z = dir * 1.12;
    reach.rotation.x = 0.18;
    group.add(reach);
    const mic = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.026, 0.13, 14)), blackMat);
    mic.position.set(-dir * 0.52, 0.42, 0.16);
    mic.rotation.z = dir * 0.4;
    mic.castShadow = true;
    group.add(mic);
    const grille = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.03, 12, 10)),
      track(new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.7, metalness: 0.25 })),
    );
    grille.position.set(-dir * 0.58, 0.36, 0.18);
    group.add(grille);
  }

  function buildChair() {
    const cx = 0.62;
    const cz = 1.18;
    const seat = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.2, 0.22, 0.045, 24)),
      darkFabric,
    );
    seat.position.set(cx, 0.56, cz);
    seat.castShadow = true;
    scene.add(seat);
    const back = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.16, 0.028, 8, 18, Math.PI * 1.15)),
      darkFabric,
    );
    back.position.set(cx, 0.78, cz + 0.12);
    back.rotation.x = 1.25;
    back.castShadow = true;
    scene.add(back);
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.4, 12)), blackMat);
    col.position.set(cx, 0.34, cz);
    scene.add(col);
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.011, 8, 24)), blackMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cx, 0.2, cz);
    scene.add(ring);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.07, 0.035, 12)), blackMat);
    hub.position.set(cx, 0.09, cz);
    scene.add(hub);
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.02, 0.035)), blackMat);
      spoke.position.set(cx + Math.cos(a) * 0.09, 0.08, cz + Math.sin(a) * 0.09);
      spoke.rotation.y = -a;
      scene.add(spoke);
      const wheel = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 10, 8)), blackMat);
      wheel.position.set(cx + Math.cos(a) * 0.18, 0.035, cz + Math.sin(a) * 0.18);
      scene.add(wheel);
    }
  }

  function buildBooth() {
    const frame = new THREE.Mesh(track(roundRectGeo(1.72, 1.28, 0.08, 0.06, 0.01)), blackMat);
    frame.position.set(-ROOM_R + 0.12, 1.48, 0);
    frame.rotation.y = Math.PI / 2;
    scene.add(frame);

    const glass = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.52, 1.08, 0.02)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x9ec8dc,
          roughness: 0.08,
          metalness: 0.22,
          transparent: true,
          opacity: 0.28,
        }),
      ),
    );
    glass.position.set(-ROOM_R + 0.1, 1.48, 0);
    glass.rotation.y = Math.PI / 2;
    scene.add(glass);

    const alcove = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 1.2, 1.6)),
      track(new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.9, metalness: 0.04 })),
    );
    alcove.position.set(-ROOM_R + 0.38, 1.48, 0);
    scene.add(alcove);

    const slatWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.04, 1.1, 1.5)),
      track(
        new THREE.MeshStandardMaterial({
          map: slats,
          color: 0x3a322c,
          roughness: 0.82,
          metalness: 0.05,
        }),
      ),
    );
    slatWall.position.set(-ROOM_R + 0.62, 1.48, 0);
    scene.add(slatWall);

    const hang = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.28, 6)), silver);
    hang.position.set(-ROOM_R + 0.42, 1.85, 0);
    scene.add(hang);
    const capsule = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 12)),
      silver,
    );
    capsule.position.set(-ROOM_R + 0.42, 1.66, 0);
    scene.add(capsule);
    const boothRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.012, 8, 32)), amberLed);
    boothRing.rotation.x = Math.PI / 2;
    boothRing.position.set(-ROOM_R + 0.42, 2.02, 0);
    scene.add(boothRing);

    for (const z of [-1.15, 1.15]) {
      addInWallSpeaker(-ROOM_R + 0.04, 1.42, z);
    }

    const boothAnchor = new THREE.Object3D();
    boothAnchor.position.set(-ROOM_R + 0.2, 1.5, 0);
    boothAnchor.name = "booth";
    scene.add(boothAnchor);
  }

  function addInWallSpeaker(x: number, y: number, z: number) {
    const panel = new THREE.Mesh(track(roundRectGeo(0.08, 0.62, 0.42, 0.06, 0.01)), blackMat);
    panel.position.set(x, y, z);
    panel.rotation.y = Math.PI / 2;
    scene.add(panel);
    const coneMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2a2a2c,
        emissive: ledColor,
        emissiveIntensity: 0.15,
        roughness: 0.6,
        metalness: 0.2,
      }),
    );
    speakerCones.push(coneMat);
    const woofer = new THREE.Mesh(track(new THREE.CircleGeometry(0.12, 24)), coneMat);
    woofer.position.set(x + 0.045, y - 0.08, z);
    woofer.rotation.y = Math.PI / 2;
    scene.add(woofer);
    const tweeter = new THREE.Mesh(track(new THREE.CircleGeometry(0.035, 16)), blackMat);
    tweeter.position.set(x + 0.046, y + 0.16, z);
    tweeter.rotation.y = Math.PI / 2;
    scene.add(tweeter);
  }

  function buildLounge() {
    const sofa = new THREE.Group();
    sofa.position.set(ROOM_R - 0.62, 0, 0);
    sofa.rotation.y = -Math.PI / 2;
    scene.add(sofa);

    const base = new THREE.Mesh(track(roundRectGeo(2.85, 0.34, 0.52, 0.12, 0.04)), darkFabric);
    base.position.y = 0.28;
    base.castShadow = true;
    base.receiveShadow = true;
    sofa.add(base);
    const backrest = new THREE.Mesh(track(roundRectGeo(2.82, 0.38, 0.12, 0.08, 0.02)), darkFabric);
    backrest.position.set(0, 0.52, -0.2);
    backrest.castShadow = true;
    sofa.add(backrest);
    for (const x of [-0.7, 0.15, 0.85]) {
      const pillow = new THREE.Mesh(
        track(roundRectGeo(0.38, 0.22, 0.14, 0.06, 0.03)),
        track(
          new THREE.MeshStandardMaterial({
            color: x === 0.15 ? 0xb8b4ae : 0xa8a6a2,
            roughness: 0.88,
            metalness: 0.02,
          }),
        ),
      );
      pillow.position.set(x, 0.52, -0.08);
      pillow.rotation.x = -0.2;
      sofa.add(pillow);
    }

    const waveGroup = new THREE.Group();
    waveGroup.position.set(ROOM_R - 0.1, 1.72, 0);
    waveGroup.rotation.y = -Math.PI / 2;
    scene.add(waveGroup);

    for (let i = 0; i < 4; i += 1) {
      const geo = track(new THREE.PlaneGeometry(2.9, 0.08, 72, 1));
      const posAttr = geo.attributes["position"];
      if (!posAttr) continue;
      const base = Float32Array.from(posAttr.array as ArrayLike<number>);
      waveRibbons.push({ geo, base });
      const mat = track(
        new THREE.MeshStandardMaterial({
          color: ledColor,
          emissive: ledColor,
          emissiveIntensity: 1.8,
          roughness: 0.35,
          metalness: 0.1,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
        }),
      );
      ledMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = (i - 1.5) * 0.09;
      waveGroup.add(mesh);
      const glow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.9, 0.16, 2, 1)),
        makeGlow(ledColor, 0.28),
      );
      glow.position.y = (i - 1.5) * 0.09;
      glow.position.z = -0.01;
      waveGroup.add(glow);
      glowMats.push(glow.material as THREE.MeshBasicMaterial);
    }

    const waveAnchor = new THREE.Object3D();
    waveAnchor.position.set(ROOM_R - 0.35, 1.72, 0);
    waveAnchor.name = "wave";
    scene.add(waveAnchor);
  }

  function buildBack() {
    const door = new THREE.Mesh(track(roundRectGeo(0.08, 2.05, 0.92, 0.06, 0.01)), plaster);
    door.position.set(0, 1.05, ROOM_R - 0.08);
    scene.add(door);
    const seam = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.9, 2.0, 0.01)),
      track(new THREE.MeshStandardMaterial({ color: 0xcfcbc6, roughness: 0.7, metalness: 0.04 })),
    );
    seam.position.set(0, 1.05, ROOM_R - 0.12);
    scene.add(seam);
    const handle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 10)),
      silver,
    );
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0.32, 1.05, ROOM_R - 0.14);
    scene.add(handle);

    for (const x of [-1.55, 1.55]) {
      const panel = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.72, 1.6, 0.04)),
        track(
          new THREE.MeshStandardMaterial({
            color: 0xc2c0bc,
            roughness: 0.82,
            metalness: 0.03,
          }),
        ),
      );
      panel.position.set(x, 1.35, ROOM_R - 0.06);
      scene.add(panel);
      for (let i = 0; i < 8; i += 1) {
        const slat = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.04, 1.5, 0.03)),
          track(new THREE.MeshStandardMaterial({ color: 0xb0aeaa, roughness: 0.8 })),
        );
        slat.position.set(x - 0.28 + i * 0.08, 1.35, ROOM_R - 0.09);
        scene.add(slat);
      }
    }
  }

  function makeLed(color: THREE.Color, intensity: number) {
    return track(
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: intensity,
        roughness: 0.28,
        metalness: 0.1,
      }),
    );
  }

  function makeGlow(color: THREE.Color, opacity: number) {
    return track(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
  }

  function addCoveShelf(y: number, tube: number) {
    const shelf = new THREE.Mesh(
      track(new THREE.TorusGeometry(ROOM_R - 0.07, tube, 8, 96)),
      plaster,
    );
    shelf.rotation.x = Math.PI / 2;
    shelf.position.y = y;
    scene.add(shelf);
  }

  function addLedRing(y: number, radius: number, tube: number, solid: boolean) {
    const mesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(radius, tube, 10, 96)),
      solid ? ledMat : glowMat,
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = y;
    scene.add(mesh);
  }

  function addPerimeterLights(y: number, count: number, intensity: number) {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + 0.2;
      const light = new THREE.PointLight(ledColor, intensity, 4.8, 2);
      light.position.set(Math.sin(a) * (ROOM_R - 0.45), y, Math.cos(a) * (ROOM_R - 0.45));
      scene.add(light);
      pointLights.push(light);
    }
  }

  function roundRectGeo(w: number, h: number, d: number, r: number, bevel: number) {
    const hw = w / 2;
    const hd = d / 2;
    const rr = Math.min(r, hw - 0.001, hd - 0.001);
    const s = new THREE.Shape();
    s.moveTo(-hw + rr, -hd);
    s.lineTo(hw - rr, -hd);
    s.absarc(hw - rr, -hd + rr, rr, -Math.PI / 2, 0, false);
    s.lineTo(hw, hd - rr);
    s.absarc(hw - rr, hd - rr, rr, 0, Math.PI / 2, false);
    s.lineTo(-hw + rr, hd);
    s.absarc(-hw + rr, hd - rr, rr, Math.PI / 2, Math.PI, false);
    s.lineTo(-hw, -hd + rr);
    s.absarc(-hw + rr, -hd + rr, rr, Math.PI, Math.PI * 1.5, false);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 12,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, 0);
    return geo;
  }

  let yaw = DEFAULT_YAW;
  let pitch = DEFAULT_PITCH;
  let radius = DEFAULT_RADIUS;
  let yawV = 0;
  let pitchV = 0;
  let viewTarget: { yaw: number; pitch: number; radius: number } | null = null;
  let pointerMode: "none" | "orbit" | "scroll" = "none";
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  const ndc = new THREE.Vector3();
  const world = new THREE.Vector3();

  const applyCamera = () => {
    const x = Math.sin(yaw) * radius;
    const z = Math.cos(yaw) * radius;
    const y = EYE_Y + pitch * 0.35;
    camera.position.set(x, y, z);
    camera.lookAt(0, 1.05 - pitch * 0.45, 0);
  };
  applyCamera();

  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onWebglLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const pointers = (e: PointerEvent, type: "down" | "move" | "up") => {
    if (type === "down") {
      pointerMode = "none";
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      viewTarget = null;
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    if (type === "up") {
      if (pointerMode === "orbit") opts.onFirstInteract();
      pointerMode = "none";
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      return;
    }
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    if (pointerMode === "none") {
      if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * 1.12) pointerMode = "orbit";
      else if (Math.abs(dy) > 8) pointerMode = "scroll";
    }
    if (pointerMode === "orbit") {
      e.preventDefault();
      yawV = (-dx * 0.0045 * 16) / dt;
      pitchV = (-dy * 0.0022 * 16) / dt;
      yaw += yawV;
      pitch = THREE.MathUtils.clamp(pitch + pitchV, -0.42, 0.28);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    }
  };

  const down = (e: PointerEvent) => pointers(e, "down");
  const move = (e: PointerEvent) => pointers(e, "move");
  const up = (e: PointerEvent) => pointers(e, "up");
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move, { passive: false });
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.style.touchAction = "pan-y";

  let raf = 0;
  let last = performance.now();
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  io.observe(canvas);

  const anchors: Record<HotspotId, THREE.Object3D | null> = {
    ceiling: ceilingAnchor,
    wave: scene.getObjectByName("wave") ?? null,
    console: scene.getObjectByName("console") ?? null,
    booth: scene.getObjectByName("booth") ?? null,
  };

  const project = (obj: THREE.Object3D | null, el: HTMLElement | null) => {
    if (!el) return;
    if (!obj) {
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
      return;
    }
    obj.getWorldPosition(world);
    ndc.copy(world).project(camera);
    const behind = ndc.z > 1 || ndc.z < -1;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const to = world.clone().sub(camera.position).normalize();
    const hidden = behind || camDir.dot(to) < 0.18;
    const w = host.clientWidth;
    const h = host.clientHeight;
    const x = (ndc.x * 0.5 + 0.5) * w;
    const y = (-ndc.y * 0.5 + 0.5) * h;
    const on = !hidden && x > 12 && y > 12 && x < w - 12 && y < h - 12;
    el.style.opacity = on ? "1" : "0";
    el.style.pointerEvents = on ? "auto" : "none";
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    if (viewTarget) {
      yaw = THREE.MathUtils.damp(yaw, viewTarget.yaw, 4.2, dt);
      pitch = THREE.MathUtils.damp(pitch, viewTarget.pitch, 4.2, dt);
      radius = THREE.MathUtils.damp(radius, viewTarget.radius, 4.2, dt);
      if (Math.abs(yaw - viewTarget.yaw) < 0.004 && Math.abs(pitch - viewTarget.pitch) < 0.004) {
        viewTarget = null;
      }
    } else if (pointerMode !== "orbit" && !reduced) {
      yawV *= 0.92;
      pitchV *= 0.9;
      yaw += yawV;
      pitch = THREE.MathUtils.clamp(pitch + pitchV, -0.42, 0.28);
    }

    applyCamera();

    consoleActive = Math.max(0, consoleActive - dt);
    boothPulse = Math.max(0, boothPulse - dt);
    wavePulse = Math.max(0, wavePulse - dt);
    ceilingPulse = Math.max(0, ceilingPulse - dt);

    const activeScreen = consoleActive > 0;
    if (!reduced || activeScreen) screen.draw(t, activeScreen);

    if (!reduced) {
      faders.forEach((f, i) => {
        const wave = activeScreen ? Math.sin(t * 3.4 + i * 0.8) * 0.04 : 0;
        f.position.z = 0.02 + wave;
      });
    }

    const waveAmp = 0.05 + soundLevel * 0.16 + wavePulse * 0.12;
    const speed = reduced ? 0 : 1.6 + soundLevel * 2.4;
    for (const ribbon of waveRibbons) {
      const pos = ribbon.geo.attributes["position"];
      if (!pos) continue;
      for (let i = 0; i < pos.count; i += 1) {
        const x = ribbon.base[i * 3] ?? 0;
        const y = ribbon.base[i * 3 + 1] ?? 0;
        const z =
          Math.sin(x * 2.6 + t * speed) * waveAmp +
          Math.sin(x * 6.1 + t * speed * 0.7) * waveAmp * 0.35;
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
      ribbon.geo.computeVertexNormals();
    }

    const coneGlow = 0.12 + soundLevel * 1.4 + boothPulse * 1.8;
    for (const m of speakerCones) m.emissiveIntensity = coneGlow;
    ledMat.emissiveIntensity = 2.2 * brightness + ceilingPulse * 1.4;
    amberLed.emissiveIntensity = 3.4 * (0.75 + brightness * 0.4);
    spot.intensity = 28 + brightness * 18;
    drumFill.intensity = 4 + brightness * 4;

    project(anchors.ceiling, opts.hotspotEls.ceiling);
    project(anchors.wave, scene.getObjectByName("wave") ? opts.hotspotEls.wave : null);
    project(anchors.console, opts.hotspotEls.console);
    project(anchors.booth, opts.hotspotEls.booth);

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  const applyLight = (name: LightName, b: number) => {
    brightness = b;
    ledColor.set(LIGHT_COLORS[name]);
    for (const m of ledMats) {
      m.color.copy(ledColor);
      m.emissive.copy(ledColor);
      m.emissiveIntensity = 2.2 * b;
    }
    for (const m of glowMats) m.color.copy(ledColor);
    for (const l of pointLights) {
      l.color.copy(ledColor);
      l.intensity = (l.distance > 5 ? 2.2 : 1.7) * b * 1.4;
    }
    hemi.color.copy(ledColor);
    hemi.intensity = 0.28 + b * 0.28;
    for (const m of speakerCones) m.emissive.copy(ledColor);
  };
  applyLight("Ice", brightness);

  return {
    setLight: applyLight,
    setView(preset) {
      const p = PRESETS[preset];
      viewTarget = { yaw: p.yaw, pitch: p.pitch, radius: p.radius };
      yawV = 0;
      pitchV = 0;
    },
    setSoundLevel(level) {
      soundLevel = level;
    },
    setReducedMotion(v) {
      reduced = v;
    },
    pulseConsole() {
      consoleActive = 6;
    },
    pulseBooth() {
      boothPulse = 4;
    },
    pulseWave() {
      wavePulse = 3.5;
    },
    pulseCeiling() {
      ceilingPulse = 2.2;
    },
    resize() {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) m.dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
      for (const d of disposables) d.dispose();
    },
  };
}
