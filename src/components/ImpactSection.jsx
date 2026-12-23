import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import indiaDots from "../assets/images/impact/india-dots.svg";
import { replay, revealWords } from "./revealWords";
import "./ImpactSection.css";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { value: 50, suffix: "+", label: "Villages Reached" },
  { value: 10, suffix: "k+", label: "Lives Impacted" },
  // { value: 200, suffix: "+", label: "Women Empowered" },
  { value: 500, suffix: "+", label: "Students Supported" },
];

// Pins sit on the dotted map's own 600 x 672 grid, placed from real coordinates:
//   x = (longitude - 68.1) / 29.3 * 600
//   y = (40.00 - mercator(latitude)) / 31.86 * 672, where mercator(l) = degrees(ln(tan(45 + l / 2)))
// `label` is where the name sits in the zoomed-in view, out at sea so it never covers the map.
// The spacing allows for the larger lettering phones use.
const places = [
  { name: "Bengaluru", count: 120, pin: [194, 567], label: [256, 562] },
  { name: "Mysuru", count: 45, pin: [175, 581], label: [150, 612] },
  { name: "Hubli", count: 30, pin: [144, 515], label: [112, 506] },
  { name: "Mangaluru", count: 20, pin: [138, 568], label: [122, 578] },
  { name: "Udupi", count: 15, pin: [136, 559], label: [122, 548] },
];

// The map opens on the whole country, then moves in on Karnataka. Both frames share one
// aspect ratio so the map never changes size on the page.
const WHOLE_COUNTRY = "-50 -21 700 714";
const KARNATAKA = "49 404 280 285.6";

export default function ImpactSection() {
  const section = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // The country lights up outwards from where the work began; the moment it is whole the
      // view moves in on Karnataka, and the places appear as it settles.
      const map = section.current.querySelector(".impact__map svg");
      gsap.set(map, { attr: { viewBox: WHOLE_COUNTRY } });
      gsap.timeline({ scrollTrigger: replay(".impact__map", "top 70%") })
        .from(".impact__reach", { attr: { r: 0 }, duration: 1.5, ease: "power2.out" })
        .to(map, { attr: { viewBox: KARNATAKA }, duration: 1.4, ease: "power3.inOut" }, 1.25)
        .from(".impact__pin", { scale: 0, transformOrigin: "50% 50%", duration: .5, stagger: .08, ease: "back.out(2)" }, 2.35)
        .from(".impact__label", { autoAlpha: 0, duration: .5, stagger: .08 }, 2.5);

      revealWords(section.current.querySelector(".impact__copy h2"));
      gsap.utils.toArray(".impact__copy dl > div").forEach(row => {
        gsap.from(row, {
          autoAlpha: 0, x: 40, duration: .9, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(row, "top 88%"),
        });
      });

      const figures = gsap.utils.toArray(".impact__figure b");
      figures.forEach((figure, index) => {
        const { value } = stats[index];
        const counter = { n: 0 };
        figure.textContent = "0";
        gsap.to(counter, {
          n: value, duration: 1.8, ease: "power2.out",
          onUpdate: () => { figure.textContent = Math.round(counter.n); },
          scrollTrigger: replay(figure, "top 88%"),
        });
      });
      return () => figures.forEach((figure, index) => { figure.textContent = stats[index].value; });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className="impact" aria-labelledby="impact-title">
      <div className="impact__stage">
        <div className="impact__map">
          <svg viewBox={KARNATAKA} role="img" aria-label="Map of India showing where Samvith Foundation works">
            <defs>
              <clipPath id="impact-reach"><circle className="impact__reach" cx="160" cy="555" r="760" /></clipPath>
              <radialGradient id="impact-glow">
                <stop offset="0" stopColor="#ffb84d" stopOpacity=".6" />
                <stop offset="1" stopColor="#ffb84d" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g clipPath="url(#impact-reach)">
              <image href={indiaDots} x="-4" y="-4" width="608" height="680" />
              <circle cx="160" cy="555" r="120" fill="url(#impact-glow)" />
            </g>
            {places.map(({ name, count, pin: [x, y], label: [lx, ly] }) => {
              const right = lx > x;
              return (
                <g key={name}>
                  <g className="impact__label">
                    <path d={`M${x} ${y}L${right ? lx - 4 : lx + 4} ${ly - 3}`} />
                    <text x={lx} y={ly} textAnchor={right ? "start" : "end"}>
                      {name}
                      <tspan x={lx} dy="1.15em">{count} units</tspan>
                    </text>
                  </g>
                  <g className="impact__pin">
                    <circle className="impact__pulse" cx={x} cy={y} r="6.5" />
                    <circle cx={x} cy={y} r={2 + Math.sqrt(count) / 5} />
                  </g>
                </g>
              );
            })}
          </svg>
          <ul className="impact__places">
            {places.map(({ name, count }) => <li key={name}><strong>{name}</strong> {count} units</li>)}
          </ul>
        </div>

        <div className="impact__copy">
          <h2 id="impact-title">Where We Stand, <em>Where We Serve</em></h2>
          <dl>
            {stats.map(({ value, suffix, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="impact__figure"><b>{value}</b>{suffix}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
