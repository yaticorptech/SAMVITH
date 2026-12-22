// src/components/Footer.jsx
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Heart, Mail, Phone } from "lucide-react";
import { socials } from "./socials";
import foundationLogo from "../assets/images/samvith-header.png"; // the navbar's logo
import yaticorpLogo from "../assets/images/yaticorp-logo.png";
import "./Footer.css";

const explore = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About us" },
  { to: "/gallery", label: "Gallery" },
  { to: "/news-blogs", label: "News & blogs" },
  { to: "/contact", label: "Contact us" },
];

const programs = [
  { to: "/wedo", label: "Program overview" },
  { to: "/education", label: "Education" },
  // { to: "/Scholarship", label: "Scholarships" }, // page hidden for now
  { to: "/Volunteer", label: "Volunteer" },
];

function LinkList({ id, title, links }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="site-foot__heading">{title}</h2>
      <ul className="site-foot__list">
        {links.map(({ to, label }) => (
          <li key={to}><Link to={to}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  // The back-to-top button floats in only once the footer scrolls into view.
  const footer = useRef(null);
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting));
    watcher.observe(footer.current);
    return () => watcher.disconnect();
  }, []);

  // The footer rises in piece by piece the first time it is reached, on any page.
  useLayoutEffect(() => {
    const media = gsap.matchMedia(footer);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const watchers = [".site-foot__brand > *", ".site-foot__links > *, .site-foot__contact", ".site-foot__base > *"].map(parts => {
        const rise = gsap.from(parts, {
          opacity: 0, y: 30, duration: .9, stagger: .1, ease: "power3.out", clearProps: "all", paused: true,
        });
        const first = footer.current.querySelector(parts.split(" ")[0]);
        const watcher = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) rise.play();
        }, { rootMargin: "0px 0px -6% 0px" });
        // Rewound once it is out of sight below, so it rises again on the next visit.
        const rewind = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) rise.pause(0);
        }, { rootMargin: "0px 0px 60px 0px" });
        watcher.observe(first);
        rewind.observe(first);
        return [watcher, rewind];
      });
      return () => watchers.flat().forEach(watcher => watcher.disconnect());
    });
    return () => media.revert();
  }, []);

  function scrollToTop() {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }

  return (
    <>
    <footer ref={footer} className="site-foot">
      <div className="site-foot__sky" aria-hidden="true"><i /><i /></div>

      <div className="site-foot__inner">
        <div className="site-foot__top">
          <div className="site-foot__brand">
            <Link to="/" className="site-foot__logo" aria-label="Samvith Foundation home">
              <img src={foundationLogo} alt="Samvith Foundation" width="400" height="154" loading="lazy" decoding="async" />
            </Link>
            <div className="site-foot__actions">
              <Link to="/donate-now">
                <Heart size={16} aria-hidden="true" /> Donate now
              </Link>
              <Link to="/Volunteer">
                Volunteer <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="site-foot__links">
            <LinkList id="foot-explore" title="Explore" links={explore} />
            <LinkList id="foot-programs" title="What we do" links={programs} />
          </div>

          <div className="site-foot__contact">
            <h2 className="site-foot__heading">Talk to us</h2>
            <ul className="site-foot__list">
              <li>
                <a href="mailto:contact@samvithfoundation.com">
                  <Mail size={17} aria-hidden="true" /> contact@samvithfoundation.com
                </a>
              </li>
              <li>
                <a href="tel:+918951355158">
                  <Phone size={17} aria-hidden="true" /> +91 89513 55158
                </a>
              </li>
            </ul>
            <ul className="site-foot__social" aria-label="Samvith Foundation on social media">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                    <Icon size={17} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-foot__base">
          <p>Copyright © {new Date().getFullYear()} Samvith Foundation. <span>All rights reserved.</span></p>

          <a className="site-foot__dev" href="https://www.yaticorp.com" target="_blank" rel="noopener noreferrer"
            aria-label="Developed by YatiCorp (opens in a new tab)">
            <span>Developed by</span>
            <span className="site-foot__dev-mark">
              <img src={yaticorpLogo} alt="" width="240" height="33" loading="lazy" decoding="async" />
            </span>
          </a>
        </div>
      </div>
    </footer>

    <button type="button" className="foot-top" data-show={atEnd} onClick={scrollToTop}
      aria-label="Back to top" title="Back to top">
      <ArrowUp size={18} aria-hidden="true" />
    </button>
    </>
  );
}
