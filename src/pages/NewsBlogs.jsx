// src/pages/NewsBlogs.jsx
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Maximize2 } from "lucide-react";
import PhotoViewer from "../components/PhotoViewer";
import { photos } from "../components/gallery";
import { replay, revealWords } from "../components/revealWords";
import "./NewsBlogs.css";

gsap.registerPlugin(ScrollTrigger);

const find = name => photos.find(photo => photo.name === name);
const press = photos.filter(({ group }) => group === "news");
const [hall, robot, banner] = ["college-group", "ai-campus", "campus-banner"].map(find);

export default function NewsBlogs() {
  const page = useRef(null);
  const [open, setOpen] = useState(null); // the newspaper clipping being read

  useLayoutEffect(() => {
    const media = gsap.matchMedia(page);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const all = selector => gsap.utils.toArray(selector);
      all("h1, h2").forEach(revealWords);
      gsap.from(".news__lead", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.4, ease: "power3.inOut", clearProps: "clipPath" });
      gsap.fromTo(".news__lead img", { yPercent: -9 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".news__lead", start: "top bottom", end: "bottom top", scrub: .6 },
      });
      all(".news__body > *, .news__fact, .news__photo").forEach(part => {
        gsap.from(part, {
          opacity: 0, y: 28, duration: .9, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(part, "top 88%"),
        });
      });
      // The clippings drop onto the table one after another.
      gsap.from(".news__clip", {
        opacity: 0, y: 90, rotation: index => (index % 2 ? 9 : -9), duration: 1, stagger: .15, ease: "power3.out", clearProps: "all",
        scrollTrigger: replay(".news__clips", "top 82%"),
      });
      gsap.from(".news__read", {
        scaleX: 0, ease: "none",
        scrollTrigger: { trigger: ".news__story", start: "top 30%", end: "bottom 80%", scrub: .3 },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={page} className="news">
      <i className="news__read" aria-hidden="true" />
      <header className="news__head">
        <h1>News <em>&amp; blogs</em></h1>
      </header>

      <article className="news__story" aria-labelledby="news-title">
        <div className="news__lead">
          <img src={hall.full} width="1700" height="863" fetchPriority="high" alt={hall.text} />
        </div>
        <h2 id="news-title">Introducing AI Education at Swastika International School</h2>

        <div className="news__columns">
          <aside className="news__side">
            <p className="news__fact"><strong>50%</strong> of the overall implementation cost sponsored by Samvith Foundation</p>
            <img className="news__photo" src={robot.small} width="413" height="560" loading="lazy" alt={robot.text} />
          </aside>

          <div className="news__body">
            <p>
              At Samvith Foundation, we believe that education should grow along
              with the world students are preparing to step into. With this
              belief at the heart of our work, the Foundation supported the
              introduction of Artificial Intelligence (AI) education at Swastika
              International School by sponsoring 50% of the overall
              implementation cost.
            </p>
            <p>
              Today’s students will grow up in a world where technology plays a
              central role in every field. By bringing AI education into the
              classroom, this initiative helps students understand how
              technology works, how problems can be approached logically, and
              how ideas can be transformed into real-world solutions.
            </p>
            <p className="news__quote">
              More importantly, it encourages curiosity, creativity, and
              confidence—skills that go far beyond textbooks.
            </p>
            <p>
              Samvith Foundation’s contribution was aimed at ensuring that
              access to advanced learning is not limited by resources.
              Introducing AI at the school level allows students to explore
              modern concepts early, helping them feel comfortable with
              technology rather than intimidated by it.
            </p>
            <p>
              This early exposure can spark interest, inspire innovation, and
              open doors to future opportunities.
            </p>
            <img className="news__photo" src={banner.full} width="1536" height="1024" loading="lazy" alt={banner.text} />
            <p>
              This initiative reflects the Foundation’s continued commitment to
              empowering young learners and supporting institutions that are
              willing to embrace change. By investing in future-ready education
              today, Samvith Foundation hopes to play a small but meaningful
              role in shaping a generation that is thoughtful, skilled, and
              prepared for the challenges of tomorrow.
            </p>
          </div>
        </div>
      </article>

      <section className="news__press" aria-labelledby="news-press">
        <div className="news__press-head">
          <h2 id="news-press">In the <em>newspapers</em></h2>
          <Link to="/gallery">See the photo gallery <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <ul className="news__clips">
          {press.map(({ name, small, ratio, text }, index) => (
            <li key={name} className="news__clip">
              <button type="button" onClick={() => setOpen(index)}>
                <img src={small} alt="" loading="lazy" style={{ aspectRatio: ratio }} />
                <span>{text} <Maximize2 size={16} aria-hidden="true" /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <PhotoViewer list={press} index={open} onChange={setOpen} />
    </div>
  );
}
