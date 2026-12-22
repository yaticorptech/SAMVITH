// src/components/SocialMediaBar.jsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { socials } from "./socials";
import "./Socialmediabar.css";

// Pages built around one form: nothing floats beside it.
const FORM_PAGES = ["/donate-now", "/volunteer"];

const SocialMediaBar = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const hidden = FORM_PAGES.includes(pathname.toLowerCase().replace(/\/+$/, ""));

  // On phones the dock stays off the home hero and appears once the hero scrolls away.
  const [overHero, setOverHero] = useState(isHome);
  useEffect(() => {
    const hero = isHome && document.querySelector(".flight-hero");
    if (!hero) {
      setOverHero(false);
      return;
    }
    setOverHero(true);
    const watcher = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting));
    watcher.observe(hero);
    return () => watcher.disconnect();
  }, [isHome]);

  // Everywhere, it leaves when the footer arrives with the same links.
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting));
    watcher.observe(document.querySelector(".site-foot"));
    return () => watcher.disconnect();
  }, []);

  if (hidden) return null;

  return (
    <nav className="social-dock" data-hero={overHero} data-footer={atFooter} aria-label="Samvith Foundation on social media">
      <ul>
        {socials.map(({ href, label, Icon }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <Icon size={17} aria-hidden="true" />
              <span aria-hidden="true">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default SocialMediaBar;
