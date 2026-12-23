/* eslint-disable react/prop-types */
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import samvithLogo from "../assets/images/donate/samvith-logo.webp";
import "./GrowingPlant.css";

// One pair of leaves per stage: height on the stem and size, from the ground up.
const PAIRS = [[402, 1.02], [330, 1.12], [258, 1], [188, .84], [124, .66]];
const FRUIT = [[430, 336], [130, 350], [424, 200], [140, 214], [372, 84], [196, 96]];
// How much of the stem stands at stage -1 (bare soil), 0 (a seedling with one leaf) and 1 to 5. Its tip
// always stays above the open leaves, because the logo rests on it.
const STEM = [0, .335, .414, .582, .723, .859, .986];
const LOGO = { width: 330, height: 96 };

const between = (from, to, value) => Math.min(Math.max((value - from) / (to - from), 0), 1);
const soft = t => t * t * (3 - 2 * t);
const size = (node, scale) => node.setAttribute("transform", `scale(${scale.toFixed(4)})`);

// Draws the plant at any point of its growth, so stem, leaves and logo always move as one.
function paint(svg, growth) {
  const at = Math.min(Math.max(growth + 1, 0), STEM.length - 1);
  const low = Math.min(Math.floor(at), STEM.length - 2);
  const grown = STEM[low] + (STEM[low + 1] - STEM[low]) * (at - low);

  const stem = svg.querySelector(".plant__stem");
  stem.style.strokeDashoffset = 1 - grown;
  const tip = stem.getPointAtLength(grown * stem.getTotalLength());
  svg.querySelector(".plant__logo").setAttribute("transform",
    `translate(${tip.x.toFixed(2)} ${tip.y.toFixed(2)}) scale(${soft(between(-.8, 0, growth)).toFixed(4)})`);

  // Leaves open one at a time: the right one, then the left one of each pair as the stem climbs past.
  svg.querySelectorAll(".plant__leaf").forEach((leaf, index) => {
    const pair = Math.floor(index / 2);
    const full = PAIRS[pair][1];
    if (index === 0) size(leaf, full * (.6 * soft(between(-.7, 0, growth)) + .4 * soft(between(0, .7, growth))));
    else if (index % 2) size(leaf, full * soft(between(pair + .3, pair + 1, growth)));
    else size(leaf, full * soft(between(pair + .1, pair + .8, growth)));
  });
  svg.querySelectorAll(".plant__fruit").forEach((fruit, index) => size(fruit, soft(between(4.4 + index * .05, 4.7 + index * .05, growth))));
}

// `stage`: -1 bare soil, 0 a seedling with a single leaf, then one more pair of leaves for each of 1 to 5.
// Each new value of `coin` drops one coin into the soil.
export default function GrowingPlant({ stage, className = "", coin = 0 }) {
  const svg = useRef(null);
  const growth = useRef({ now: stage });

  useLayoutEffect(() => {
    const plant = growth.current;
    const draw = () => paint(svg.current, plant.now);
    const distance = Math.abs(stage - plant.now);
    if (!distance || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      plant.now = stage;
      draw();
      return undefined;
    }
    // Carries on from wherever the plant is, so changing the amount midway never makes it jump.
    const tween = gsap.to(plant, { now: stage, duration: .9 + distance * .6, ease: "sine.inOut", onUpdate: draw });
    return () => tween.kill();
  }, [stage]);

  return (
    <svg ref={svg} className={`plant ${className}`} viewBox="0 0 560 560" aria-hidden="true">
      <defs>
        <linearGradient id="plant-sun" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffcf7d" />
          <stop offset="1" stopColor="#ffe9cb" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="plant-stem" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="490" y2="90">
          <stop offset="0" stopColor="#6d7f1b" />
          <stop offset="1" stopColor="#93b32f" />
        </linearGradient>
        <linearGradient id="plant-leaf-top" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#4c730f" />
          <stop offset="1" stopColor="#8fb12c" />
        </linearGradient>
        <linearGradient id="plant-leaf-low" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#6c931a" />
          <stop offset="1" stopColor="#b6d04a" />
        </linearGradient>
        <linearGradient id="plant-soil" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2b346d" />
          <stop offset="1" stopColor="#1a2256" />
        </linearGradient>
        <g id="plant-leaf">
          <path fill="url(#plant-leaf-top)" d="M0 0C6 -42 62 -78 142 -66C96 -46 48 -26 0 0Z" />
          <path fill="url(#plant-leaf-low)" d="M0 0C48 -26 96 -46 142 -66C126 -14 62 18 0 0Z" />
          <path fill="none" stroke="#dcec86" strokeWidth="2" strokeLinecap="round" d="M2 -1C48 -26 96 -46 138 -64" />
        </g>
      </defs>
      <circle className="plant__sun" cx="280" cy="292" r="236" fill="url(#plant-sun)" />
      <path className="plant__stem" pathLength="1" d="M280 496C270 400 290 310 280 210C276 160 280 110 281 56" />
      {PAIRS.map(([y]) => (
        <g key={y}>
          <g transform={`translate(280 ${y})`}><g className="plant__leaf"><use href="#plant-leaf" /></g></g>
          <g transform={`translate(280 ${y + 14}) scale(-1 1)`}><g className="plant__leaf"><use href="#plant-leaf" /></g></g>
        </g>
      ))}
      {FRUIT.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}><circle className="plant__fruit" r="9" fill="#ff9f2e" /></g>
      ))}
      {coin > 0 && (
        <g transform="translate(400 0)">
          <g key={coin} className="plant__coin">
            <circle r="23" fill="#e98a1c" />
            <circle r="18" fill="#ffc655" />
            <text y="8" textAnchor="middle" fill="#8f4a06" fontSize="24" fontWeight="800">₹</text>
          </g>
        </g>
      )}
      <g className="plant__logo">
        <image href={samvithLogo} x={-LOGO.width / 2} y={-LOGO.height - 5} {...LOGO} />
      </g>
      <path fill="url(#plant-soil)" d="M92 528C120 492 206 474 280 474C354 474 440 492 468 528Z" />
    </svg>
  );
}
