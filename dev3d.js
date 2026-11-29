// Low-poly "developer at a desk" scene. Hover (or touch) to spin.
// Built from primitives only: no model files to download, ~3k triangles.
import * as THREE from "three";

const C = {
  wood: 0xc9a27e, dark: 0x262b33, steel: 0x8a929e, screen: 0x0f172a,
  skin: 0xb9805a, hair: 0x1c1b20, hoodie: 0x0e7c5a, pants: 0x2f3a4d,
  shoe: 0xf2f2f2, mug: 0xf5f5f0, pot: 0xc0704a, leaf: 0x3f9c5b,
  keys: 0xe7e9ee, chair: 0x343a46,
};

function buildScene(platformColor) {
  const root = new THREE.Group();
  const mats = {};
  const mat = (hex) => (mats[hex] ||= new THREE.MeshLambertMaterial({ color: hex, flatShading: true }));
  const box = (w, h, d, c, x, y, z, p = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); p.add(m); return m; };
  const cyl = (rt, rb, h, c, x, y, z, seg = 14, p = root) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c)); m.position.set(x, y, z); p.add(m); return m; };
  const sph = (r, c, x, y, z, p = root, ws = 14, hs = 10) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat(c)); m.position.set(x, y, z); p.add(m); return m; };
  const limb = (r, a, b, c, p = root) => { // capsule from point a to point b
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 4, 10), mat(c));
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    p.add(m); return m;
  };

  // Platform + soft contact shadow
  cyl(1.25, 1.28, 0.1, platformColor, 0, -0.05, 0, 48);
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const g = sc.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; root.add(shadow);

  // Desk
  box(1.7, 0.06, 0.8, C.wood, 0, 0.75, -0.25);
  for (const [x, z] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.1], [0.8, 0.1]]) box(0.05, 0.72, 0.05, C.dark, x, 0.36, z);

  // Monitor with "code"
  box(0.32, 0.02, 0.18, C.dark, 0, 0.79, -0.5);
  box(0.05, 0.3, 0.05, C.dark, 0, 0.93, -0.53);
  box(0.96, 0.56, 0.04, C.dark, 0, 1.28, -0.5);
  const scr = box(0.9, 0.5, 0.005, C.screen, 0, 1.28, -0.477);
  scr.material = new THREE.MeshBasicMaterial({ color: C.screen });
  const codeCols = [0x5eead4, 0x93c5fd, 0xf9a8d4, 0xe2e8f0, 0xfcd34d];
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const code = [];
  for (let i = 0; i < 11; i++) {
    let x = -0.4 + (i % 4 === 0 ? 0 : 0.05 * (1 + (i % 3)));
    const pieces = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < pieces; k++) {
      const w = 0.05 + rnd() * 0.16;
      if (x + w > 0.4) break;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.018), new THREE.MeshBasicMaterial({ color: codeCols[Math.floor(rnd() * codeCols.length)] }));
      m.position.set(x + w / 2, 1.49 - i * 0.04, -0.473); root.add(m); code.push(m);
      x += w + 0.025;
    }
  }
  const caret = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.03), new THREE.MeshBasicMaterial({ color: 0x5eead4 }));
  caret.position.set(-0.33, 1.49 - 11 * 0.04, -0.473); root.add(caret);

  // Keyboard, mouse, mug, plant, books
  box(0.5, 0.025, 0.16, C.keys, 0, 0.79, -0.12);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) box(0.036, 0.012, 0.032, 0xcfd3da, -0.205 + k * 0.0455, 0.807, -0.17 + r * 0.045);
  sph(0.035, C.keys, 0.38, 0.8, -0.1).scale.set(1, 0.6, 1.5);
  cyl(0.055, 0.05, 0.12, C.mug, -0.55, 0.84, -0.15);
  cyl(0.05, 0.05, 0.005, 0x5b3a29, -0.55, 0.9, -0.15);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 12), mat(C.mug));
  handle.position.set(-0.61, 0.84, -0.15); handle.rotation.y = Math.PI / 2; root.add(handle);
  cyl(0.08, 0.06, 0.14, C.pot, 0.65, 0.85, -0.5, 10);
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 5), mat(C.leaf));
    const a = (i / 5) * Math.PI * 2;
    leaf.position.set(0.65 + Math.cos(a) * 0.04, 1.02, -0.5 + Math.sin(a) * 0.04);
    leaf.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); root.add(leaf);
  }
  box(0.22, 0.04, 0.15, 0x6366f1, -0.62, 0.8, -0.5); box(0.2, 0.035, 0.14, 0xf59e0b, -0.62, 0.84, -0.5);

  // Chair
  const chairZ = 0.42;
  box(0.48, 0.07, 0.46, C.chair, 0, 0.47, chairZ);
  box(0.46, 0.55, 0.06, C.chair, 0, 0.82, chairZ + 0.24).rotation.x = -0.12;
  cyl(0.025, 0.025, 0.36, C.steel, 0, 0.26, chairZ, 8);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, leg = box(0.3, 0.03, 0.04, C.dark, Math.cos(a) * 0.15, 0.06, chairZ + Math.sin(a) * 0.15);
    leg.rotation.y = -a; sph(0.03, C.dark, Math.cos(a) * 0.29, 0.03, chairZ + Math.sin(a) * 0.29);
  }

  // Developer (seated, facing the monitor)
  const dev = new THREE.Group(); root.add(dev);
  const torso = new THREE.Group(); torso.position.set(0, 0.55, chairZ + 0.02); dev.add(torso);
  limb(0.16, [0, 0.12, 0], [0, 0.42, -0.03], C.hoodie, torso);                        // body
  limb(0.075, [0, 0.42, -0.03], [0, 0.5, 0.03], C.hoodie, torso).scale.set(1.6, 1, 1.2); // hood
  const head = new THREE.Group(); head.position.set(0, 0.68, -0.05); torso.add(head);
  sph(0.13, C.skin, 0, 0, 0, head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(C.hair));
  hair.rotation.x = 0.35; head.add(hair);
  sph(0.03, C.skin, -0.13, -0.01, 0, head); sph(0.03, C.skin, 0.13, -0.01, 0, head);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 6, 20, Math.PI), mat(C.dark)); band.position.y = 0.0; band.rotation.y = 0; head.add(band);
  cyl(0.05, 0.05, 0.04, C.dark, -0.15, 0, 0, 12, head).rotation.z = Math.PI / 2;
  cyl(0.05, 0.05, 0.04, C.dark, 0.15, 0, 0, 12, head).rotation.z = Math.PI / 2;
  // legs
  for (const s of [-1, 1]) {
    limb(0.075, [s * 0.1, 0.12, 0.05], [s * 0.11, 0.1, -0.33], C.pants, torso);
    limb(0.065, [s * 0.11, 0.1, -0.33], [s * 0.12, -0.42, -0.36], C.pants, torso);
    box(0.1, 0.06, 0.17, C.shoe, s * 0.12, -0.5, -0.41, torso);
  }
  // arms (forearms move while typing)
  const hands = [];
  for (const s of [-1, 1]) {
    limb(0.055, [s * 0.19, 0.38, -0.02], [s * 0.2, 0.2, -0.2], C.hoodie, torso);
    const fore = new THREE.Group(); fore.position.set(s * 0.2, 0.2, -0.2); torso.add(fore);
    limb(0.05, [0, 0, 0], [-s * 0.07, 0.04, -0.32], C.hoodie, fore);
    sph(0.045, C.skin, -s * 0.075, 0.035, -0.36, fore);
    hands.push(fore);
  }
  return { root, hands, head, caret };
}

