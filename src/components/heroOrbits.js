// Streaks of golden light orbiting the hero sprout. Each orbit is a tilted ellipse: its far
// half is drawn on the canvas behind the plant and its near half on the canvas in front.
const SCENE_WIDTH = 1134;
const TAU = Math.PI * 2;
const ORBITS = [
  { x: 590, y: 352, rx: 300, ry: 50, tilt: -.09, period: 9, start: .4, tail: 2.3 },
  { x: 575, y: 528, rx: 350, ry: 64, tilt: -.07, period: 12, start: 2.2, tail: 2.5 },
];
const STREAKS = 2; // per orbit, evenly spaced
const STEPS = 56;

// A ribbon along the orbit that swells from nothing at the tail to full width at the head.
function ribbon(ctx, { rx, ry }, head, length, width) {
  const near = [];
  const far = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS;
    const angle = head - length * (1 - t);
    const x = Math.cos(angle) * rx;
    const y = Math.sin(angle) * ry;
    let nx = Math.cos(angle) * ry;
    let ny = Math.sin(angle) * rx;
    const size = Math.hypot(nx, ny);
    const half = width * t ** 1.4 * (.72 + .28 * Math.sin(angle)) / 2; // slimmer when further away
    nx *= half / size;
    ny *= half / size;
    near.push([x + nx, y + ny]);
    far.push([x - nx, y - ny]);
  }
  ctx.beginPath();
  near.concat(far.reverse()).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

function drawStreak(ctx, orbit, head, reveal) {
  const length = orbit.tail * reveal;
  if (length < .05) return;
  const passes = [[16, "255, 176, 58", .16], [8, "255, 170, 44", .34], [3.6, "255, 190, 72", 1]];
  passes.forEach(([width, colour, alpha]) => {
    ribbon(ctx, orbit, head, length, width);
    ctx.save();
    ctx.scale(orbit.rx, orbit.ry); // the gradient sweeps in the orbit's own angle
    const fade = ctx.createConicGradient(head - length, 0, 0);
    fade.addColorStop(0, `rgba(${colour}, 0)`);
    fade.addColorStop(length / TAU, `rgba(${colour}, ${alpha * reveal})`);
    fade.addColorStop(Math.min(1, length / TAU + .02), `rgba(${colour}, ${alpha * reveal})`);
    fade.addColorStop(Math.min(1, length / TAU + .021), `rgba(${colour}, 0)`);
    ctx.fillStyle = fade;
    ctx.fill();
    ctx.restore();
  });

  const x = Math.cos(head) * orbit.rx;
  const y = Math.sin(head) * orbit.ry;
  const radius = 15 + 5 * Math.sin(head);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(255, 253, 240, ${reveal})`);
  glow.addColorStop(.16, `rgba(255, 226, 150, ${.95 * reveal})`);
  glow.addColorStop(.4, `rgba(255, 178, 60, ${.38 * reveal})`);
  glow.addColorStop(1, "rgba(255, 170, 50, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawHalf(canvas, time, reveal, inFront) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / SCENE_WIDTH;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!reveal || !ctx.createConicGradient) return;
  ORBITS.forEach(orbit => {
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, orbit.x * scale, orbit.y * scale);
    ctx.rotate(orbit.tilt);
    ctx.beginPath();
    ctx.rect(-SCENE_WIDTH, inFront ? 0 : -SCENE_WIDTH, SCENE_WIDTH * 2, SCENE_WIDTH);
    ctx.clip();

    // The path itself: a hairline, fainter on the far side.
    ctx.beginPath();
    ctx.ellipse(0, 0, orbit.rx, orbit.ry, 0, orbit.start, orbit.start + TAU * reveal);
    ctx.lineWidth = inFront ? 1.1 : .8;
    ctx.strokeStyle = `rgba(226, 150, 40, ${inFront ? .34 : .2})`;
    ctx.stroke();

    const turn = orbit.start + time / orbit.period * TAU;
    for (let i = 0; i < STREAKS; i += 1) {
      drawStreak(ctx, orbit, (turn + i * TAU / STREAKS) % TAU, reveal);
    }
    ctx.restore();
  });
}

export function drawOrbits(back, front, time, reveal) {
  drawHalf(back, time, reveal, false);
  drawHalf(front, time, reveal, true);
}

export function fitOrbits(...canvases) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvases.forEach(canvas => {
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
  });
}
