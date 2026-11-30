import * as THREE from 'three';
import { AgentId, AGENTS } from '../data/officeData';
import {
  createAcousticSlatTexture,
  createKanbanBoardTexture,
  createMonitorScreenTexture,
  createOakFloorTexture,
  createOfficeSignTexture,
  createTravertineTexture,
  ScreenTheme,
} from './textures';

function makeBox(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

function createGlassSegment(x1: number, z1: number, x2: number, z2: number, height = 2.85): THREE.Group {
  const group = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.15,
    depthWrite: false,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.65,
  });

  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.05, height - 0.14, len), glassMat);
  panel.position.y = height / 2;

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), frameMat);
  topRail.position.y = height - 0.04;
  topRail.castShadow = true;

  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), frameMat);
  bottomRail.position.y = 0.04;
  bottomRail.receiveShadow = true;

  const startPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, height, 0.09), frameMat);
  startPost.position.set(0, height / 2, -len / 2);
  startPost.castShadow = true;

  const endPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, height, 0.09), frameMat);
  endPost.position.set(0, height / 2, len / 2);
  endPost.castShadow = true;

  group.add(panel, topRail, bottomRail, startPost, endPost);
  group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
  group.rotation.y = angle;
  return group;
}

function createWorkstation(
  themeLeft: ScreenTheme,
  themeRight: ScreenTheme,
  accentHex: number,
  isExecutive = false
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: isExecutive ? 0x6b4226 : 0xd6b084,
    roughness: 0.42,
    metalness: 0.05,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.65,
  });
  const width = isExecutive ? 2.6 : 2.15;
  const depth = isExecutive ? 1.1 : 0.95;

  const top = makeBox(width, 0.07, depth, woodMat);
  top.position.y = 0.76;
  group.add(top);

  const legOffsets = [
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = makeBox(0.07, 0.74, 0.07, legMat);
    leg.position.set(lx, 0.37, lz);
    group.add(leg);
  });

  // Left & Right Monitors placed toward outer desk edges so seated/standing character face remains visible
  const monitorBackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.4 });
  const createMonitor = (xPos: number, rotY: number, theme: ScreenTheme) => {
    const mon = new THREE.Group();
    const screenMat = new THREE.MeshStandardMaterial({
      map: createMonitorScreenTexture(theme),
      roughness: 0.25,
      emissive: 0xffffff,
      emissiveMap: createMonitorScreenTexture(theme),
      emissiveIntensity: 0.18,
    });
    const housing = makeBox(0.76, 0.46, 0.04, monitorBackMat);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.41), screenMat);
    screen.position.z = 0.022;
    const stand = makeBox(0.06, 0.16, 0.06, legMat);
    stand.position.y = -0.26;
    const foot = makeBox(0.24, 0.02, 0.16, legMat);
    foot.position.y = -0.34;
    mon.add(housing, screen, stand, foot);
    mon.position.set(xPos, 1.14, isExecutive ? 0.18 : 0.12);
    mon.rotation.y = rotY;
    return mon;
  };

  group.add(createMonitor(-width * 0.31, 0.16, themeLeft));
  group.add(createMonitor(width * 0.31, -0.16, themeRight));

  // Desk blotter, keyboard & accent lamp
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const blotter = makeBox(0.84, 0.012, 0.36, padMat, false);
  blotter.position.set(0, 0.802, -0.18);
  const kbd = makeBox(0.42, 0.022, 0.14, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
  kbd.position.set(0, 0.816, -0.18);

  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.3 })
  );
  cup.position.set(0.32, 0.845, -0.22);
  cup.castShadow = true;

  group.add(blotter, kbd, cup);
  return group;
}

function createSwivelChair(seatHex: number): THREE.Group {
  const chair = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.8 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: seatHex, roughness: 0.65 });

  const base = makeBox(0.54, 0.05, 0.54, chromeMat);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.38, 12), chromeMat);
  stem.position.y = 0.24;
  const seat = makeBox(0.56, 0.09, 0.52, cushionMat);
  seat.position.y = 0.46;
  const backrest = makeBox(0.52, 0.56, 0.09, cushionMat);
  backrest.position.set(0, 0.76, -0.22);

  chair.add(base, stem, seat, backrest);
  return chair;
}

