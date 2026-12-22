import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Compass, GraduationCap, Heart, Sprout } from "lucide-react";
import logo from "../assets/images/samvith-header.png";
import { socials } from "./socials";
import "./Navbar.css";

// `note` and `Icon` only show in the desktop panel; the phone menu lists the labels alone.
const programs = [
  { to: "/wedo", label: "Program overview", note: "Everything we do, in one place", Icon: Compass },
  { to: "/education", label: "Education", note: "Learning and digital skills", Icon: GraduationCap },
  // Hidden for now (bring back the Award icon import with it):
  // { to: "/Scholarship", label: "Scholarships", note: "Support for students", Icon: Award },
];

// Marks the page you are on, inside the desktop link capsule.
const here = <Sprout className="site-nav__here" size={15} aria-hidden="true" />;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const nav = useRef(null);
  const menuButton = useRef(null);
  const firstLink = useRef(null);
  const programsButton = useRef(null);
  const { pathname, key } = useLocation();
  const inPrograms = programs.some(({ to }) => to.toLowerCase() === pathname.toLowerCase());

  function closeMenus() {
    setProgramsOpen(null);
    setMenuOpen(false);
  }

  useEffect(closeMenus, [key]);

  // The phone menu covers the screen, so the page behind it must not scroll.
  useEffect(() => {
    document.documentElement.classList.toggle("nav-open", menuOpen);
    return () => document.documentElement.classList.remove("nav-open");
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 68rem)");
    desktop.addEventListener("change", closeMenus);
    function outside(event) {
      if (!nav.current.contains(event.target)) closeMenus();
    }
    document.addEventListener("pointerdown", outside);
    // The bar sits flush with the page at the top and lifts off it once you scroll.
    const lift = () => setScrolled(window.scrollY > 8);
    lift();
    window.addEventListener("scroll", lift, { passive: true });
    return () => {
      desktop.removeEventListener("change", closeMenus);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", lift);
    };
  }, []);

  function escape(event) {
    if (event.key !== "Escape") return;
    if (programsOpen) {
      setProgramsOpen(null);
      programsButton.current.focus();
    } else if (menuOpen) {
      setMenuOpen(false);
      menuButton.current.focus();
    }
  }

  return (
    <nav className="site-nav" aria-label="Main navigation" ref={nav} data-scrolled={scrolled}
      onKeyDown={escape} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
      }}>
      <div className="site-nav__inner">
        <NavLink className="site-nav__brand" to="/" aria-label="Samvith Foundation home" onClick={closeMenus}>
          <img src={logo} width="400" height="154" alt="Samvith Foundation" />
        </NavLink>

        <ul className="site-nav__links" id="main-navigation-links" data-open={menuOpen} data-lenis-prevent>
          <li><NavLink ref={firstLink} end to="/" onClick={closeMenus}>{here}Home</NavLink></li>
          <li><NavLink to="/about" onClick={closeMenus}>{here}About us</NavLink></li>
          <li className="site-nav__programs"
            onPointerEnter={event => {
              if (event.pointerType === "mouse" && window.matchMedia("(min-width: 68rem)").matches) {
                setProgramsOpen(current => current || "hover");
              }
            }}
            onPointerLeave={() => setProgramsOpen(current => current === "hover" ? null : current)}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setProgramsOpen(null);
            }}>
            <button type="button" ref={programsButton} aria-expanded={Boolean(programsOpen)}
              aria-controls="main-programs" data-active={inPrograms}
              onClick={() => setProgramsOpen(current => current === "click" ? null : "click")}>
              {here}What we do <ChevronDown size={15} aria-hidden="true" />
            </button>
            <ul id="main-programs" className="site-nav__dropdown" hidden={!programsOpen}>
              {programs.map(({ to, label, note, Icon }) => (
                <li key={to}>
                  <NavLink to={to} onClick={closeMenus}>
                    <span className="site-nav__program-icon"><Icon size={18} aria-hidden="true" /></span>
                    <span className="site-nav__program-text">{label}<small>{note}</small></span>
                    <ArrowUpRight className="site-nav__program-go" size={16} aria-hidden="true" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </li>
          <li><NavLink to="/news-blogs" onClick={closeMenus}>{here}News &amp; blogs</NavLink></li>
          <li><NavLink to="/contact" onClick={closeMenus}>{here}Contact us</NavLink></li>
          <li className="site-nav__volunteer"><NavLink to="/Volunteer" onClick={closeMenus}>
            Volunteer <ArrowUpRight size={15} aria-hidden="true" />
          </NavLink></li>
          {/* Phones: the social links are here too, as well as in the floating dock. */}
          <li className="site-nav__social">
            <span>Follow us</span>
            <div>
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          </li>
        </ul>

        <div className="site-nav__actions">
          {/* Desktop only: on phones Volunteer lives in the menu list above. */}
          <NavLink to="/Volunteer" className="site-nav__join" onClick={closeMenus}>
            Volunteer <ArrowUpRight size={15} aria-hidden="true" />
          </NavLink>
          <NavLink to="/donate-now" className="site-nav__donate" onClick={closeMenus}>
            <Heart size={16} aria-hidden="true" /> Donate
          </NavLink>
          <button type="button" className="site-nav__toggle" ref={menuButton}
            aria-expanded={menuOpen} aria-controls="main-navigation-links"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={event => {
              setMenuOpen(!menuOpen);
              setProgramsOpen(null);
              if (!menuOpen && event.detail === 0) requestAnimationFrame(() => firstLink.current?.focus());
            }}>
            <span className="site-nav__bars" aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </div>
    </nav>
  );
}
