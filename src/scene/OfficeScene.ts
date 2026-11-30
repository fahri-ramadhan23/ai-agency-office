import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import {
  AGENTS,
  AgentId,
  CAMERA_PRESETS,
  CameraPresetId,
  CORRIDOR_Z,
  Vec3Tuple,
  WorkflowHop,
} from '../data/officeData';
import { createRobloxAgent, RobloxAgentInstance } from './characters';
import { buildOfficeEnvironment, RoomHighlightMap } from './furniture';

interface WalkPlan {
  actorId: AgentId;
  targetId: AgentId;
  packetLabel: string;
  phase: 'to_target' | 'pause_handoff' | 'to_home';
  forwardPoints: THREE.Vector3[];
  returnPoints: THREE.Vector3[];
  segmentIndex: number;
  pauseTimer: number;
  onArriveResolve?: () => void;
}

export class OfficeScene {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private controls: OrbitControls;
  private agents: Record<AgentId, RobloxAgentInstance>;
  private highlights: RoomHighlightMap;
  private clock = new THREE.Clock();
  private rafId: number | null = null;
  private selectedId: AgentId = 'ceo';
  private onSelectAgent?: (id: AgentId) => void;

  // Smooth camera transition state
  private camLerp: {
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  } = {
    active: false,
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
  };
  private activePresetId: CameraPresetId = 'overview';

  // Active 3D avatar delivery state
  private activeWalk: WalkPlan | null = null;
  private pointerDownPos = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();