function createPlantPot(scale = 1): THREE.Group {
  const plant = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.44, 16), potMat);
  pot.position.y = 0.22;
  pot.castShadow = true;
  pot.receiveShadow = true;

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 14), soilMat);
  soil.position.y = 0.43;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 8), soilMat);
  stem.position.y = 0.7;

  plant.add(pot, soil, stem);

  const crowns: Array<[number, number, number, number, boolean]> = [
    [0, 1.05, 0, 0.32, false],
    [-0.18, 0.88, 0.14, 0.23, true],
    [0.2, 0.9, -0.1, 0.24, false],
    [0.06, 0.86, 0.2, 0.22, true],
    [-0.1, 0.95, -0.18, 0.21, true],
  ];
  crowns.forEach(([x, y, z, r, bright]) => {
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      bright ? leafLightMat : leafMat
    );
    foliage.position.set(x, y, z);
    foliage.castShadow = true;
    plant.add(foliage);
  });

  plant.scale.setScalar(scale);
  return plant;
}

function createLoungeSofa(): THREE.Group {
  const group = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78502e, roughness: 0.45 });

  const sofaBase = makeBox(2.2, 0.34, 0.9, fabricMat);
  sofaBase.position.y = 0.24;
  const sofaBack = makeBox(2.2, 0.5, 0.2, fabricMat);
  sofaBack.position.set(0, 0.62, -0.35);
  const armL = makeBox(0.2, 0.44, 0.9, fabricMat);
  armL.position.set(-1.0, 0.42, 0);
  const armR = makeBox(0.2, 0.44, 0.9, fabricMat);
  armR.position.set(1.0, 0.42, 0);

  const tableTop = makeBox(1.2, 0.06, 0.68, woodMat);
  tableTop.position.set(0, 0.38, 1.1);
  const tableLeg = makeBox(0.9, 0.35, 0.45, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
  tableLeg.position.set(0, 0.175, 1.1);

  group.add(sofaBase, sofaBack, armL, armR, tableTop, tableLeg);
  return group;
}

function createConferenceSet(): THREE.Group {
  const group = new THREE.Group();
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.35 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });

  const top = makeBox(2.5, 0.08, 1.35, tableMat);
  top.position.y = 0.76;
  const baseL = makeBox(0.14, 0.74, 0.8, legMat);
  baseL.position.set(-0.75, 0.37, 0);
  const baseR = makeBox(0.14, 0.74, 0.8, legMat);
  baseR.position.set(0.75, 0.37, 0);
  group.add(top, baseL, baseR);

  const chairCoords: Array<[number, number, number]> = [
    [-0.65, -0.95, 0],
    [0.65, -0.95, 0],
    [-0.65, 0.95, Math.PI],
    [0.65, 0.95, Math.PI],
  ];
  chairCoords.forEach(([x, z, rotY]) => {
    const ch = createSwivelChair(0x4f46e5);
    ch.position.set(x, 0, z);
    ch.rotation.y = rotY;
    group.add(ch);
  });

  return group;
}

function createServerTower(): THREE.Group {
  const rack = new THREE.Group();
  const cabinet = makeBox(0.9, 2.0, 0.85, new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 }));
  cabinet.position.y = 1.0;
  rack.add(cabinet);

  for (let i = 0; i < 6; i++) {
    const ledColor = i % 2 === 0 ? 0x22c55e : 0x38bdf8;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.05, 0.04),
      new THREE.MeshStandardMaterial({
        color: ledColor,
        emissive: ledColor,
        emissiveIntensity: 0.85,
      })
    );
    bar.position.set(0, 0.4 + i * 0.25, -0.43);
    rack.add(bar);
  }
  return rack;
}

function createBookcase(accentHex: number): THREE.Group {
  const shelf = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9c6e46, roughness: 0.5 });
  const frame = makeBox(1.5, 1.9, 0.42, wood);
  frame.position.y = 0.95;
  shelf.add(frame);

  const bookColors = [accentHex, 0x334155, 0xe2e8f0, 0xb45309, 0x0369a1];
  for (let r = 0; r < 3; r++) {
    for (let b = 0; b < 5; b++) {
      const book = makeBox(0.18, 0.28, 0.28, new THREE.MeshStandardMaterial({ color: bookColors[(r + b) % bookColors.length], roughness: 0.6 }));
      book.position.set(-0.48 + b * 0.23, 0.48 + r * 0.5, -0.14);
      shelf.add(book);
    }
  }
  return shelf;
}

