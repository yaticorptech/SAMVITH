// src/pages/About.jsx
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { replay, revealWords } from "../components/revealWords";
import booksImage from "../assets/images/about/books.webp";
import givingImage from "../assets/images/about/giving.webp";
import studentsImage from "../assets/images/about/students.webp";
import "./About.css";

gsap.registerPlugin(ScrollTrigger);

const mission = [
  {
    title: "Empower Young Minds",
    text: <>Provide affordable, lifetime access to cutting-edge AI and skill-based learning through our U-Skill AI Card, available at just <strong>₹499</strong>.</>,
  },
  {
    title: "Bridge Education Gaps",
    text: "Make quality training in English, regional languages, and technology accessible to underprivileged students so they can transform their dreams into skills and sustainable livelihoods.",
  },
  // Not live yet:
  // Champion Women Empowerment: Support women to upskill, gain digital literacy, and pursue entrepreneurial or income-generating activities.
  // Strengthen Agriculture Communities: Introduce farmers and rural youth to AI-driven tools and modern agricultural practices, improving productivity and resilience.
  {
    title: "Build Awareness",
    text: "Run community awareness programs on education, skill development, and empowerment so that technology becomes an enabler, not a barrier.",
  },
];

const VISION = "To create a future where every individual—especially children, women, and farmers—can access quality learning, technology, and opportunities, regardless of their financial or social background.";

const change = [
  "In today’s rapidly evolving world, education must go beyond textbooks and rote learning. While premier boards such as ICSE are progressively integrating Artificial Intelligence (AI), government schools still lag behind, especially in skill-based education.",
  "Our vision is to bridge this gap by introducing AI-driven, skill-based learning modules in government schools. Leveraging AI tools for personalised learning, real-time assessment, and hands-on development, we can transform classrooms into innovation hubs.",
  "When every child—regardless of their background—has access to modern, AI-enabled education, we unlock a generation of confident, future-ready citizens who can contribute meaningfully to society and the economy.",
];

export default function About() {
  const page = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(page);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const all = selector => gsap.utils.toArray(selector);
      all("h1, h2").forEach(revealWords);

      gsap.timeline({ defaults: { duration: 1.2, ease: "power3.out" } })
        .from(".about__sun", { scale: .3, autoAlpha: 0, duration: 1.5 }, .1)
        .from(".about__books", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "power3.inOut", clearProps: "clipPath" }, 0)
        .from(".about__intro > p", { y: 28, autoAlpha: 0 }, .5);

      // The vine grows down the page with the reader; each leaf opens as it gets there.
      gsap.from(".about__vine", {
        scaleY: 0, ease: "none",
        scrollTrigger: { trigger: ".about__aims", start: "top 65%", end: "bottom 65%", scrub: .5 },
      });
      all(".about__aim").forEach(aim => {
        const find = gsap.utils.selector(aim);
        gsap.timeline({ scrollTrigger: replay(aim, "top 65%") })
          .from(find(".about__leaf path"), { scale: 0, transformOrigin: "0% 100%", duration: .9, ease: "back.out(1.4)" }, 0)
          .from(find("h3, p"), { y: 26, autoAlpha: 0, duration: .8, stagger: .1, ease: "power3.out" }, .15);
      });

      gsap.from(".about__statement span", {
        opacity: .22, stagger: .1, ease: "none",
        scrollTrigger: { trigger: ".about__statement", start: "top 82%", end: "bottom 50%", scrub: .4 },
      });
      gsap.fromTo(".about__students img", { yPercent: -10 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".about__students", start: "top bottom", end: "bottom top", scrub: .6 },
      });
      all(".about__change li, .about__join p, .about__actions, .about__giving").forEach(part => {
        gsap.from(part, {
          y: 34, opacity: 0, duration: .9, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(part, "top 86%"),
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={page} className="about">
      <header className="about__hero">
        <div className="about__intro">
          <h1>Why Choose <em>Samvith?</em></h1>
          <p>
            With a commitment to <strong>excellence</strong>, <strong>innovation</strong>, and <strong>values</strong>,
            we work to uplift communities and create opportunities that empower individuals
            to grow, collaborate, and succeed.
          </p>
        </div>
        <div className="about__picture">
          <i className="about__sun" aria-hidden="true" />
          <img className="about__books" src={booksImage} width="960" height="1440" fetchPriority="high"
            alt="A stack of notebooks and pencils being handed to smiling school children" />
        </div>
      </header>

      <section className="about__mission" aria-labelledby="about-mission">
        <h2 id="about-mission">Our Mission</h2>
        <div className="about__aims">
          <i className="about__vine" aria-hidden="true" />
          <ul>
            {mission.map(({ title, text }) => (
              <li key={title} className="about__aim">
                <svg className="about__leaf" viewBox="0 -80 144 84" aria-hidden="true">
                  <path fill="#5c8416" d="M0 0C6 -42 62 -78 142 -66C96 -46 48 -26 0 0Z" />
                  <path fill="#94b635" d="M0 0C48 -26 96 -46 142 -66C126 -14 62 18 0 0Z" />
                </svg>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about__vision" aria-labelledby="about-vision">
        <h2 id="about-vision">Our Vision</h2>
        <p className="about__statement">
          {VISION.split(" ").map((word, index) => <span key={index}>{word} </span>)}
        </p>
        <div className="about__students">
          <img src={studentsImage} width="1800" height="914" loading="lazy"
            alt="A large group of students gathered together in a hall" />
        </div>
        <div className="about__change">
          <h2>Vision for <em>Change</em></h2>
          <ul>{change.map(point => <li key={point}>{point}</li>)}</ul>
        </div>
      </section>

      <section className="about__join" aria-labelledby="about-join">
        <img className="about__giving" src={givingImage} width="800" height="1200" loading="lazy"
          alt="A coin being dropped into a donation jar beside school books" />
        <div>
          <h2 id="about-join">Help us <em>get there</em></h2>
          <p>Give your time and skills, or support a student’s education.</p>
          <div className="about__actions">
            <Link to="/Volunteer">Become a volunteer <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/donate-now">Donate now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
