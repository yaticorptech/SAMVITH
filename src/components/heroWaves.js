// The sea at the foot of the hero: the drawn gold and navy waves, with swells rolling along them.
// Units are the wave SVG's own (2000 wide, y grows downwards).
const STEP = 40;
const FLOOR = 1030;
const NAVY = [832, 850, 889, 932, 967, 987, 988, 970, 931, 869, 818]; // one height every 200
const GOLD = [789, 826, 872, 916, 952, 975, 982, 964, 925, 863, 812];

// Each swell: wavelength, seconds per wave, share of the height, starting phase.
const LAYERS = [
  { line: GOLD, lift: 7, swells: [[820, 8.5, .75, 1.1], [430, 6, .4, 3.6], [235, 4.4, .16, .4]] },
  { line: NAVY, lift: 0, swells: [[700, 7, .75, 0], [370, 5, .4, 2.2], [205, 3.8, .16, 5]] },
];

function heightAt(line, x) {
  const at = Math.min(Math.max(x / 200, 0), line.length - 1);
  const i = Math.min(Math.floor(at), line.length - 2);
  const t = at - i;
  const b = line[i];
  const c = line[i + 1];
  const a = line[i - 1] ?? 2 * b - c;
  const d = line[i + 2] ?? 2 * c - b;
  return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
}

const XS = Array.from({ length: 2240 / STEP + 1 }, (_, i) => i * STEP - 120);
const SHORES = LAYERS.map(({ line, lift }) => XS.map(x => heightAt(line, x) - lift));

// `swell` is the wave height; `time` is in seconds. Like real water, every point travels in a small
// circle, which gathers the crests and stretches the troughs.
export function drawWaves(paths, time, swell) {
  LAYERS.forEach(({ swells }, layer) => {
    const points = XS.map((x, i) => {
      let across = x;
      let y = SHORES[layer][i];
      swells.forEach(([length, seconds, share, phase]) => {
        const angle = (x / length - time / seconds) * Math.PI * 2 + phase;
        across += swell * share * 1.5 * Math.cos(angle);
        y -= swell * share * Math.sin(angle);
      });
      return [across, y];
    });
    let d = `M${points[0][0].toFixed(1)} ${FLOOR}V${points[0][1].toFixed(1)}`;
    for (let i = 1; i < points.length - 1; i += 1) {
      const [x, y] = points[i];
      const [nextX, nextY] = points[i + 1];
      d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
    }
    paths[layer]?.setAttribute("d", `${d}V${FLOOR}Z`);
  });
}

// About 11px of swell on screen, whatever size the artwork is drawn at.
export function swellFor(svg) {
  const unit = svg.getBoundingClientRect().width / 2000;
  return unit ? Math.min(28, 11 / unit) : 12;
}
