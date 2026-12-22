import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import educationImage from "../assets/images/programs/education.webp";
import scholarshipImage from "../assets/images/programs/scholarship.webp";
import { replay, revealWords } from "./revealWords";
import "./ProgramsSection.css";

gsap.registerPlugin(ScrollTrigger);

const programs = [
  {
    title: "Education",
    description: "Empowering children and youth through access to quality education and resources.",
    link: "/education",
    action: "Explore education",
    image: educationImage,
    size: [1400, 1080],
  },
  // Not live yet:
  // Women Empowerment (/women-empowerment): Supporting women with opportunities, skills, and resources for a brighter future.
  // Agriculture (/agriculture): Enhancing rural livelihoods through sustainable agricultural practices.
  // Free AI Card (/free-ai-card): Ensuring access to healthcare and services through AI-powered identity cards.
  {
    title: "Scholarship",
    description: "Providing financial aid and opportunities for deserving students.",
    // The Scholarship page (/scholarship, "Check eligibility") is hidden for now; the overview lists the scholarships.
    link: "/wedo",
    action: "See scholarships",
    image: scholarshipImage,
    size: [1000, 1240],
  },
];

export default function ProgramsSection() {
  const section = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      revealWords(section.current.querySelector(".programs__title"));
      gsap.utils.toArray(".programs__leaf").forEach((leaf, index) => {
        // Each leaf unfolds from its stem corner, then its photo drifts with the scroll.
        gsap.from(leaf, {
          autoAlpha: 0, y: 70, scale: .9, rotation: index ? 4 : -4,
          transformOrigin: index ? "0% 100%" : "100% 100%",
          duration: 1.2, delay: index * .15, ease: "power3.out", clearProps: "transform",
          scrollTrigger: replay(section.current, "top 55%"),
        });
        gsap.fromTo(leaf.querySelector(".programs__photo"), { yPercent: -5 }, {
          yPercent: 5, ease: "none",
          scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: .6 },
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} id="programs" className="programs" aria-labelledby="programs-title">
      <div className="programs__inner">
        <h2 id="programs-title" className="programs__title">
          Our expertise across <em>multiple practice areas</em>
        </h2>
        <ul className="programs__leaves">
          {programs.map(({ title, description, link, action, image, size }) => (
            <li key={link} className="programs__leaf">
              <Link to={link}>
                <span className="programs__photo">
                  <img src={image} width={size[0]} height={size[1]} alt="" loading="lazy" />
                </span>
                <span className="programs__copy">
                  <strong>{title}</strong>
                  <span>{description}</span>
                  <span className="programs__action">{action} <ArrowRight size={18} aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