export function createDevScene(container, opts = {}) {
  const { interactive = true, transparent = true, platform = 0xe8ece8, preserve = false } = opts;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent, preserveDrawingBuffer: preserve, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa7a0, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(2.5, 4, 3); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(3.75, 3.1, 4.4); camera.lookAt(0, 0.55, 0);

  const { root, hands, head, caret } = buildScene(platform);
  const pivot = new THREE.Group(); pivot.add(root); scene.add(pivot);
  pivot.rotation.y = -0.35;

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight || w;
    renderer.setSize(w, h, false); renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize();

  const pose = (t) => {
    hands[0].rotation.x = Math.sin(t * 14) * 0.05; hands[1].rotation.x = Math.sin(t * 14 + 1.7) * 0.05;
    head.rotation.x = 0.08 + Math.sin(t * 1.3) * 0.03;
    caret.visible = Math.floor(t * 2) % 2 === 0;
  };
  const renderAt = (angle, t = 0) => { pivot.rotation.y = angle; pose(t); renderer.render(scene, camera); };
  if (!interactive) return { renderAt, renderer, resize };

  // Spin on hover / touch, idle drift otherwise. Renders only while on screen.
  let speed = 0.15, target = 0.15, last = performance.now(), visible = false, raf = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = container;
  el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") target = 3.2; });
  el.addEventListener("pointerleave", () => (target = 0.15));
  el.addEventListener("pointerdown", () => { target = 3.2; clearTimeout(el._t); el._t = setTimeout(() => (target = 0.15), 1400); });
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    speed += (target - speed) * Math.min(1, dt * 3);
    if (!reduce) pivot.rotation.y += speed * dt;
    pose(reduce ? 0 : now / 1000);
    renderer.render(scene, camera);
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(el);
  document.addEventListener("visibilitychange", kick);
  new ResizeObserver(() => { resize(); if (!raf) renderer.render(scene, camera); }).observe(el);
  return { renderAt, renderer, resize };
}

// Auto-mount on the website
const mount = document.getElementById("dev3d");
if (mount) {
  if (!matchMedia("(hover: hover)").matches) { const h = mount.querySelector(".spin-hint"); if (h) h.textContent = "Tap to spin ↻"; }
  try { createDevScene(mount); mount.classList.add("ready"); }
  catch (e) { mount.classList.add("no-webgl"); }
}
