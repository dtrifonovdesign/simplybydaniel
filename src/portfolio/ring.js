// The 3D ring: one curved screen per project, circling the Simply mark.
// It only draws. main.js decides which project is at the front and passes that in as `pos`.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

const W = 4;          // screen size in world units (16:10)
const H = 2.5;
const R = 7;          // ring radius
const TAU = Math.PI * 2;
const MARK = [
  ['M48 10H75A5 5 0 0 1 80 15V41A5 5 0 0 1 75 46H48A18 18 0 0 1 48 10Z', '#F4EEE3', 0.55, 0.1],
  ['M52 54H25A5 5 0 0 0 20 59V85A5 5 0 0 0 25 90H52A18 18 0 0 0 52 54Z', '#B8935A', 0.3, 0.9],
];

// A screen bent to follow the ring.
function screenGeometry() {
  const geo = new THREE.PlaneGeometry(W, H, 40, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / R;
    p.setX(i, Math.sin(a) * R);
    p.setZ(i, (Math.cos(a) - 1) * R);
  }
  geo.computeVertexNormals();
  return geo;
}

function canvasTexture(w, h, draw, renderer) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function roundedPath(g, w, h, r) {
  g.beginPath();
  g.roundRect(0, 0, w, h, r);
}

export function createRing(canvas, projects, { small, onReady }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  const key = new THREE.DirectionalLight(0xfff1dc, 1.8);
  key.position.set(4, 6, 8);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);

  const step = TAU / projects.length;
  const ring = new THREE.Group();
  scene.add(ring);

  // Rounded corners are cut with an alpha map, so they work for pictures and video alike.
  const corners = canvasTexture(640, 400, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#fff'; roundedPath(g, 640, 400, 22); g.fill(); }, renderer);
  corners.colorSpace = THREE.NoColorSpace;
  const fade = canvasTexture(640, 400, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 640, 400);
    // the reflection is flipped, so the bright end of this gradient is the screen's bottom edge
    const gr = g.createLinearGradient(0, 400, 0, 120);
    gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000');
    g.fillStyle = gr; roundedPath(g, 640, 400, 22); g.fill();
  }, renderer);
  fade.colorSpace = THREE.NoColorSpace;

  const geo = screenGeometry();
  let loaded = 0;
  const screens = projects.map((project, i) => {
    const holder = new THREE.Group();
    holder.rotation.y = i * step;
    const card = new THREE.Group();
    card.position.z = R;
    holder.add(card);
    ring.add(holder);

    const placeholder = canvasTexture(16, 10, (g) => { g.fillStyle = '#3D3832'; g.fillRect(0, 0, 16, 10); }, renderer);
    const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: placeholder, alphaMap: corners, transparent: true, toneMapped: false }));
    front.userData.index = i;
    const back = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#2A2622', alphaMap: corners, transparent: true, side: THREE.BackSide, opacity: 0.85, depthWrite: false }));
    const mirror = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: placeholder, alphaMap: fade, transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }));
    mirror.scale.y = -1;
    mirror.position.y = -H - 0.14;
    card.add(front, back, mirror);

    const img = new Image();
    img.onload = () => {
      const tex = canvasTexture(1280, 800, (g) => {
        const s = Math.max(1280 / img.width, 800 / img.height); // cover, centred
        g.drawImage(img, (1280 - img.width * s) / 2, (800 - img.height * s) / 2, img.width * s, img.height * s);
        g.strokeStyle = 'rgba(244,238,227,.28)'; g.lineWidth = 3; roundedPath(g, 1280, 800, 44); g.stroke();
      }, renderer);
      front.material.map = mirror.material.map = tex;
      screen.still = tex;
      if (++loaded === projects.length) onReady?.();
    };
    img.onerror = () => { if (++loaded === projects.length) onReady?.(); };
    img.src = project.cover || project.image;

    const screen = { project, holder, card, front, back, mirror, still: placeholder, video: null, lift: 0 };
    return screen;
  });

  // The mark floats in the middle of the ring.
  const mark = new THREE.Group();
  const loader = new SVGLoader();
  for (const [d, color, roughness, metalness] of MARK) {
    const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 13, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.5, bevelSegments: 5, curveSegments: 40 });
    g.translate(-50, -50, -6.5);
    g.scale(0.034, -0.034, 0.034); // svg is y-down
    g.computeVertexNormals();
    mark.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness, metalness, side: THREE.DoubleSide })));
  }
  scene.add(mark);

  // Faint circles on the floor and slow drifting dust give the ring a sense of depth.
  const floor = new THREE.Group();
  for (const [r, o] of [[R, 0.28], [R * 0.62, 0.16], [R * 1.32, 0.1]]) {
    const pts = Array.from({ length: 160 }, (_, k) => new THREE.Vector3(Math.cos((k / 160) * TAU) * r, 0, Math.sin((k / 160) * TAU) * r));
    floor.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#B8935A', transparent: true, opacity: o })));
  }
  floor.position.y = -H / 2 - 0.07;
  scene.add(floor);
  const count = small ? 220 : 480;
  const dustPos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * TAU, r = 3 + Math.random() * 13;
    dustPos.set([Math.cos(a) * r, -1.5 + Math.random() * 8, Math.sin(a) * r], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dot = canvasTexture(32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 13, 0, TAU); g.fill(); }, renderer);
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#E8D9BD', size: 0.045, map: dot, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  let dist = 8;
  const markSpot = { y: 3, s: 0.6 };
  // free = the strip of screen (in px) left between the heading and the project text
  function resize(width, height, free) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const freeH = Math.max(90, free.bottom - free.top);
    const target = small ? Math.min(width * 0.86, freeH * 0.74 * (W / H)) : Math.min(width * 0.56, freeH * (W / H));
    const centre = free.top + freeH * (small ? 0.63 : 0.5);
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    dist = (height * W) / (2 * tan * target);
    camera.setViewOffset(width, height, 0, height / 2 - centre, width, height);
    camera.updateProjectionMatrix();

    // Fit the mark into the gap between the nav and the top of the front screen.
    const cardTop = centre - (target * H) / W / 2;
    const gapTop = small ? free.top : 72;
    const gap = cardTop - gapTop;
    camera.position.set(0, dist * 0.2, R + dist);
    camera.lookAt(0, 0, R);
    camera.updateMatrixWorld();
    const dir = new THREE.Vector3(0, 1 - ((gapTop + gap * 0.5) / height) * 2, 0.5).unproject(camera).sub(camera.position);
    const t = -camera.position.z / dir.z;
    markSpot.y = camera.position.y + dir.y * t;
    const pxPerUnit = height / (2 * tan * camera.position.z);
    markSpot.s = gap < 44 ? 0 : Math.min(gap * 0.62, 150) / (2.85 * pxPerUnit);
  }

  const ray = new THREE.Raycaster();
  function pick(x, y) { // x, y in -1..1
    ray.setFromCamera(new THREE.Vector2(x, y), camera);
    const hit = ray.intersectObjects(screens.map((s) => s.front), false)[0];
    return hit ? hit.object.userData.index : -1;
  }

  function playVideo(screen, on) {
    if (!screen.project.video) return;
    if (on && !screen.video) {
      const el = Object.assign(document.createElement('video'), { src: screen.project.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
      const tex = new THREE.VideoTexture(el);
      tex.colorSpace = THREE.SRGBColorSpace;
      screen.video = { el, tex };
      el.addEventListener('playing', () => {
        if (screen.video.on) screen.front.material.map = screen.mirror.material.map = tex;
      });
    }
    if (!screen.video || screen.video.on === on) return;
    screen.video.on = on;
    if (on) {
      screen.video.el.play().catch(() => {});
      if (!screen.video.el.paused && screen.video.el.readyState > 2) screen.front.material.map = screen.mirror.material.map = screen.video.tex;
    } else {
      screen.video.el.pause();
      screen.front.material.map = screen.mirror.material.map = screen.still;
    }
  }

  const eased = { x: 0, y: 0 };
  let intro = 0;
  function update({ pos, dt, time, pointer, hover, playing }) {
    intro = Math.min(1, intro + dt * 0.6);
    const open = 1 - Math.pow(1 - intro, 3);
    ring.rotation.y = -pos * step - (1 - open) * 2.2;

    const k = 1 - Math.exp(-dt * 4);
    eased.x += (pointer.x - eased.x) * k;
    eased.y += (pointer.y - eased.y) * k;
    camera.position.set(eased.x * 0.7, dist * 0.2 + eased.y * 0.35 + (1 - open) * 4, R + dist);
    camera.lookAt(0, 0, R);

    const front = ((Math.round(pos) % projects.length) + projects.length) % projects.length;
    screens.forEach((s, i) => {
      let a = Math.abs(((i - pos) * step) % TAU);
      if (a > Math.PI) a = TAU - a;
      const near = Math.max(0, 1 - a / step);                 // 1 at the front, 0 one screen away
      const light = 0.3 + 0.28 * Math.max(0, Math.cos(a)) + 0.42 * near;
      s.lift += ((hover === i ? 1 : 0) - s.lift) * (1 - Math.exp(-dt * 10));
      s.front.material.color.setScalar(Math.min(1, light + s.lift * 0.2));
      s.mirror.material.color.setScalar(light);
      s.card.scale.setScalar((0.9 + 0.1 * near + s.lift * 0.025) * (0.4 + 0.6 * open));
      s.card.position.y = Math.sin(time * 0.8 + i * 1.7) * 0.035 * (1 - near);
      playVideo(s, playing && i === front && Math.abs(pos - Math.round(pos)) < 0.12);
    });

    mark.position.set(0, markSpot.y + Math.sin(time * 0.7) * 0.1, 0);
    mark.rotation.set(0.08 + eased.y * 0.12, Math.sin(time * 0.35) * 0.45 + pos * 0.35 + eased.x * 0.3, 0);
    mark.scale.setScalar(markSpot.s * open);
    dust.rotation.y = time * 0.015 - pos * 0.08;
    floor.rotation.y = ring.rotation.y;
    renderer.render(scene, camera);
  }

  return { resize, update, pick, pause: () => screens.forEach((s) => playVideo(s, false)) };
}
