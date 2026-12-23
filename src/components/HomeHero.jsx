import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ArrowDown, ArrowRight } from "lucide-react";
import handLeft from "../assets/images/hero/samvith-logo-hand-left.webp";
import handLeftMobile from "../assets/images/hero/samvith-logo-hand-left-mobile.webp";
import handRight from "../assets/images/hero/samvith-logo-hand-right.webp";
import handRightMobile from "../assets/images/hero/samvith-logo-hand-right-mobile.webp";
import logoWords from "../assets/images/hero/samvith-logo-words.webp";
import logoWordsMobile from "../assets/images/hero/samvith-logo-words-mobile.webp";
import heroBook from "../assets/images/hero/hero-book.svg";
import heroLeafLeft from "../assets/images/hero/hero-leaf-left.svg";
import heroLeafRight from "../assets/images/hero/hero-leaf-right.svg";
import heroLeafTop from "../assets/images/hero/hero-leaf-top.svg";
import heroMap from "../assets/images/hero/hero-map.webp";
import heroStem from "../assets/images/hero/hero-stem.svg";
import heroTrees from "../assets/images/hero/hero-trees.webp";
import { drawOrbits, fitOrbits } from "./heroOrbits";
import { drawWaves, swellFor } from "./heroWaves";
import "./HomeHero.css";

gsap.registerPlugin(ScrollTrigger);

// The logo's two hands are separate layers, so they can move around the wordmark.
const HANDS = [["left", handLeft, handLeftMobile], ["right", handRight, handRightMobile]];

// Golden motes rising off the pages: x, y, radius, delay (s).
const MOTES = [[402, 610, 3, 0], [455, 660, 4, 2.1], [498, 600, 2.5, 3.8], [566, 640, 3.5, 1.2], [612, 590, 2.5, 4.6], [668, 625, 4, 2.9], [745, 610, 3, .6], [350, 640, 2.5, 5.2]];

// Tagline: a steady lead line, then a line that types itself in, rests, fades out and starts again.
const TAGLINE_LEAD = "Transforming lives";
const TAGLINE_TYPED = ["Building", " ", "a", " ", "better tomorrow"]; // the last phrase is the highlight
const TAGLINE_LENGTH = TAGLINE_TYPED.join("").length;

function HeroTagline() {
  const [live, setLive] = useState(false);
  const [count, setCount] = useState(TAGLINE_LENGTH);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let timer;
    let typed = 0;
    const type = () => {
      typed += 1;
      setCount(typed);
      if (typed < TAGLINE_LENGTH) {
        timer = setTimeout(type, 46 + (typed * 37) % 44); // slightly uneven, like a hand typing
        return;
      }
      timer = setTimeout(() => {
        setLeaving(true);
        timer = setTimeout(() => {
          typed = 0;
          setCount(0);
          setLeaving(false);
          timer = setTimeout(type, 500);
        }, 750);
      }, 4200);
    };
    setLive(true);
    setCount(0);
    timer = setTimeout(type, 1700);
    return () => clearTimeout(timer);
  }, []);

  const caret = live && <b key={`caret-${count}`} className="flight-hero__caret" />;
  let position = 0;
  const letters = text => [...text].map(letter => {
    const at = position++;
    return (
      <Fragment key={at}>
        {at === count && caret}
        {letter === " " ? " " : <i data-on={at < count}>{letter}</i>}
      </Fragment>
    );
  });
  const done = count === TAGLINE_LENGTH;

  return (
    <p className="flight-hero__tagline" aria-hidden="true">
      <span className="flight-hero__lead">{TAGLINE_LEAD}</span>
      <span className="flight-hero__typed" data-leaving={leaving}>
        {TAGLINE_TYPED.map((part, index) => {
          if (part === " ") return <Fragment key={index}>{letters(part)}</Fragment>;
          if (index < TAGLINE_TYPED.length - 1) return <span key={index}>{letters(part)}</span>;
          return (
            <span key={index} className="flight-hero__accent" data-done={done && !leaving}>
              {letters(part)}
              {done && caret}
              <svg viewBox="0 0 300 14" preserveAspectRatio="none">
                <path pathLength="1" d="M3 9.500C44 4 96 2.500 150 4.500S252 8 297 3.500" />
              </svg>
            </span>
          );
        })}
      </span>
    </p>
  );
}

