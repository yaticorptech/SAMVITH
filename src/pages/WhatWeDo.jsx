// src/pages/WhatWeDo.jsx
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight } from "lucide-react";
import { photos } from "../components/gallery";
import { rupees } from "../components/gifts";
import { replay, revealWords } from "../components/revealWords";
import { scholarships } from "../components/scholarships";
import "./WhatWeDo.css";

gsap.registerPlugin(ScrollTrigger);

const photo = name => photos.find(item => item.name === name);
const hero = photo("school-hall");
const learning = photo("family-laptop");

const roles = [
  { role: "Farmers", count: 5, text: "to embrace modern techniques and digital tools" },
  { role: "Students", count: 15, text: "to improve career readiness and digital literacy" },
  { role: "Job Seekers", count: 10, text: "to enhance employability through job-focused training" },
  { role: "Police Personnel", count: 5, text: "to strengthen communication and tech skills" },
  { role: "Journalists / News Reporters", count: 5, text: "to support ethical and impactful reporting" },
];
const everyone = roles.reduce((sum, { count }) => sum + count, 0);

const parts = [
  { id: "wedo-awards", label: "Scholarships" },
  { id: "wedo-people", label: "Who can register" },
  { id: "wedo-mission", label: "Free education" },
];

function goTo(id) {
  const heading = document.getElementById(id);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ behavior: calm ? "instant" : "smooth" });
}

export default function WhatWeDo() {
  const page = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(page);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const all = selector => gsap.utils.toArray(selector);
      all("h1, h2").forEach(revealWords);
      gsap.from(".wedo__lead, .wedo__parts", { opacity: 0, y: 26, duration: 1, delay: .4, stagger: .15, ease: "power3.out", clearProps: "all" });
      gsap.from(".wedo__photo", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, delay: .2, ease: "power3.inOut", clearProps: "clipPath" });
      gsap.fromTo(".wedo__photo img", { yPercent: -10 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".wedo__photo", start: "top bottom", end: "bottom top", scrub: .6 },
      });
      all(".wedo__award, .wedo__more, .wedo__people-intro > p, .wedo__eligible, .wedo__mission img, .wedo__mission p, .wedo__mission a").forEach(part => {
        gsap.from(part, {
          opacity: 0, y: 36, duration: .9, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(part, "top 90%"),
        });
      });
      // People step into each row as it is reached, and the large number counts them in.
      const total = page.current.querySelector(".wedo__total");
      const seen = { n: 0 };
      let reached = 0;
      total.textContent = "0";
      const count = to => {
        reached = to;
        gsap.to(seen, {
          n: reached, duration: .9, ease: "power2.out", overwrite: true,
          onUpdate: () => { total.textContent = Math.round(seen.n); },
        });
      };
      all(".wedo__role").forEach((row, index) => {
        const sum = roles.slice(0, index + 1).reduce((n, { count }) => n + count, 0);
        gsap.from(row.querySelectorAll(".wedo__person"), {
          opacity: 0, y: 22, duration: .55, stagger: .045, ease: "back.out(1.4)", clearProps: "all",
          scrollTrigger: replay(row, "top 80%", {
            onLeave: () => count(Math.max(reached, sum)),
            // Below the screen again: its people step back out of the total.
            onLeaveBack: () => count(Math.min(reached, sum - roles[index].count)),
          }),
        });
      });
      return () => { total.textContent = everyone; };
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={page} className="wedo">
      <header className="wedo__hero">
        <div className="wedo__title">
          <h1>What <em>We Do</em></h1>
          <p className="wedo__lead">
            Unlock your true potential with scholarships that reward brilliance, fuel your dreams, and light the path
            to a brighter tomorrow.
          </p>
        </div>
        <div className="wedo__photo">
          <img src={hero.full} width="1280" height="639" fetchPriority="high" alt={hero.text} />
        </div>
        <nav className="wedo__parts" aria-label="On this page">
          {parts.map(({ id, label }) => (
            <button key={id} type="button" onClick={() => goTo(id)}>{label} <ArrowDown size={18} aria-hidden="true" /></button>
          ))}
        </nav>
      </header>

      <section className="wedo__awards" aria-labelledby="wedo-awards">
        <h2 id="wedo-awards" tabIndex={-1}>Scholarship <em>Opportunities</em></h2>
        <ul>
          {scholarships.map(({ title, target, amount }) => (
            <li key={title} className="wedo__award">
              <h3>{title}</h3>
              <p><span>Eligibility:</span> {target}</p>
              <strong>{rupees(amount)}</strong>
            </li>
          ))}
        </ul>
        {/* Scholarship page hidden for now:
        <Link className="wedo__more" to="/Scholarship">Find the one for you <ArrowRight size={19} aria-hidden="true" /></Link> */}
      </section>

      <section className="wedo__people" aria-labelledby="wedo-people">
        <div className="wedo__people-intro">
          <h2 id="wedo-people" tabIndex={-1}>Who Can Register</h2>
          <p className="wedo__count" aria-hidden="true"><b className="wedo__total">{everyone}</b> people in every constituency</p>
          <p>
            For each constituency in India, we are selecting <strong>{everyone} individuals</strong> from diverse backgrounds
            who will be trained, upskilled, and empowered to make a real impact in their communities.
          </p>
        </div>
        {/* One figure for each person selected: together the rows hold all forty. */}
        <ul className="wedo__roles">
          {roles.map(({ role, count, text }) => (
            <li key={role} className="wedo__role">
              <div className="wedo__figures" aria-hidden="true">
                {Array.from({ length: count }, (_, index) => (
                  <svg key={index} className="wedo__person" viewBox="0 0 24 36">
                    <circle cx="12" cy="8" r="6.5" />
                    <path d="M1 36C1 23 5 17 12 17C19 17 23 23 23 36Z" />
                  </svg>
                ))}
              </div>
              <div>
                <h3>{role}</h3>
                <p><strong>{count} selected</strong> {text}</p>
              </div>
              <Link to="/contact" state={{ message: `I would like to register. I belong to this category: ${role}.` }} aria-label={`Register: ${role}`}>
                Register <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="wedo__eligible">
          If you belong to any of the above categories and are passionate about learning, <em>you are eligible!</em>
        </p>
      </section>

      <section className="wedo__mission" aria-labelledby="wedo-mission">
        <img src={learning.full} width="1280" height="822" loading="lazy" alt={learning.text} />
        <div>
          <h2 id="wedo-mission" tabIndex={-1}>Empowering India: <em>Free Education for 10,000+ Lives</em></h2>
          <p>
            We are on a mission to transform 10,000 lives across India by providing completely free skill-based
            education and digital learning.
          </p>
          <Link to="/education">Explore education <ArrowRight size={19} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