  constructor(container: HTMLElement, onSelectAgent?: (id: AgentId) => void) {
    this.container = container;
    this.onSelectAgent = onSelectAgent;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeef2f7);
    this.scene.fog = new THREE.Fog(0xeef2f7, 36, 72);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 120);
    const overview = CAMERA_PRESETS[0];
    const { position, target } = this.getResponsivePreset(overview.id);
    this.camera.position.set(position.x, position.y, position.z);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.inset = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.target.set(target.x, target.y, target.z);
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minPolarAngle = Math.PI * 0.14;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 36;
    this.controls.addEventListener('start', () => {
      this.camLerp.active = false;
    });

    this.setupLighting();
    this.highlights = buildOfficeEnvironment(this.scene);

    this.agents = {
      ceo: createRobloxAgent(AGENTS.ceo),
      manager: createRobloxAgent(AGENTS.manager),
      hunter: createRobloxAgent(AGENTS.hunter),
      engineering: createRobloxAgent(AGENTS.engineering),
      editorial: createRobloxAgent(AGENTS.editorial),
      qafinance: createRobloxAgent(AGENTS.qafinance),
    };
    (Object.values(this.agents) as RobloxAgentInstance[]).forEach((agent) => {
      this.scene.add(agent.root);
    });

    this.selectAgent('ceo', false);
    this.bindEvents();
    this.animate();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8c6b0, 1.15);
    hemi.position.set(0, 18, 0);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.55);
    sun.position.set(14, 24, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 65;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const skyFill = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    skyFill.position.set(-16, 12, -14);
    this.scene.add(skyFill);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
  }

  private getResponsivePreset(presetId: CameraPresetId): { position: Vec3Tuple; target: Vec3Tuple } {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId) || CAMERA_PRESETS[0];
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);

    const position = { ...preset.position };
    const target = { ...preset.target };

    if (presetId === 'overview') {
      const dist = Math.hypot(position.x - target.x, position.y - target.y, position.z - target.z);
      const pullBack = aspect < 0.75 ? Math.max(1.35, 0.92 / Math.max(aspect, 0.35)) : aspect < 1.1 ? 1.18 : 1;
      const dir = new THREE.Vector3(position.x - target.x, position.y - target.y, position.z - target.z).normalize();
      position.x = target.x + dir.x * dist * pullBack;
      position.y = target.y + dir.y * dist * pullBack + (aspect < 0.75 ? 1.2 : 0);
      position.z = target.z + dir.z * dist * pullBack;
    } else if (aspect < 0.75) {
      const dist = Math.hypot(position.x - target.x, position.y - target.y, position.z - target.z);
      const dir = new THREE.Vector3(position.x - target.x, position.y - target.y, position.z - target.z).normalize();
      position.x = target.x + dir.x * dist * 1.2;
      position.y = target.y + dir.y * dist * 1.2 + 0.8;
      position.z = target.z + dir.z * dist * 1.2;
    }

    return { position, target };
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    this.setCameraPreset(this.activePresetId);
  };

  private handlePointerDown = (ev: PointerEvent): void => {
    this.pointerDownPos.set(ev.clientX, ev.clientY);
  };

  private handlePointerUp = (ev: PointerEvent): void => {
    const dist = Math.hypot(ev.clientX - this.pointerDownPos.x, ev.clientY - this.pointerDownPos.y);
    if (dist > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    const hitTargets: THREE.Object3D[] = [
      ...Object.values(this.highlights),
      ...Object.values(this.agents).map((a) => a.root),
    ];
    const hits = this.raycaster.intersectObjects(hitTargets, true);
    for (const hit of hits) {
      const id = hit.object.userData.agentId as AgentId | undefined;
      if (id && AGENTS[id]) {
        this.selectAgent(id, true);
        break;
      }
    }
  };

  public selectAgent(id: AgentId, notify = true): void {
    this.selectedId = id;
    (Object.keys(this.highlights) as AgentId[]).forEach((key) => {
      const mat = this.highlights[key].material as THREE.MeshBasicMaterial;
      mat.opacity = key === id ? 0.14 : 0.0;
    });
    if (notify && this.onSelectAgent) {
      this.onSelectAgent(id);
    }
  }

  public setCameraPreset(presetId: CameraPresetId): void {
    this.activePresetId = presetId;
    const { position, target } = this.getResponsivePreset(presetId);
    this.camLerp.targetPos.set(position.x, position.y, position.z);
    this.camLerp.targetLook.set(target.x, target.y, target.z);
    this.camLerp.active = true;
  }

  private toVec3(t: Vec3Tuple): THREE.Vector3 {
    return new THREE.Vector3(t.x, t.y, t.z);
  }

  private buildForwardRoute(actorId: AgentId, targetId: AgentId): THREE.Vector3[] {
    const from = AGENTS[actorId];
    const to = AGENTS[targetId];
    const pts: THREE.Vector3[] = [];

    // Side-step around executive desk if exiting CEO/Manager rooms
    if (actorId === 'ceo' || actorId === 'manager') {
      pts.push(new THREE.Vector3(from.doorPos.x, 0, from.homePos.z));
    } else {
      pts.push(new THREE.Vector3(from.doorPos.x, 0, from.homePos.z));
    }

    pts.push(this.toVec3(from.roomEntryPos));
    pts.push(this.toVec3(from.doorPos));
    pts.push(new THREE.Vector3(from.doorPos.x, 0, CORRIDOR_Z));
    pts.push(new THREE.Vector3(to.doorPos.x, 0, CORRIDOR_Z));
    pts.push(this.toVec3(to.doorPos));
    pts.push(this.toVec3(to.roomEntryPos));
    return pts;
  }

  public cancelWalk(): void {
    if (this.activeWalk) {
      const prevResolve = this.activeWalk.onArriveResolve;
      const prevActor = this.agents[this.activeWalk.actorId];
      prevActor.root.position.copy(this.toVec3(prevActor.profile.homePos));
      prevActor.root.rotation.y = prevActor.profile.homeRotY;
      prevActor.setCarrying(false);
      prevActor.setBubble(prevActor.profile.defaultBubble, false);
      const prevTarget = this.agents[this.activeWalk.targetId];
      prevTarget.setBubble(prevTarget.profile.defaultBubble, false);
      this.activeWalk = null;
      prevResolve?.();
    }
  }

  public executeHop(hop: WorkflowHop): Promise<void> {
    this.cancelWalk();

    return new Promise((resolve) => {
      const forwardPoints = this.buildForwardRoute(hop.actor, hop.target);
      const actor = this.agents[hop.actor];
      const returnPoints = [
        ...forwardPoints.slice(0, -1).reverse(),
        this.toVec3(actor.profile.homePos),
      ];

      actor.setCarrying(true, hop.packetLabel);
      this.selectAgent(hop.target, false);

      this.activeWalk = {
        actorId: hop.actor,
        targetId: hop.target,
        packetLabel: hop.packetLabel,
        phase: 'to_target',
        forwardPoints,
        returnPoints,
        segmentIndex: 0,
        pauseTimer: 0,
        onArriveResolve: resolve,
      };
    });
  }

  private stepWalk(dt: number, elapsed: number): void {
    const walk = this.activeWalk;
    if (!walk) return;

    const actor = this.agents[walk.actorId];
    const target = this.agents[walk.targetId];

    if (walk.phase === 'pause_handoff') {
      actor.animateIdle(elapsed);
      walk.pauseTimer -= dt;
      if (walk.pauseTimer <= 0) {
        actor.setCarrying(false);
        actor.setBubble('Kembali ke meja', false);
        walk.phase = 'to_home';
        walk.segmentIndex = 0;
      }
      return;
    }

    const waypoints = walk.phase === 'to_target' ? walk.forwardPoints : walk.returnPoints;
    const dest = waypoints[walk.segmentIndex];
    if (!dest) {
      if (walk.phase === 'to_target') {
        walk.phase = 'pause_handoff';
        walk.pauseTimer = 0.55;
        target.setBubble(walk.packetLabel, true);
        // Face toward target's workstation during handoff
        const lookDx = target.root.position.x - actor.root.position.x;
        const lookDz = target.root.position.z - actor.root.position.z;
        actor.root.rotation.y = Math.atan2(lookDx, lookDz);
      } else {
        actor.root.position.copy(this.toVec3(actor.profile.homePos));
        actor.root.rotation.y = actor.profile.homeRotY;
        actor.setCarrying(false);
        actor.setBubble(actor.profile.defaultBubble, false);
        target.setBubble(target.profile.defaultBubble, false);
        const done = walk.onArriveResolve;
        this.activeWalk = null;
        if (done) done();
      }
      return;
    }

    const speed = 5.4;
    const pos = actor.root.position;
    const dx = dest.x - pos.x;
    const dz = dest.z - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.08) {
      pos.set(dest.x, 0, dest.z);
      walk.segmentIndex += 1;
    } else {
      const step = Math.min(dist, speed * dt);
      pos.x += (dx / dist) * step;
      pos.z += (dz / dist) * step;
      actor.root.rotation.y = Math.atan2(dx, dz);
    }

    actor.animateWalk(elapsed, walk.phase === 'to_target');
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    if (this.camLerp.active) {
      const factor = 1 - Math.exp(-5.5 * dt);
      this.camera.position.lerp(this.camLerp.targetPos, factor);
      this.controls.target.lerp(this.camLerp.targetLook, factor);
      if (this.camera.position.distanceTo(this.camLerp.targetPos) < 0.05) {
        this.camLerp.active = false;
      }
    }

    if (this.activeWalk) {
      this.stepWalk(dt, elapsed);
    }

    (Object.values(this.agents) as RobloxAgentInstance[]).forEach((agent) => {
      if (!this.activeWalk || this.activeWalk.actorId !== agent.profile.id) {
        agent.animateIdle(elapsed);
      }
    });

    // Subtle breathing glow on currently selected room
    const activeMat = this.highlights[this.selectedId]?.material as THREE.MeshBasicMaterial | undefined;
    if (activeMat) {
      activeMat.opacity = 0.1 + Math.sin(elapsed * 2.5) * 0.03;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.cancelWalk();
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    if (this.labelRenderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.labelRenderer.domElement);
    }
  }
}
