import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { AgentProfile } from '../data/officeData';
import { createRobloxFaceTexture, createUniformTorsoTexture } from './textures';

export interface RobloxAgentInstance {
  profile: AgentProfile;
  root: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  folderProp: THREE.Group;
  bubbleEl: HTMLDivElement;
  setCarrying: (carrying: boolean, message?: string) => void;
  setBubble: (text: string, active?: boolean) => void;
  animateIdle: (elapsed: number) => void;
  animateWalk: (elapsed: number, carrying: boolean) => void;
}

export function createRobloxAgent(profile: AgentProfile): RobloxAgentInstance {
  const root = new THREE.Group();
  root.position.set(profile.homePos.x, profile.homePos.y, profile.homePos.z);
  root.rotation.y = profile.homeRotY;

  const trouserMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: profile.uniformBodyHex, roughness: 0.55 });
  const skinMat = new THREE.MeshStandardMaterial({ color: profile.skinHex, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: profile.hairHex, roughness: 0.75 });

  // Torso with custom corporate blazer/vest + ID badge front texture
  const frontTex = createUniformTorsoTexture(
    profile.uniformBodyHex,
    profile.uniformTrimHex,
    Boolean(profile.hasTie),
    profile.code
  );
  const torsoSideMat = new THREE.MeshStandardMaterial({ color: profile.uniformBodyHex, roughness: 0.55 });
  const torsoFrontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.55 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.42), [
    torsoSideMat, // +X
    torsoSideMat, // -X
    torsoSideMat, // +Y
    torsoSideMat, // -Y
    torsoFrontMat, // +Z (front chest)
    torsoSideMat, // -Z (back)
  ]);
  torso.position.y = 1.12;
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Left & Right Legs (Pivot at hip y = 0.73)
  const buildLeg = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.73, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.36), trouserMat);
    leg.position.y = -0.31;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.11, 0.41), shoeMat);
    shoe.position.set(0, -0.675, 0.025);
    shoe.castShadow = true;
    pivot.add(leg, shoe);
    return pivot;
  };
  const leftLegPivot = buildLeg(-0.19);
  const rightLegPivot = buildLeg(0.19);
  root.add(leftLegPivot, rightLegPivot);

  // Left & Right Arms (Pivot at shoulder y = 1.46)
  const buildArm = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.44, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.3), sleeveMat);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.26), skinMat);
    hand.position.y = -0.58;
    hand.castShadow = true;
    pivot.add(sleeve, hand);
    return pivot;
  };
  const leftArmPivot = buildArm(-0.52);
  const rightArmPivot = buildArm(0.52);
  root.add(leftArmPivot, rightArmPivot);

  // Held Task Portfolio / Document Briefcase on Right Hand
  const folderProp = new THREE.Group();
  const folderCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.28, 0.07),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(profile.accentHex),
      emissive: new THREE.Color(profile.accentHex),
      emissiveIntensity: 0.22,
      roughness: 0.35,
    })
  );
  const paperEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.31, 0.24, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  );
  folderProp.add(folderCover, paperEdge);
  folderProp.position.set(0, -0.66, 0.18);
  folderProp.rotation.x = Math.PI * 0.25;
  folderProp.visible = false;
  rightArmPivot.add(folderProp);

  // Neck + Iconic Smooth Roblox Head + Stylized Hair & Accessories
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.77;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 12), skinMat);
  neck.position.y = -0.22;

  const faceTex = createRobloxFaceTexture(profile.skinHex);
  const headFrontMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.6 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.54), [
    skinMat,
    skinMat,
    skinMat,
    skinMat,
    headFrontMat,
    skinMat,
  ]);
  head.castShadow = true;
  headGroup.add(neck, head);

  // Sculpted Modern Hair Cap
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.58), hairMat);
  hairTop.position.set(0, 0.26, -0.01);
  hairTop.castShadow = true;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.14), hairMat);
  hairBack.position.set(0, 0.08, -0.24);
  hairBack.castShadow = true;
  headGroup.add(hairTop, hairBack);

  if (profile.hasGlasses) {
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 });
    const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.04), rimMat);
    leftLens.position.set(-0.12, 0.02, 0.28);
    const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.04), rimMat);
    rightLens.position.set(0.12, 0.02, 0.28);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.03), rimMat);
    bridge.position.set(0, 0.03, 0.28);
    headGroup.add(leftLens, rightLens, bridge);
  }

  if (profile.hasHeadset) {
    const micMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.6 });
    const arc = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.08), micMat);
    arc.position.set(0, 0.35, 0);
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), micMat);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(-0.3, 0.02, 0.02);
    headGroup.add(arc, ear);
  }

  root.add(headGroup);

  // Subtle floor ground halo ring for crisp architectural polish
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 28),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(profile.accentHex),
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.048;
  root.add(halo);

  // Tag every child mesh for clean raycast clicking
  root.traverse((obj) => {
    obj.userData.agentId = profile.id;
  });

  // Floating Light Architectural Nameplate + Speech Bubble
  const labelContainer = document.createElement('div');
  labelContainer.className = 'agent-3d-tag';

  const bubbleEl = document.createElement('div');
  bubbleEl.className = 'agent-3d-bubble';
  bubbleEl.textContent = profile.defaultBubble;

  const badgeEl = document.createElement('div');
  badgeEl.className = 'agent-3d-pill';
  badgeEl.innerHTML = `<span class="dot" style="background:${profile.accentHex}"></span><strong>${profile.name}</strong><span class="role">${profile.code}</span>`;

  labelContainer.appendChild(bubbleEl);
  labelContainer.appendChild(badgeEl);

  const labelObj = new CSS2DObject(labelContainer);
  labelObj.position.set(0, 2.38, 0);
  root.add(labelObj);

  return {
    profile,
    root,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    folderProp,
    bubbleEl,
    setCarrying(carrying: boolean, message?: string) {
      folderProp.visible = carrying;
      if (message) {
        bubbleEl.textContent = message;
      }
      bubbleEl.classList.toggle('is-active', carrying);
    },
    setBubble(text: string, active = false) {
      bubbleEl.textContent = text;
      bubbleEl.classList.toggle('is-active', active);
    },
    animateIdle(elapsed: number) {
      const phase = elapsed * 4.5 + profile.homePos.x;
      leftLegPivot.rotation.x = 0;
      rightLegPivot.rotation.x = 0;
      leftArmPivot.rotation.x = -0.38 + Math.sin(phase) * 0.09;
      rightArmPivot.rotation.x = -0.38 + Math.cos(phase) * 0.09;
      folderProp.visible = false;
    },
    animateWalk(elapsed: number, carrying: boolean) {
      const swing = Math.sin(elapsed * 9.5) * 0.58;
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArmPivot.rotation.x = -swing * 0.7;
      rightArmPivot.rotation.x = carrying ? -0.95 : swing * 0.7;
      folderProp.visible = carrying;
    },
  };
}
