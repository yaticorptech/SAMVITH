// src/pages/Education.jsx
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { illustrations, photos } from "../components/gallery";
import { replay, revealWords } from "../components/revealWords";
import "./Education.css";

gsap.registerPlugin(ScrollTrigger);

const photo = name => [...photos, ...illustrations].find(item => item.name === name);
const hero = photo("classroom-session");
const coding = photo("coding");

const programs = [
  {
    title: "Programs for Children",
    text: "We organize fun, engaging, and educational programs to support holistic growth for children.",
    image: photo("science-club"),
  },
  {
    title: "Literacy Drives",
    text: "Our literacy campaigns aim to spread education in rural and underprivileged communities.",
    image: photo("classroom-visit"),
  },
  {
    title: "Scholarships",
    text: "We provide scholarships to deserving students, helping them achieve their academic dreams.",
    image: photo("scholarship-desk"),
    // link: "/Scholarship", // page hidden for now
  },
];

const topics = [
  "Soft Skills & Personality Development",
  "Digital Literacy & Online Tools",
  "Career & Business Guidance",
  "Agriculture & Market Awareness",
  "Resume Building & Job Preparation",
  "Student Mentoring & Future Planning",
];
const included = ["Available in English & Kannada", "Certification", "Daily Notes", "Assignments", "24/7 Online Access"];

const impact = [
  { value: 500, label: "Students Benefited" },
  { value: 120, label: "Literacy Camps" },
  { value: 80, label: "Scholarships" },
];

export default function Education() {
  const page = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(page);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const all = selector => gsap.utils.toArray(selector);
      all("h1, h2").forEach(revealWords);
      gsap.from(".edu__hero p", { opacity: 0, y: 26, duration: 1, delay: .5, ease: "power3.out" });
      gsap.from(".edu__photo", { clipPath: "inset(0% 0% 0% 100%)", duration: 1.4, ease: "power3.inOut", clearProps: "clipPath" });
      gsap.fromTo(".edu__photo img", { yPercent: -9 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".edu__photo", start: "top bottom", end: "bottom top", scrub: .6 },
      });
      all(".edu__program, .edu__coding, .edu__free-intro > p, .edu__included").forEach(part => {
        gsap.from(part, {
          opacity: 0, y: 44, duration: 1, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(part, "top 88%"),
        });
      });
      // Each topic is ticked off on the page as it is reached.
      all(".edu__topic").forEach(topic => {
        const find = gsap.utils.selector(topic);
        gsap.timeline({ scrollTrigger: replay(topic, "top 84%") })
          .from(find("span"), { opacity: 0, x: 18, duration: .6, ease: "power3.out" })
          .from(find("path"), { strokeDashoffset: 1, duration: .45, ease: "power2.out" }, .25);
      });
      const figures = all(".edu__impact b");
      figures.forEach((figure, index) => {
        const counter = { n: 0 };
        figure.textContent = "0";
        gsap.to(counter, {
          n: impact[index].value, duration: 1.8, ease: "power2.out",
          onUpdate: () => { figure.textContent = Math.round(counter.n); },
          scrollTrigger: replay(figure, "top 90%"),
        });
      });
      return () => figures.forEach((figure, index) => { figure.textContent = impact[index].value; });
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={page} className="edu">
      <header className="edu__hero">
        <div>
          <h1>Education <em>Initiatives</em></h1>
          <p>
            Empowering communities through <strong>Programs for Children</strong>, <strong>Literacy Drives</strong>,
            and <strong>Scholarships</strong>.
          </p>
        </div>
        <div className="edu__photo">
          <img src={hero.full} width="1280" height="960" fetchPriority="high" alt={hero.text} />
        </div>
      </header>

      <ul className="edu__programs">
        {programs.map(({ title, text, image, link }) => (
          <li key={title} className="edu__program">
            <img src={image.full} width="1024" height="1024" loading="lazy" alt={image.text} />
            <h2>{title}</h2>
            <p>{text}</p>
            {link && <Link to={link}>See scholarships <ArrowRight size={18} aria-hidden="true" /></Link>}
          </li>
        ))}
      </ul>

      <section className="edu__free" aria-labelledby="edu-free">
        <div className="edu__free-intro">
          <h2 id="edu-free">Free Education <em>Program</em></h2>
          <p>Empowering 10,000+ students across India with future-ready digital and AI skills.</p>
          <img className="edu__coding" src={coding.full} width="1024" height="1024" loading="lazy" alt={coding.text} />
        </div>
        {/* A page from a student's notebook, ticked off line by line. */}
        <div className="edu__notebook">
          <h3>What Will You Learn?</h3>
          <ul>
            {topics.map(topic => (
              <li key={topic} className="edu__topic">
                <svg viewBox="0 0 28 28" aria-hidden="true"><path pathLength="1" d="M4 15C7 17 9 20 11 24C14 15 18 9 25 4" /></svg>
                <span>{topic}</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="edu__included" aria-label="What is included">{included.map(item => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="edu__impact" aria-labelledby="edu-impact">
        <h2 id="edu-impact">Impact Highlights</h2>
        <dl>
          {impact.map(({ value, label }) => (
            <div key={label}><dt>{label}</dt><dd><b>{value}</b>+</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