export default function HomeHero() {
  const section = useRef(null);
  const orbitsBack = useRef(null);
  const orbitsFront = useRef(null);
  const orbits = useRef({ reveal: 1 });
  const wave = useRef(null);

  // Smooth scrolling runs on the GSAP ticker so scroll-linked tweens stay in step.
  useEffect(() => {
    const scroll = new Lenis({ lerp: .14 });
    const raf = time => scroll.raf(time * 1000);
    scroll.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      scroll.destroy();
    };
  }, []);

  // Light keeps circling the sprout and the sea keeps rolling while the hero is on screen; reduced motion gets one still frame.
  useEffect(() => {
    const back = orbitsBack.current;
    const front = orbitsFront.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let running = false;
    let time = 0;
    const layers = wave.current.querySelectorAll("path");
    let swell = 12;
    const draw = () => {
      drawOrbits(back, front, time, orbits.current.reveal);
      drawWaves(layers, time, swell);
    };
    const tick = (_, delta) => { time += Math.min(delta, 100) / 1000; draw(); };
    const run = on => {
      if (on === running) return;
      running = on;
      if (on) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
    };
    let visible = true;
    const update = () => { run(visible && !still.matches); draw(); };
    const resize = new ResizeObserver(() => { fitOrbits(back, front); swell = swellFor(wave.current); draw(); });
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    resize.observe(front);
    watch.observe(section.current);
    still.addEventListener("change", update);
    return () => {
      run(false);
      resize.disconnect();
      watch.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  // Load reveal: sunrise and wave, the book lands, the sprout grows out of it, then the light starts to circle it.
  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 1 } })
        .from(".flight-hero__sun g circle", { scale: 0, transformOrigin: "50% 50%", duration: 1.3, stagger: .12 }, 0)
        .from(".flight-hero__words", { autoAlpha: 0, y: 28, clipPath: "inset(0% 100% 0% 0%)", duration: 1.2 }, .3)
        .from(".flight-hero__tagline", { autoAlpha: 0, y: 18, duration: .9 }, .95)
        // The hands rise gently and close in to hold the name.
        .from(".flight-hero__hand--left", { autoAlpha: 0, y: 24, rotation: -14, duration: 1.3 }, .95)
        .from(".flight-hero__hand--right", { autoAlpha: 0, y: 24, rotation: 14, duration: 1.3 }, .95)
        .from(".flight-hero__actions a", { autoAlpha: 0, y: 18, scale: .94, duration: .8, stagger: .12, clearProps: "all" }, 1.1)
        .from(".flight-hero__map", { autoAlpha: 0, scale: .9, y: 30, transformOrigin: "50% 60%", duration: 1.4 }, .4)
        .from(".flight-hero__trees", { autoAlpha: 0, y: 36, duration: 1.4 }, .6)
        .from(".flight-hero__book", { autoAlpha: 0, y: 90, scale: .84, transformOrigin: "50% 70%", duration: 1.2 }, .55)
        .from(".flight-hero__glow", { autoAlpha: 0, scale: .4, duration: 1.2 }, 1.2)
        .from(".flight-hero__stem", { scaleY: 0, scaleX: .5, transformOrigin: "51.1% 97.6%", duration: .9, ease: "power2.inOut" }, 1.3)
        .from(".flight-hero__leaf--left", { scale: 0, rotation: 48, transformOrigin: "46.4% 53.6%", ease: "back.out(1.3)" }, 1.95)
        .from(".flight-hero__leaf--right", { scale: 0, rotation: -44, transformOrigin: "55.6% 61.2%", ease: "back.out(1.3)" }, 2.05)
        .from(".flight-hero__leaf--top", { scale: 0, rotation: -26, transformOrigin: "51.9% 42.1%", ease: "back.out(1.2)" }, 2.15)
        .fromTo(orbits.current, { reveal: 0 }, { reveal: 1, duration: 2, ease: "power2.inOut" }, 1.7)
        .from(".flight-hero__motes", { autoAlpha: 0, duration: 1.2 }, 2.6);

      // The sea rises once and stays: it is the seam into the next section, so it must not rewind with
      // the rest of the scene and leave a flat edge when you scroll back up to the foot of the hero.
      const sea = gsap.from(".flight-hero__wave path", {
        yPercent: 110, duration: 1.3, stagger: .14, delay: .1, ease: "power3.out", paused: true,
      });

      // Start once the artwork is decoded, so nothing pops in half-loaded; never wait longer than 1.5s.
      let live = true;
      const images = [...section.current.querySelectorAll("img")].map(img => img.decode().catch(() => {}));
      const limit = new Promise(resolve => { setTimeout(resolve, 1500); });
      Promise.race([Promise.all(images), limit]).then(() => {
        if (!live) return;
        sea.play();
        reveal.play();
      });

      // Scrolled away and back: the scene rewinds once the hero is out of sight above, and plays
      // again when about a third of it has come back into view.
      let away = false;
      ScrollTrigger.create({
        trigger: section.current, start: "bottom 35%", end: "bottom top",
        onLeave: () => {
          away = true;
          reveal.pause(0);
        },
        onLeaveBack: () => {
          if (!away) return;
          away = false;
          reveal.restart();
        },
      });

      gsap.to(".flight-hero__copy", {
        y: -44, opacity: .35, ease: "none",
        scrollTrigger: { trigger: section.current, start: 0, end: "bottom top", scrub: .5 },
      });
      return () => { live = false; };
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className="flight-hero" aria-labelledby="flight-title">
      <div className="flight-hero__art" aria-hidden="true">
        <svg className="flight-hero__sun" viewBox="0 0 500 270">
          <defs>
            <linearGradient id="flight-sun" x1="0" x2="1" y1="0" y2="1">
              <stop offset=".3" stopColor="#ffd58f" />
              <stop offset="1" stopColor="#fcdcae" />
            </linearGradient>
          </defs>
          <g><circle cx="75" cy="-209" r="469" fill="#fdeee0" /></g>
          <g><circle cx="20" cy="-280" r="464" fill="#fde2c4" /></g>
          <g><circle cx="-72" cy="-117" r="300" fill="url(#flight-sun)" /></g>
        </svg>
        <div className="flight-hero__scene">
          <img className="flight-hero__map" src={heroMap} alt="" />
          <img className="flight-hero__trees" src={heroTrees} alt="" />
          <span className="flight-hero__glow" />
          <canvas ref={orbitsBack} />
          <img className="flight-hero__book" src={heroBook} alt="" fetchPriority="high" />
          <div className="flight-hero__sprout">
            <img className="flight-hero__stem" src={heroStem} alt="" />
            <img className="flight-hero__leaf--left" src={heroLeafLeft} alt="" />
            <img className="flight-hero__leaf--right" src={heroLeafRight} alt="" />
            <img className="flight-hero__leaf--top" src={heroLeafTop} alt="" />
          </div>
          <canvas ref={orbitsFront} />
          <svg viewBox="0 0 1134 1029">
            <g className="flight-hero__motes">
              {MOTES.map(([x, y, r, delay]) => (
                <circle key={x} cx={x} cy={y} r={r} style={{ animationDelay: `${delay}s` }} />
              ))}
            </g>
          </svg>
        </div>
        <svg ref={wave} className="flight-hero__wave" viewBox="0 780 2000 249">
          <defs>
            <linearGradient id="flight-wave-gold" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fdb95a" />
              <stop offset="1" stopColor="#fdd08a" />
            </linearGradient>
            {/* Ends in the exact navy the programs section starts with. */}
            <linearGradient id="flight-wave-navy" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="820" y2="1015">
              <stop offset="0" stopColor="#2b346d" />
              <stop offset="1" stopColor="#1a2256" />
            </linearGradient>
          </defs>
          <path fill="url(#flight-wave-gold)" d="M0 789C33 795 133 812 200 826C266 839 333 857 400 872C466 887 533 902 600 916C666 929 733 942 800 952C866 961 933 969 1000 975C1066 981 1133 989 1200 988C1266 987 1350 974 1400 969C1450 963 1483 955 1500 953V1030H0Z" />
          <path fill="url(#flight-wave-navy)" d="M0 832C33 835 133 840 200 850C266 859 333 875 400 889C466 902 533 919 600 932C666 945 733 957 800 967C866 976 933 983 1000 987C1066 990 1133 990 1200 988C1266 985 1333 979 1400 970C1466 960 1533 947 1600 931C1666 914 1733 887 1800 869C1866 850 1966 826 2000 818V1030H0Z" />
        </svg>
      </div>

      <div className="flight-hero__copy">
        <h1 id="flight-title" className="flight-hero__logo">
          <picture className="flight-hero__words">
            <source media="(max-width: 38rem)" srcSet={logoWordsMobile} width="750" height="330" />
            <img src={logoWords} width="1500" height="570" fetchPriority="high"
              alt="Samvith Foundation. Transforming lives, building a better tomorrow." />
          </picture>
          {HANDS.map(([side, src, mobileSrc]) => (
            <picture key={side} className={`flight-hero__hand flight-hero__hand--${side}`}>
              <source media="(max-width: 38rem)" srcSet={mobileSrc} width="750" height="330" />
              <img src={src} width="1500" height="570" alt="" />
            </picture>
          ))}
        </h1>
        {/* Live tagline (the image's own is cropped off); the logo's alt text already reads it out. */}
        <HeroTagline />
        <div className="flight-hero__actions">
          <Link to="/donate-now">Support a student <ArrowRight size={18} aria-hidden="true" /></Link>
          <a href="#programs">Explore programs <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
