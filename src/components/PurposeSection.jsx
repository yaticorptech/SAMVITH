import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import visionImage from "../assets/images/purpose/vision.webp";
import missionImage from "../assets/images/purpose/mission.webp";
import { replay, revealWords } from "./revealWords";
import "./PurposeSection.css";

gsap.registerPlugin(ScrollTrigger);

const VISION = "To create a sustainable and inclusive society where every individual has access to education, healthcare and opportunities for a better future.";
const MISSION = "To ignite hope and opportunity by giving affordable access to AI-powered learning, bridging education gaps, empowering women, and introducing farmers to modern tools - so that technology and skills become a right, not a privilege, and entire communities can rise together.";

// The end of the thread, pointing down at the mission.
const TIP_AT_REST = "translate(336 196) rotate(87)";

// Each word is its own span so the statement can light up as the visitor reads down the page.
const words = text => text.split(" ").map((word, index) => <span key={index}>{word} </span>);

export default function PurposeSection() {
  const section = useRef(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray(".purpose__part").forEach(part => {
        const find = gsap.utils.selector(part);
        gsap.timeline({
          defaults: { duration: 1.1, ease: "power3.out" },
          scrollTrigger: replay(part, "top 72%"),
        })
          .from(find(".purpose__sun"), { scale: .3, autoAlpha: 0, duration: 1.4 }, 0)
          .from(find(".purpose__frame"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut" }, 0)
          .from(find(".purpose__copy h2"), { y: 24, autoAlpha: 0 }, .2);
        revealWords(find(".purpose__copy h3")[0]);
        gsap.fromTo(find(".purpose__frame img"), { yPercent: -6 }, {
          yPercent: 0, ease: "none",
          scrollTrigger: { trigger: part, start: "top bottom", end: "bottom top", scrub: .6 },
        });
        gsap.from(find(".purpose__copy p span"), {
          opacity: .22, stagger: .1, ease: "none",
          scrollTrigger: { trigger: find(".purpose__copy p")[0], start: "top 82%", end: "bottom 55%", scrub: .4 },
        });
      });
      // The arrowhead leads the thread as it draws, turning with every bend.
      const line = section.current.querySelector(".purpose__line");
      const tip = section.current.querySelector(".purpose__tip");
      const length = line.getTotalLength();
      const drawn = { to: 0 };
      const draw = () => {
        const at = drawn.to * length;
        const { x, y } = line.getPointAtLength(at);
        const before = line.getPointAtLength(Math.max(at - 6, 0));
        const angle = at > 0 ? Math.atan2(y - before.y, x - before.x) * 180 / Math.PI : 90;
        line.style.strokeDashoffset = 1 - drawn.to;
        tip.setAttribute("transform", `translate(${x} ${y}) rotate(${angle}) scale(${Math.min(drawn.to * 12, 1)})`);
      };
      draw();
      gsap.to(drawn, {
        to: 1, ease: "none", onUpdate: draw,
        scrollTrigger: { trigger: ".purpose__thread", start: "top 80%", end: "bottom 50%", scrub: .5 },
      });
      return () => {
        line.style.strokeDashoffset = "";
        tip.setAttribute("transform", TIP_AT_REST);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className="purpose" aria-label="Our vision and mission">
      <div className="purpose__inner">
        <article className="purpose__part purpose__part--vision">
          <div className="purpose__media">
            <i className="purpose__sun" aria-hidden="true" />
            <div className="purpose__frame">
              <img src={visionImage} width="1000" height="1200" loading="lazy"
                alt="Students and teachers together in a Samvith Foundation classroom" />
            </div>
          </div>
          <div className="purpose__copy">
            <h2>Our vision</h2>
            <h3>The Change We <em>Imagine</em></h3>
            <p>{words(VISION)}</p>
          </div>
        </article>

        <svg className="purpose__thread" viewBox="0 0 1200 200" aria-hidden="true">
          <path className="purpose__line" pathLength="1" d="M860 4C880 96 760 118 620 100C470 80 330 92 336 196" />
          <path className="purpose__tip" d="M-17 -13L1 0L-17 13" transform={TIP_AT_REST} />
        </svg>

        <article className="purpose__part purpose__part--mission">
          <div className="purpose__media">
            <i className="purpose__sun" aria-hidden="true" />
            <div className="purpose__frame">
              <img src={missionImage} width="1260" height="800" loading="lazy"
                alt="Volunteers speaking to a hall full of school children" />
            </div>
          </div>
          <div className="purpose__copy">
            <h2>Our mission</h2>
            <h3>The Change We <em>Drive</em></h3>
            <p>{words(MISSION)}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