function createFilingCabinet(accentHex: number): THREE.Group {
  const cab = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.25 });
  const body = makeBox(1.4, 1.45, 0.65, metal);
  body.position.y = 0.725;
  cab.add(body);

  const handleMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.3, metalness: 0.6 });
  for (let i = 0; i < 3; i++) {
    const h = makeBox(0.5, 0.04, 0.04, handleMat);
    h.position.set(0, 0.35 + i * 0.4, -0.34);
    cab.add(h);
  }
  return cab;
}

export interface RoomHighlightMap {
  [key: string]: THREE.Mesh;
}

export function buildOfficeEnvironment(scene: THREE.Scene): RoomHighlightMap {
  const highlights: RoomHighlightMap = {};

  // Architectural Base Plinth
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.85 });
  const plinth = makeBox(30.8, 0.35, 20.6, plinthMat, false, true);
  plinth.position.set(0, -0.18, -0.1);
  scene.add(plinth);

  // Main Warm Oak Flooring (Corridor & South Divisions)
  const oakMat = new THREE.MeshStandardMaterial({
    map: createOakFloorTexture(7, 4),
    roughness: 0.62,
    metalness: 0.02,
  });
  const mainFloor = makeBox(30, 0.06, 12.2, oakMat, false, true);
  mainFloor.position.set(0, 0, 3.6);
  scene.add(mainFloor);

  // Executive Travertine Marble/Stone Flooring (North CEO & Manager Suites)
  const travertineMat = new THREE.MeshStandardMaterial({
    map: createTravertineTexture(6, 2),
    roughness: 0.48,
    metalness: 0.04,
  });
  const northFloor = makeBox(30, 0.06, 7.8, travertineMat, false, true);
  northFloor.position.set(0, 0, -6.1);
  scene.add(northFloor);

  // Corridor Carpet Runner Guide Strip
  const runner = makeBox(
    25.4,
    0.015,
    1.65,
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.9 }),
    false,
    true
  );
  runner.position.set(0, 0.032, -0.6);
  scene.add(runner);

  // Perimeter Exterior Architectural Walls
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });

  // North Wall Pillars & Panoramic Windows (Z = -10)
  const northWallLeft = makeBox(4.5, 4.1, 0.26, plasterMat);
  northWallLeft.position.set(-12.75, 2.05, -10.0);
  const northWallCenter = makeBox(5.2, 4.1, 0.26, plasterMat);
  northWallCenter.position.set(0, 2.05, -10.0);
  const northWallRight = makeBox(4.5, 4.1, 0.26, plasterMat);
  northWallRight.position.set(12.75, 2.05, -10.0);

  // Lower & Upper Window Framing + Sunlit Glass Backdrop
  const northBottomLeft = makeBox(7.9, 0.95, 0.24, plasterMat);
  northBottomLeft.position.set(-6.55, 0.48, -10.0);
  const northBottomRight = makeBox(7.9, 0.95, 0.24, plasterMat);
  northBottomRight.position.set(6.55, 0.48, -10.0);

  const windowSkyMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(7.9, 2.8, 0.06), windowSkyMat);
  winL.position.set(-6.55, 2.35, -10.0);
  const winR = new THREE.Mesh(new THREE.BoxGeometry(7.9, 2.8, 0.06), windowSkyMat);
  winR.position.set(6.55, 2.35, -10.0);

  // Acoustic Wood Slat Feature Wall Behind CEO & Manager Desks
  const slatMat = new THREE.MeshStandardMaterial({ map: createAcousticSlatTexture(), roughness: 0.65 });
  const ceoSlat = makeBox(4.4, 2.85, 0.14, slatMat);
  ceoSlat.position.set(-8.6, 1.45, -9.84);
  const mgrSlat = makeBox(4.4, 2.85, 0.14, slatMat);
  mgrSlat.position.set(8.4, 1.45, -9.84);

  scene.add(
    northWallLeft,
    northWallCenter,
    northWallRight,
    northBottomLeft,
    northBottomRight,
    winL,
    winR,
    ceoSlat,
    mgrSlat
  );

  // Framed Real Profile Photo (`./profile.jpg`) in CEO Suite
  const ceoPortraitFrame = makeBox(1.5, 1.5, 0.08, new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, metalness: 0.65 }));
  ceoPortraitFrame.position.set(-8.6, 2.25, -9.74);
  const portraitCanvasMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const loader = new THREE.TextureLoader();
  loader.load('./profile.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    portraitCanvasMat.map = tex;
    portraitCanvasMat.needsUpdate = true;
  });
  const ceoPortraitArt = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.28), portraitCanvasMat);
  ceoPortraitArt.position.set(-8.6, 2.25, -9.69);
  scene.add(ceoPortraitFrame, ceoPortraitArt);

  // Executive 3D Wall Signboard: FAHRI AGENT OFFICE on Central North Pillar
  const signBack = makeBox(4.35, 1.12, 0.09, new THREE.MeshStandardMaterial({ color: 0xc89d54, roughness: 0.3, metalness: 0.7 }));
  signBack.position.set(0, 2.75, -9.83);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.0),
    new THREE.MeshStandardMaterial({ map: createOfficeSignTexture(), roughness: 0.35 })
  );
  signFace.position.set(0, 2.75, -9.78);
  scene.add(signBack, signFace);

  // Kanban Strategy Board on Manager Room Wall
  const kanbanFrame = makeBox(3.1, 1.75, 0.08, trimMat);
  kanbanFrame.position.set(2.8, 2.2, -9.82);
  const kanbanFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.94, 1.58),
    new THREE.MeshStandardMaterial({ map: createKanbanBoardTexture(), roughness: 0.35 })
  );
  kanbanFace.position.set(2.8, 2.2, -9.77);
  scene.add(kanbanFrame, kanbanFace);

  // East & West Side Walls
  const westWall = makeBox(0.24, 3.6, 19.6, plasterMat);
  westWall.position.set(-15.0, 1.8, -0.2);
  const eastWall = makeBox(0.24, 3.6, 19.6, plasterMat);
  eastWall.position.set(15.0, 1.8, -0.2);
  scene.add(westWall, eastWall);

  // Interior Glass Partitions & Open Doorways
  // Divider between CEO and Manager (North Wing)
  scene.add(createGlassSegment(0, -10.0, 0, -2.2));
  // Corridor wall along North Wing (Z = -2.2), openings at X = -5.5 (CEO) & X = +6.5 (Manager)
  scene.add(createGlassSegment(-15, -2.2, -6.7, -2.2));
  scene.add(createGlassSegment(-4.3, -2.2, 5.3, -2.2));
  scene.add(createGlassSegment(7.7, -2.2, 15, -2.2));

  // South Wing Division Dividers (Z = +1.0 to +9.5 at X = -7.5, 0, +7.5)
  [-7.5, 0, 7.5].forEach((x) => {
    scene.add(createGlassSegment(x, 1.0, x, 9.5, 2.6));
  });
  // South Wing Corridor Wall along Z = +1.0 with doorways centered at -11.25, -3.75, +3.75, +11.25
  const southWallSegments: Array<[number, number]> = [
    [-15.0, -12.45],
    [-10.05, -4.95],
    [-2.55, 2.55],
    [4.95, 10.05],
    [12.45, 15.0],
  ];
  southWallSegments.forEach(([x1, x2]) => {
    scene.add(createGlassSegment(x1, 1.0, x2, 1.0, 2.6));
  });

  // Low Elegant Glass Balustrade along Southern Front (Z = 9.5)
  scene.add(createGlassSegment(-15, 9.5, 15, 9.5, 0.72));

  // Furnish CEO Suite
  const ceoRug = makeBox(4.8, 0.015, 3.4, new THREE.MeshStandardMaterial({ color: 0xe7e0d3, roughness: 0.95 }), false, true);
  ceoRug.position.set(-8.6, 0.035, -6.5);
  const ceoDesk = createWorkstation('exec', 'ops', 0xd97706, true);
  ceoDesk.position.set(-8.6, 0, -6.5);
  const ceoChair = createSwivelChair(0x1e3a5f);
  ceoChair.position.set(-8.6, 0, -8.22);
  ceoChair.rotation.y = 0.14;
  const ceoLounge = createLoungeSofa();
  ceoLounge.position.set(-12.5, 0, -5.8);
  ceoLounge.rotation.y = Math.PI / 2;
  const ceoPlant = createPlantPot(1.15);
  ceoPlant.position.set(-13.8, 0, -8.8);
  scene.add(ceoRug, ceoDesk, ceoChair, ceoLounge, ceoPlant);

  // Furnish Manager Suite
  const mgrRug = makeBox(4.4, 0.015, 3.4, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 }), false, true);
  mgrRug.position.set(8.4, 0.035, -6.5);
  const mgrDesk = createWorkstation('ops', 'radar', 0x4f46e5, true);
  mgrDesk.position.set(8.4, 0, -6.5);
  const mgrChair = createSwivelChair(0x3730a3);
  mgrChair.position.set(8.4, 0, -8.22);
  mgrChair.rotation.y = -0.14;
  const confSet = createConferenceSet();
  confSet.position.set(2.9, 0, -5.8);
  const mgrPlant = createPlantPot(1.1);
  mgrPlant.position.set(13.8, 0, -8.8);
  scene.add(mgrRug, mgrDesk, mgrChair, confSet, mgrPlant);

  // Furnish 4 South Divisions (Side-angled desk layout so characters face toward camera!)
  const southDesks: Array<{
    id: AgentId;
    x: number;
    leftTheme: ScreenTheme;
    rightTheme: ScreenTheme;
    extra: 'plant' | 'server' | 'books' | 'cabinet';
  }> = [
    { id: 'hunter', x: -12.6, leftTheme: 'radar', rightTheme: 'ops', extra: 'plant' },
    { id: 'engineering', x: -5.1, leftTheme: 'code', rightTheme: 'exec', extra: 'server' },
    { id: 'editorial', x: 2.4, leftTheme: 'docs', rightTheme: 'radar', extra: 'books' },
    { id: 'qafinance', x: 9.9, leftTheme: 'qa', rightTheme: 'exec', extra: 'cabinet' },
  ];

  southDesks.forEach((cfg) => {
    const agent = AGENTS[cfg.id];
    const desk = createWorkstation(cfg.leftTheme, cfg.rightTheme, agent.uniformBodyHex, false);
    desk.position.set(cfg.x, 0, 5.5);
    desk.rotation.y = Math.PI / 2;

    const chair = createSwivelChair(agent.uniformBodyHex);
    chair.position.set(cfg.x + 1.72, 0, 5.75);
    chair.rotation.y = -Math.PI / 2 - 0.2;

    const plant = createPlantPot(0.92);
    plant.position.set(cfg.x - 1.3, 0, 2.2);
    scene.add(desk, chair, plant);

    if (cfg.extra === 'server') {
      const rack = createServerTower();
      rack.position.set(cfg.x + 3.85, 0, 8.2);
      scene.add(rack);
    } else if (cfg.extra === 'books') {
      const shelf = createBookcase(agent.uniformBodyHex);
      shelf.position.set(cfg.x + 3.5, 0, 8.4);
      scene.add(shelf);
    } else if (cfg.extra === 'cabinet') {
      const cab = createFilingCabinet(agent.uniformTrimHex);
      cab.position.set(cfg.x + 3.55, 0, 8.2);
      scene.add(cab);
    } else {
      const loungeBench = makeBox(1.8, 0.42, 0.72, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 }));
      loungeBench.position.set(cfg.x + 3.2, 0.21, 8.2);
      scene.add(loungeBench);
    }
  });

  // Warm Modern Linear Ceiling Light Bars (Elevated above rooms)
  const lightBarMat = new THREE.MeshBasicMaterial({ color: 0xfffef7 });
  const lightBracketMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
  [-8.6, 8.4, -11.25, -3.75, 3.75, 11.25].forEach((lx, idx) => {
    const lz = idx < 2 ? -6.1 : 5.2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.16), lightBarMat);
    bar.position.set(lx, 3.45, lz);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.04, 0.2), lightBracketMat);
    frame.position.set(lx, 3.49, lz);
    scene.add(bar, frame);
  });

  // Interactive Room Floor Plates & Accent Selection Rings (for easy clicking + highlight glow)
  const roomBounds: Record<AgentId, { x: number; z: number; w: number; d: number }> = {
    ceo: { x: -7.5, z: -6.1, w: 14.6, d: 7.4 },
    manager: { x: 7.5, z: -6.1, w: 14.6, d: 7.4 },
    hunter: { x: -11.25, z: 5.25, w: 7.1, d: 8.1 },
    engineering: { x: -3.75, z: 5.25, w: 7.1, d: 8.1 },
    editorial: { x: 3.75, z: 5.25, w: 7.1, d: 8.1 },
    qafinance: { x: 11.25, z: 5.25, w: 7.1, d: 8.1 },
  };

  (Object.keys(roomBounds) as AgentId[]).forEach((agentId) => {
    const b = roomBounds[agentId];
    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(b.w, b.d),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(AGENTS[agentId].accentHex),
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    hitPlane.rotation.x = -Math.PI / 2;
    hitPlane.position.set(b.x, 0.045, b.z);
    hitPlane.userData.agentId = agentId;
    highlights[agentId] = hitPlane;
    scene.add(hitPlane);
  });

  return highlights;
}
