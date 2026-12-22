import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { homeRows, photos } from "./gallery";
import { replay, revealWords } from "./revealWords";
import "./GallerySection.css";

gsap.registerPlugin(ScrollTrigger);

// Which photo of a carousel row sits nearest its middle.
function nearestTile(row) {
  const middle = row.scrollLeft + row.clientWidth / 2;
  const distances = [...row.children].map(tile => Math.abs(tile.offsetLeft + tile.offsetWidth / 2 - middle));
  return distances.indexOf(Math.min(...distances));
}

// How far each row has been moved sideways by hand, on top of the slide the page scroll gives it.
const moved = new WeakMap();

// Moves a row sideways by `by` pixels and keeps its two ends from coming away from the screen edges.
// Called with no amount, it only re-checks those ends (the scroll-driven slide has changed).
function shift(row, by = 0) {
  const slide = gsap.getProperty(row, "x");
  const least = Math.min(0, row.parentElement.clientWidth - row.offsetWidth) - slide;
  const offset = gsap.utils.clamp(least, -slide, (moved.get(row) || 0) + by);
  moved.set(row, offset);
  row.style.translate = offset ? `${offset}px 0` : "";
}

export default function GallerySection() {
  const section = useRef(null);

  // Phone carousel (the second row): which photo sits nearest the middle as it is swiped.
  const [slide, setSlide] = useState(0);
  const carousel = useRef(null);
  function track({ currentTarget: row }) {
    setSlide(nearestTile(row));
  }

  // On phones the carousel also moves on by itself every few seconds, looping back to the start.
  // It waits while it is off screen, and for a few seconds after a touch so a swipe is never fought.
  useEffect(() => {
    const row = carousel.current;
    const phone = window.matchMedia("(max-width: 39.99rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    let resumeAt = 0;
    const advance = () => {
      if (!phone.matches || still.matches || !onScreen || Date.now() < resumeAt) return;
      const next = row.children[(nearestTile(row) + 1) % row.children.length];
      row.scrollTo({ left: next.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: "smooth" });
    };
    const hold = () => { resumeAt = Date.now() + 6000; };
    const timer = setInterval(advance, 3200);
    const watch = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: .5 });
    watch.observe(row);
    row.addEventListener("touchstart", hold, { passive: true });
    row.addEventListener("touchmove", hold, { passive: true });
    row.addEventListener("pointerdown", hold);
    return () => {
      clearInterval(timer);
      watch.disconnect();
      row.removeEventListener("touchstart", hold);
      row.removeEventListener("touchmove", hold);
      row.removeEventListener("pointerdown", hold);
    };
  }, []);

  // Tablets and desktop: besides sliding with the page, each row can be moved by hand, by dragging
  // with the mouse, swiping, or a sideways trackpad or shift-wheel scroll. A plain click still opens the gallery.
  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add("(min-width: 40rem)", () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const strip = section.current.querySelector(".reel__strip");
      const noGhost = event => event.preventDefault(); // no browser drag image of the photo or link
      strip.addEventListener("dragstart", noGhost);
      // The click that ends a drag must not open the gallery, wherever the pointer was let go.
      let dragged = false;
      const click = event => {
        if (!dragged) return;
        dragged = false;
        event.preventDefault();
        event.stopPropagation();
      };
      strip.addEventListener("click", click, true);

      const rows = gsap.utils.toArray(".reel__row");
      const undo = rows.map(row => {
        let held = false;
        let dragging = false;
        let from = 0;
        let last = 0;
        let lastTime = 0;
        let speed = 0; // pixels per millisecond
        let glide;

        const down = event => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          glide?.kill();
          held = true;
          dragging = dragged = false;
          from = last = event.clientX;
          lastTime = event.timeStamp;
          speed = 0;
        };
        const move = event => {
          if (!held) return;
          if (event.pointerType === "mouse" && !event.buttons) { held = false; return; }
          if (!dragging) {
            if (Math.abs(event.clientX - from) < 6) return; // still a click
            dragging = dragged = true;
            row.setPointerCapture(event.pointerId);
            strip.dataset.dragging = "";
          }
          const step = event.clientX - last;
          speed = .7 * (step / Math.max(event.timeStamp - lastTime, 1)) + .3 * speed;
          shift(row, step);
          last = event.clientX;
          lastTime = event.timeStamp;
        };
        const up = event => {
          if (!held) return;
          held = false;
          delete strip.dataset.dragging;
          if (!dragging || still || event.type === "pointercancel" || Math.abs(speed) < .05) return;
          // Let go while moving: the row coasts a little further and settles.
          const coast = { by: 0 };
          let done = 0;
          glide = gsap.to(coast, {
            by: speed * 320, duration: .9, ease: "power3.out",
            onUpdate: () => {
              shift(row, coast.by - done);
              done = coast.by;
            },
          });
        };
        const wheel = event => {
          const sideways = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
          if (!sideways || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
          event.preventDefault(); // not a "back" swipe, and not for the page's smooth scroll either
          event.stopPropagation();
          glide?.kill();
          shift(row, -sideways);
        };

        row.addEventListener("pointerdown", down);
        row.addEventListener("pointermove", move);
        row.addEventListener("pointerup", up);
        row.addEventListener("pointercancel", up);
        row.addEventListener("wheel", wheel, { passive: false });
        return () => {
          glide?.kill();
          row.removeEventListener("pointerdown", down);
          row.removeEventListener("pointermove", move);
          row.removeEventListener("pointerup", up);
          row.removeEventListener("pointercancel", up);
          row.removeEventListener("wheel", wheel);
          moved.delete(row);
          row.style.translate = "";
        };
      });
      const resize = () => rows.forEach(row => moved.get(row) && shift(row));
      window.addEventListener("resize", resize);
      return () => {
        strip.removeEventListener("dragstart", noGhost);
        strip.removeEventListener("click", click, true);
        delete strip.dataset.dragging;
        window.removeEventListener("resize", resize);
        undo.forEach(revert => revert());
      };
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    media.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 40rem)" }, ({ conditions }) => {
      if (!conditions.motion) return;
      revealWords(section.current.querySelector("h2"));
      const strip = section.current.querySelector(".reel__strip");
      if (!conditions.wide) {
        // Phones show a mosaic instead of sliding rows: its tiles open one after another.
        gsap.from(".reel__row:first-child > span", {
          clipPath: "inset(100% 0% 0% 0% round .9rem)", duration: 1, stagger: .1, ease: "power3.inOut", clearProps: "clipPath",
          scrollTrigger: replay(strip, "top 85%"),
        });
        // The carousel beneath it glides in from the side it swipes towards.
        gsap.from(".reel__row:nth-child(2) > span", {
          autoAlpha: 0, x: 60, duration: .8, stagger: .08, ease: "power3.out", clearProps: "all",
          scrollTrigger: replay(".reel__row:nth-child(2)", "top 92%"),
        });
        return;
      }
      gsap.utils.toArray(".reel__row").forEach((row, index) => {
        // The rows slide past each other as the page scrolls.
        const room = () => -Math.min(row.scrollWidth - strip.clientWidth, strip.clientWidth * .4);
        gsap.fromTo(row, { x: index ? room : 0 }, {
          x: index ? 0 : room, ease: "none",
          scrollTrigger: { trigger: strip, start: "top bottom", end: "bottom top", scrub: .6, invalidateOnRefresh: true },
          onUpdate: () => { if (moved.get(row)) shift(row); }, // a hand-moved row stays inside the screen edges
        });
        gsap.from(row.children, {
          clipPath: "inset(100% 0% 0% 0% round .5rem)", duration: 1.1, stagger: .09, ease: "power3.inOut", clearProps: "clipPath",
          scrollTrigger: replay(row, "top 90%"),
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className="reel" aria-labelledby="reel-title">
      <div className="reel__head">
        <h2 id="reel-title">Samvith <em>in pictures</em></h2>
        <Link to="/gallery">See all {photos.length} photos <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
      {/* Also a way in for mouse and touch; keyboards and screen readers use the link above. */}
      <Link to="/gallery" className="reel__strip" tabIndex={-1} aria-hidden="true">
        {homeRows.map((row, rowIndex) => (
          <span key={row[0].name} className="reel__row" ref={rowIndex === 1 ? carousel : undefined}
            onScroll={rowIndex === 1 ? track : undefined}>
            {row.map(({ name, small, ratio }, index) => (
              <span key={name} style={{ "--ratio": ratio }}>
                <img src={small} alt="" loading="lazy" decoding="async" />
                {/* Phone mosaic only: the last tile says how many more photos there are. */}
                {rowIndex === 0 && index === row.length - 1 && (
                  <b className="reel__more">+{photos.length - row.length}<small>more photos</small></b>
                )}
              </span>
            ))}
          </span>
        ))}
      </Link>
      {/* Phone carousel position; decorative, the photos are reached through the gallery link. */}
      <div className="reel__dots" aria-hidden="true">
        {homeRows[1].map(({ name }, index) => <i key={name} data-on={index === slide} />)}
      </div>
    </section>
  );
}
