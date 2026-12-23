import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import GrowingPlant from "./GrowingPlant";
import { gifts, rupees } from "./gifts";
import { revealWords } from "./revealWords";
import "./GiveSection.css";

gsap.registerPlugin(ScrollTrigger);

export default function GiveSection() {
  const section = useRef(null);
  const [chosen, setChosen] = useState(1);
  const [stage, setStage] = useState(-1); // the plant starts growing once it is on screen
  const [coin, setCoin] = useState(0);
  const timers = useRef([]);
  const latest = useRef(chosen);
  const gift = gifts[chosen];

  // A coin drops into the soil, and as it lands the plant grows to match the chosen amount.
  function give(wait = 0) {
    timers.current.forEach(clearTimeout);
    const show = () => setStage(latest.current + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show();
      return;
    }
    timers.current = [
      setTimeout(() => setCoin(count => count + 1), wait),
      setTimeout(show, wait + 600),
    ];
  }

  // First only a seedling with one leaf comes up; a moment later the first gift makes it grow.
  function sprout() {
    setStage(0);
    give(2300);
  }

  function choose(index) {
    latest.current = index;
    setChosen(index);
    give();
  }

  useLayoutEffect(() => {
    const media = gsap.matchMedia(section);
    // The plant sprouts each time it is scrolled to, and goes back to bare soil once it is out of sight below.
    const wake = ScrollTrigger.create({
      trigger: section.current.querySelector(".give__plant"), start: "clamp(top bottom)", end: "top 75%",
      onLeave: () => sprout(),
      onLeaveBack: () => {
        timers.current.forEach(clearTimeout);
        setStage(-1);
      },
    });
    media.add("(prefers-reduced-motion: no-preference)", () => {
      revealWords(section.current.querySelector(".give__head h2"));
      // Each part arrives as it is reached, so nothing plays unseen below the fold on phones.
      ScrollTrigger.batch(".give__head p, .give__option, .give__go", {
        start: "clamp(top bottom+=120)", end: "top 88%",
        onLeave: parts => gsap.to(parts, {
          opacity: 1, y: 0, duration: .8, stagger: .08, ease: "power3.out", clearProps: "all", overwrite: true,
        }),
        // Hidden again once below the screen, ready for the next way down.
        onLeaveBack: parts => gsap.set(parts, { opacity: 0, y: 28, overwrite: true }),
      });
      gsap.set(".give__head p, .give__option, .give__go", { opacity: 0, y: 28 });
    });
    return () => {
      wake.kill();
      timers.current.forEach(clearTimeout);
      media.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once; sprout only touches refs and setters
  }, []);

  return (
    <section ref={section} className="give" aria-labelledby="give-title">
      <div className="give__inner">
        <div className="give__copy">
          <div className="give__head">
            <h2 id="give-title">Donate Education <em>for Students</em></h2>
            <p>
              Every contribution empowers students with future-ready AI skills.
              Your support fuels learning, innovation, and brighter opportunities.
            </p>
          </div>

          <fieldset className="give__options">
            <legend>Choose an amount</legend>
            {gifts.map(({ value, text }, index) => (
              <label key={value} className="give__option">
                <input type="radio" name="gift" value={value} checked={chosen === index} onChange={() => choose(index)} />
                <strong>{rupees(value)}</strong>
                <span>{text}</span>
              </label>
            ))}
          </fieldset>

          <div className="give__go">
            <Link to="/donate-now" state={{ amount: gift.value }}>
              Donate {rupees(gift.value)} <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <p>Small steps create big change. Start your impact today!</p>
          </div>
        </div>

        <GrowingPlant className="give__plant" stage={stage} coin={coin} />
      </div>
    </section>
  );
}
