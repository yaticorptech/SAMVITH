import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Scroll settings for a reveal that plays when `trigger` reaches `start`, rewinds once the trigger has
// dropped out of sight below the screen, and so plays again on the next way down the page. The rewind
// point is clamped to the top of the page, so parts just under the first screen rewind there too.
export function replay(trigger, start, more = {}) {
  // Something already in place on the first screen has no scrolling to wait for: it plays once, straight away.
  const element = gsap.utils.toArray(trigger)[0];
  const top = element.getBoundingClientRect().top + window.scrollY;
  if (top <= window.innerHeight * (parseFloat(start.split(" ")[1]) / 100)) {
    return { trigger, start, once: true, onEnter: more.onLeave };
  }
  return {
    trigger, start: "clamp(top bottom+=120)", end: start, toggleActions: "none play none reset", ...more,
    // Zooming out or enlarging the window can bring it onto the first screen later; then it plays at once too.
    onRefresh: self => {
      if (self.end > self.start || !self.animation || self.animation.progress() > 0) return;
      self.animation.play();
      more.onLeave?.();
    },
  };
}

// A heading rises into place word by word when it scrolls into view. Call it inside gsap.matchMedia,
// which also puts the original text back on cleanup.
export function revealWords(heading) {
  const { words } = new SplitText(heading, { type: "words" });
  return gsap.from(words, {
    autoAlpha: 0, yPercent: 70, rotation: 3, transformOrigin: "0% 100%",
    duration: .9, stagger: .07, ease: "power3.out",
    scrollTrigger: replay(heading, "top 86%"),
  });
}
