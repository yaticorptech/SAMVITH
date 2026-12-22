// src/pages/Scholarship.jsx
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { illustrations } from "../components/gallery";
import { rupees } from "../components/gifts";
import { replay, revealWords } from "../components/revealWords";
import { scholarships } from "../components/scholarships";
import "./Scholarship.css";

gsap.registerPlugin(ScrollTrigger);

const desk = illustrations.find(({ name }) => name === "scholarship-desk");
const fair = illustrations.find(({ name }) => name === "scholarship-fair");

const levels = [
  { id: "school", label: "School" },
  { id: "puc", label: "PUC" },
  { id: "degree", label: "Degree" },
  { id: "higher", label: "PG, Engineering, MBBS or other" },
  { id: "exam", label: "Competitive exams" },
];

export default function Scholarship() {
  const page = useRef(null);
  const [level, setLevel] = useState("");
  const matches = scholarships.filter(({ fits }) => fits.includes(level));

  useLayoutEffect(() => {
    const media = gsap.matchMedia(page);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const all = selector => gsap.utils.toArray(selector);
      all("h1, .awards__mission h2").forEach(revealWords);
      gsap.from(".awards__intro, .awards__finder", { opacity: 0, y: 26, duration: 1, delay: .4, stagger: .15, ease: "power3.out", clearProps: "all" });
      // The doorways rise from the ground, one after another.
      const across = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 2 : 1;
      all(".awards__door").forEach((door, index) => {
        gsap.from(door, {
          clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, delay: (index % across) * .13, ease: "power3.inOut", clearProps: "clipPath",
          scrollTrigger: replay(door, "top 92%"),
        });
      });
      all(".awards__photos img, .awards__mission p, .awards__mission a").forEach(part => {
        gsap.from(part, {
          opacity: 0, y: 40, duration: 1, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(part, "top 88%"),
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={page} className="awards">
      <header className="awards__head">
        <h1>Scholarship Opportunities <em>for Students</em></h1>
        <p className="awards__intro">Explore exclusive scholarships designed to support students across India.</p>
      </header>

      <section aria-label="Scholarships">
        <fieldset className="awards__finder">
          <legend>What are you studying?</legend>
          <div>
            {levels.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={level === id} onClick={() => setLevel(level === id ? "" : id)}>{label}</button>
            ))}
          </div>
          <p role="status">
            {level && (matches.length > 1 ? `${matches.length} scholarships are for students like you.` : `The ${matches[0].title} is for students like you.`)}
          </p>
        </fieldset>

        {/* Four doorways; the taller the door, the larger the award. */}
        <ul className="awards__doors">
          {scholarships.map(({ title, target, amount, fits }) => (
            <li key={title} className="awards__door" data-match={level ? fits.includes(level) : undefined} style={{ "--size": amount / 100000 }}>
              <p className="awards__amount">{rupees(amount)}</p>
              <h2>{title}</h2>
              <p>{target}</p>
              <Link to="/contact" state={{ message: `I would like to know more about the ${title}.` }} aria-label={`Ask about the ${title}`}>
                Ask about this <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="awards__mission" aria-labelledby="awards-mission">
        <div className="awards__photos">
          <img src={desk.full} width="1024" height="1024" loading="lazy" alt={desk.text} />
          <img src={fair.full} width="1024" height="1024" loading="lazy" alt={fair.text} />
        </div>
        <div>
          <h2 id="awards-mission">Empowering India: <em>Free Education for 10,000+ Lives</em></h2>
          <p>
            We are on a mission to transform 10,000 lives across India by providing <strong>completely free
            skill-based education</strong> and <strong>digital learning</strong>.
          </p>
          <Link to="/education">Explore education <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
