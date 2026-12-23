// Real-time hero sculpture: a green sprout rising from an open book, wrapped in
// a spiral of light, with the Karnataka silhouette behind it.
// Loaded on demand by HomeHero so three.js stays out of the main bundle.
import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import karnatakaUrl from "../assets/images/hero/karnataka.webp";

gsap.registerPlugin(ScrollTrigger);

const PALETTE = {
  leafDeep: "#37741f",
  leafLight: "#a3c940",
  leafSheen: "#d9ec9a",
  stem: "#5f9628",
  paper: "#fff8ea",
  paperEdge: "#f1e2c8",
  navy: "#252c5e",
  gold: "#e9a93c",
  glow: "#f8b03c",
  glowCore: "#fff0c2",
};

function radialTexture(stops) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

// Printed page: cream paper with soft rows of "text". u runs spine → outer edge.
function pageTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgba(118, 122, 160, .42)";
  const widths = [.62, .66, .58, .64, .3, 0, .6, .66, .63, .55, .65, .42, 0, .61, .66, .5];
  widths.forEach((width, row) => {
    if (!width) return;
    ctx.fillRect(size * .24, size * .12 + row * size * .05, size * width, 5);
  });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// A leaf lofted along a curved spine with a lens-shaped cross-section, so it has
// real thickness, a creased midrib and smooth normals.
function leafGeometry({ length, width, thickness = 0.035, sweep = 0, bend = 0, cup = 0.3 }) {
  const rows = 56;
  const ring = 22;
  const positions = [];
  const colors = [];
  const indices = [];
  const base = new Color(PALETTE.leafDeep);
  const tip = new Color(PALETTE.leafLight);
  const tint = new Color();
  const forward = new Vector3(0, 0, 1);
  const spine = u => new Vector3(sweep * u * u, length * u, bend * u * u);

  for (let i = 0; i <= rows; i++) {
    const u = i / rows;
    const centre = spine(u);
    const tangent = spine(u + 0.002).sub(spine(u - 0.002)).normalize();
    const lateral = new Vector3().crossVectors(tangent, forward).normalize();
    const normal = new Vector3().crossVectors(lateral, tangent).normalize();
    const profile = Math.max(Math.sin(Math.PI * Math.pow(u, 0.8)), 0);
    const half = width * Math.pow(profile, 0.85);
    const depth = thickness * Math.pow(profile, 0.5);
    for (let j = 0; j < ring; j++) {
      const angle = (j / ring) * Math.PI * 2;
      const across = Math.cos(angle);
      const vertex = centre.clone()
        .addScaledVector(lateral, across * half)
        .addScaledVector(normal, Math.sin(angle) * depth + cup * half * across * across);
      positions.push(vertex.x, vertex.y, vertex.z);
      // Darker at the stalk and midrib, brighter toward the tip and edges.
      tint.copy(base).lerp(tip, Math.min(1, Math.pow(u, 0.8) * 0.75 + Math.abs(across) * 0.3));
      colors.push(tint.r, tint.g, tint.b);
    }
  }

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const c = i * ring + ((j + 1) % ring);
      const d = (i + 1) * ring + ((j + 1) % ring);
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// One layer of the page stack: nested blocks that step in and up, so the
// outer edge reads as a thick wad of pages.
function stackGeometry(side, layer) {
  const height = 0.1 + 0.075 * layer;
  const reach = 2.12 - 0.035 * layer;
  const depth = 3.04 - 0.045 * layer;
  const shape = new Shape();
  shape.moveTo(side * 0.03, 0);
  shape.bezierCurveTo(side * 0.18, height + 0.28, side * 0.95, height + 0.2, side * reach, height);
  shape.lineTo(side * reach, 0);
  const geometry = new ExtrudeGeometry(shape, { depth, curveSegments: 24, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

// A single sheet following a bezier cross-section, with UVs for the print.
function pageGeometry(side, { c1, c2, end }, depth) {
  const start = [0.03, 0.012];
  const cols = 40;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= cols; i++) {
    const t = i / cols;
    const k = 1 - t;
    const x = k * k * k * start[0] + 3 * k * k * t * c1[0] + 3 * k * t * t * c2[0] + t * t * t * end[0];
    const y = k * k * k * start[1] + 3 * k * k * t * c1[1] + 3 * k * t * t * c2[1] + t * t * t * end[1];
    for (let j = 0; j <= 1; j++) {
      positions.push(side * x, y, (j - 0.5) * depth);
      uvs.push(t, 1 - j);
    }
  }
  for (let i = 0; i < cols; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildBook(print) {
  const book = new Group();
  const cover = new MeshPhysicalMaterial({ color: PALETTE.navy, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const trim = new MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.3, metalness: 0.75 });
  const stack = [
    new MeshStandardMaterial({ color: PALETTE.paper, roughness: 0.95 }),
    new MeshStandardMaterial({ color: PALETTE.paperEdge, roughness: 0.95 }),
  ];
  const printed = new MeshStandardMaterial({ map: print, roughness: 0.92, side: DoubleSide });

  const trimMesh = new Mesh(new RoundedBoxGeometry(4.74, 0.05, 3.42, 3, 0.025), trim);
  trimMesh.position.y = -0.118;
  const coverMesh = new Mesh(new RoundedBoxGeometry(4.64, 0.12, 3.32, 4, 0.05), cover);
  coverMesh.position.y = -0.062;
  coverMesh.castShadow = true;
  book.add(trimMesh, coverMesh);

  [-1, 1].forEach(side => {
    for (let layer = 0; layer < 5; layer++) {
      const block = new Mesh(stackGeometry(side, layer), stack[layer % 2]);
      block.receiveShadow = true;
      block.castShadow = layer === 4;
      book.add(block);
    }
    const top = new Mesh(pageGeometry(side, { c1: [0.18, 0.692], c2: [0.95, 0.612], end: [1.975, 0.412] }, 2.84), printed);
    top.receiveShadow = true;
    book.add(top);
  });

  const sheets = [
    { side: 1, c1: [0.25, 0.86], c2: [1.0, 0.92], end: [1.9, 0.64], depth: 2.8 },
    { side: -1, c1: [0.2, 0.78], c2: [0.95, 0.74], end: [1.94, 0.52], depth: 2.8 },
  ].map(({ side, depth, ...curve }) => {
    const sheet = new Mesh(pageGeometry(side, curve, depth), printed);
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    sheet.userData.side = side;
    book.add(sheet);
    return sheet;
  });

  return { book, sheets };
}

function buildSprout() {
  const sprout = new Group();
  const leafMaterial = new MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.36, clearcoat: 0.65, clearcoatRoughness: 0.3,
    sheen: 0.5, sheenRoughness: 0.5, sheenColor: new Color(PALETTE.leafSheen),
  });
  const stemMaterial = new MeshStandardMaterial({ color: PALETTE.stem, roughness: 0.5 });

  const stemPath = new CatmullRomCurve3([
    new Vector3(0, 0.02, 0),
    new Vector3(0.04, 0.5, 0.02),
    new Vector3(-0.02, 1.0, 0),
    new Vector3(0.02, 1.56, 0),
  ]);
  const stem = new Mesh(new TubeGeometry(stemPath, 44, 0.055, 14, false), stemMaterial);
  stem.castShadow = true;
  sprout.add(stem);

  const knot = new Mesh(new SphereGeometry(0.07, 20, 16), stemMaterial);
  knot.position.set(0.02, 1.55, 0);
  sprout.add(knot);

  // Three leaves, as in the artwork: one wide to the left, one high and right,
  // a smaller one low on the right.
  const leaves = [
    { at: [-0.01, 1.14], length: 1.5, width: 0.37, sweep: -0.12, bend: 0.36, tilt: 0.9, turn: 0.35 },
    { at: [0.02, 1.5], length: 1.5, width: 0.4, sweep: 0.16, bend: 0.3, tilt: -0.5, turn: -0.25 },
    { at: [0.01, 0.9], length: 1.2, width: 0.27, sweep: 0.1, bend: 0.3, tilt: -1.1, turn: -0.5 },
  ].map(({ at, tilt, turn, ...shape }) => {
    const pivot = new Group();
    pivot.position.set(at[0], at[1], 0);
    pivot.rotation.set(0, turn, tilt);
    const sway = new Group();
    const leaf = new Mesh(leafGeometry(shape), leafMaterial);
    leaf.castShadow = true;
    sway.add(leaf);
    pivot.add(sway);
    sprout.add(pivot);
    return { pivot, sway, tilt };
  });

  return { sprout, stem, knot, leaves };
}

// The spiral of light: a helix that widens as it descends around the sprout,
// drawn as a bright core inside two softer sleeves.
function buildSpiral() {
  const tilt = new Group();
  tilt.rotation.z = 0.07;
  const spin = new Group();
  tilt.add(spin);

  const turns = 2.6;
  const points = [];
  for (let i = 0; i <= 180; i++) {
    const f = i / 180;
    const angle = f * turns * Math.PI * 2;
    const radius = 1.95 + 0.3 * f;
    points.push(new Vector3(Math.cos(angle) * radius, 2.62 - 1.66 * f, Math.sin(angle) * radius));
  }
  const curve = new CatmullRomCurve3(points);
  const segments = 440;
  const radial = 6;
  const layers = [
    { radius: 0.1, color: PALETTE.glow, opacity: 0.1 },
    { radius: 0.04, color: PALETTE.glow, opacity: 0.3 },
    { radius: 0.012, color: PALETTE.glowCore, opacity: 0.95 },
  ].map(({ radius, color, opacity }) => {
    const geometry = new TubeGeometry(curve, segments, radius, radial, false);
    const fade = [];
    for (let i = 0; i <= segments; i++) {
      const alpha = Math.pow(Math.sin((Math.PI * i) / segments), 0.7);
      for (let j = 0; j <= radial; j++) fade.push(1, 1, 1, alpha);
    }
    geometry.setAttribute("color", new Float32BufferAttribute(fade, 4));
    const material = new MeshBasicMaterial({
      color, vertexColors: true, transparent: true, opacity, depthWrite: false, toneMapped: false,
    });
    spin.add(new Mesh(geometry, material));
    return material;
  });

  return { spiral: tilt, spin, layers };
}

function buildMotes(glow) {
  const layers = [
    { count: 46, size: 0.06 },
    { count: 22, size: 0.1 },
  ].map(({ count, size }) => {
    const positions = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) {
      seeds.push({
        angle: Math.random() * Math.PI * 2,
        radius: 0.6 + Math.random() * 2.4,
        y: Math.random() * 3.6,
        speed: 0.07 + Math.random() * 0.14,
        drift: Math.random() * Math.PI * 2,
      });
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const material = new PointsMaterial({
      map: glow, color: PALETTE.glow, size, sizeAttenuation: true, transparent: true, opacity: 0.6,
      depthWrite: false, toneMapped: false,
    });
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    return { points, seeds, material };
  });

  function place(time) {
    layers.forEach(({ points, seeds }) => {
      const attribute = points.geometry.attributes.position;
      seeds.forEach((seed, i) => {
        const y = 0.2 + ((seed.y + time * seed.speed) % 3.6);
        const angle = seed.angle + Math.sin(time * 0.3 + seed.drift) * 0.25;
        attribute.setXYZ(i, Math.cos(angle) * seed.radius, y, Math.sin(angle) * seed.radius);
      });
      attribute.needsUpdate = true;
    });
  }

  return { layers, place };
}

export function createHeroScene({ canvas, host, animate = true }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;

  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const target = new Vector3(0, 1.4, 0);
  const elevation = (24 * Math.PI) / 180;

  // Soft morning light from the upper left, warm bounce from the right.
  const key = new DirectionalLight("#fff3e0", 2.5);
  key.position.set(-4.5, 8.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -3;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 24;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 6;
  const bounce = new DirectionalLight("#ffcc85", 1.1);
  bounce.position.set(5.5, 3, -4);
  const fill = new HemisphereLight("#ffffff", "#f1d6b0", 0.75);
  const ember = new PointLight("#ffb648", 4, 5, 2);
  ember.position.set(0, 0.75, 0.45);
  scene.add(key, bounce, fill, ember);

  const glow = radialTexture([[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,.45)"], [1, "rgba(255,255,255,0)"]]);
  const poolTexture = radialTexture([[0, "rgba(255,196,120,.5)"], [0.5, "rgba(255,206,150,.2)"], [1, "rgba(255,206,150,0)"]]);
  const shadeTexture = radialTexture([[0, "rgba(58,44,84,.42)"], [0.55, "rgba(58,44,84,.2)"], [1, "rgba(58,44,84,0)"]]);
  const print = pageTexture();

  // Karnataka, standing behind the sculpture and facing the camera.
  const mapMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const map = new Mesh(new PlaneGeometry(3.45, 4.47), mapMaterial);
  map.position.set(0.6, 1.35, -3);
  map.rotation.x = -elevation;
  map.renderOrder = -3;
  scene.add(map);

  // Rig: scroll turns `rig`, the pointer steers `aim`, idle motion lives on `root`.
  const rig = new Group();
  const aim = new Group();
  const root = new Group();
  root.rotation.y = -0.3;
  aim.add(root);
  rig.add(aim);
  scene.add(rig);

  const pool = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: poolTexture, transparent: true, depthWrite: false, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.17;
  pool.renderOrder = -2;
  const shade = new Mesh(new PlaneGeometry(7, 5.6), new MeshBasicMaterial({ map: shadeTexture, transparent: true, depthWrite: false, toneMapped: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.set(0.25, -0.15, 0.2);
  shade.renderOrder = -1;
  root.add(pool, shade);

  const { book, sheets } = buildBook(print);
  const { sprout, stem, knot, leaves } = buildSprout();
  const { spiral, spin, layers: spiralLayers } = buildSpiral();
  const motes = buildMotes(glow);
  const gutter = new Sprite(new SpriteMaterial({
    map: glow, color: "#ffc95c", transparent: true, opacity: 0.8, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  gutter.position.set(0, 0.5, 0.2);
  gutter.scale.set(2.1, 1.5, 1);
  gutter.renderOrder = 2;
  root.add(book, sprout, spiral, gutter);
  motes.layers.forEach(layer => root.add(layer.points));
  motes.place(0);

  let elapsed = 0;
  let visible = true;
  let ticking = false;
  let disposed = false;

  function render() {
    renderer.render(scene, camera);
  }

  function tick(time, deltaTime) {
    elapsed += Math.min(deltaTime, 50) / 1000;
    motes.place(elapsed);
    render();
  }

  function sync() {
    const shouldTick = animate && visible && !disposed;
    if (shouldTick === ticking) return;
    ticking = shouldTick;
    if (shouldTick) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the sculpture: keep its height and the book's width inside the stage.
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(2.6 / tan, 3.4 / (tan * camera.aspect));
    camera.position.set(0, target.y + Math.sin(elevation) * distance, Math.cos(elevation) * distance);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    render();
  }

  const mapTexture = new TextureLoader().load(karnatakaUrl, texture => {
    if (disposed) return;
    texture.colorSpace = SRGBColorSpace;
    mapMaterial.map = texture;
    mapMaterial.needsUpdate = true;
    if (animate) gsap.to(mapMaterial, { opacity: 0.9, duration: 1.4, ease: "power2.out" });
    else {
      mapMaterial.opacity = 0.9;
      render();
    }
  });

  // Everything is built in its final pose, so reduced-motion visitors get a
  // finished still; GSAP animates *from* the hidden state for everyone else.
  let steerY = null;
  let steerX = null;
  const motion = gsap.context(() => {
    if (!animate) return;
    const tiny = { x: 0.001, y: 0.001, z: 0.001 };

    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro
      .from(book.position, { y: -0.5, duration: 1 }, 0)
      .from(book.rotation, { y: -0.35, duration: 1.2 }, 0)
      .from([shade.material, pool.material], { opacity: 0, duration: 1 }, 0)
      .from(gutter.material, { opacity: 0, duration: 1.1, ease: "power1.out" }, 0.35)
      .from(stem.scale, { y: 0.001, duration: 0.9 }, 0.4)
      .from(knot.scale, { ...tiny, duration: 0.4, ease: "back.out(2)" }, 1.1);
    leaves.forEach(({ pivot, tilt }, i) => {
      const at = 0.85 + i * 0.2;
      intro
        .from(pivot.scale, { ...tiny, duration: 1.2, ease: "back.out(1.4)" }, at)
        .from(pivot.rotation, { z: tilt * 0.3, duration: 1.2, ease: "power2.out" }, at);
    });
    intro
      .from(spiralLayers, { opacity: 0, duration: 1.5, ease: "power1.out" }, 1.25)
      .from(spin.rotation, { y: -2.2, duration: 2.6, ease: "power2.out" }, 1.25)
      .from(motes.layers.map(layer => layer.material), { opacity: 0, duration: 1.6, ease: "power1.out" }, 1.1);

    // Idle life.
    const breathe = { ease: "sine.inOut", yoyo: true, repeat: -1 };
    gsap.fromTo(root.rotation, { y: -0.4 }, { y: -0.2, duration: 6.5, ...breathe });
    gsap.fromTo(root.position, { y: -0.04 }, { y: 0.04, duration: 3.9, ...breathe });
    gsap.fromTo(ember, { intensity: 3.3 }, { intensity: 4.8, duration: 2.3, ...breathe });
    gsap.fromTo(gutter.scale, { x: 1.95, y: 1.4 }, { x: 2.3, y: 1.65, duration: 2.3, ...breathe });
    leaves.forEach(({ sway }, i) => {
      gsap.fromTo(sway.rotation, { z: -0.04 }, { z: 0.04, duration: 3 + i * 0.6, delay: i * 0.35, ...breathe });
    });
    sheets.forEach((sheet, i) => {
      const reach = sheet.userData.side * 0.04;
      gsap.fromTo(sheet.rotation, { z: -reach }, { z: reach, duration: 2.6 + i * 0.7, ...breathe });
    });
    gsap.to(spin.rotation, { y: `+=${Math.PI * 2}`, duration: 24, ease: "none", repeat: -1, delay: 3.85 });

    // The sculpture turns away and lifts as the visitor scrolls past the hero.
    const scrollTrigger = { trigger: host, start: 0, end: "bottom top", scrub: 0.6 };
    gsap.to(rig.rotation, { y: 0.8, ease: "none", scrollTrigger });
    gsap.to(rig.position, { y: 0.5, ease: "none", scrollTrigger: { ...scrollTrigger } });
    gsap.to(map.position, { y: 0.95, ease: "none", scrollTrigger: { ...scrollTrigger } });

    steerY = gsap.quickTo(aim.rotation, "y", { duration: 0.9, ease: "power3.out" });
    steerX = gsap.quickTo(aim.rotation, "x", { duration: 0.9, ease: "power3.out" });
  });

  function onPointerMove(event) {
    if (event.pointerType !== "mouse" || !steerY) return;
    const bounds = host.getBoundingClientRect();
    steerY(((event.clientX - bounds.left) / bounds.width - 0.5) * 0.5);
    steerX(((event.clientY - bounds.top) / bounds.height - 0.5) * 0.12);
  }
  function onPointerLeave() {
    steerY?.(0);
    steerX?.(0);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.05 });
  visibility.observe(canvas);
  if (animate) {
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
  }

  resize();
  sync();

  return {
    dispose() {
      disposed = true;
      sync();
      motion.revert();
      gsap.killTweensOf(mapMaterial);
      resizeObserver.disconnect();
      visibility.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse(object => {
        object.geometry?.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material?.dispose());
      });
      [glow, poolTexture, shadeTexture, print, mapTexture].forEach(texture => texture.dispose());
      room.dispose?.();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
