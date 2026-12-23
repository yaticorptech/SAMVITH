/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { groups } from "./gallery";
import "./PhotoViewer.css";

// Full-screen photos with arrows, arrow keys and swipe. `index` is the open photo in `list`, or null when closed.
export default function PhotoViewer({ list, index, onChange }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const isOpen = index !== null;

  useEffect(() => {
    if (isOpen && !dialog.current.open) dialog.current.showModal();
  }, [isOpen]);

  const move = by => onChange((index + by + list.length) % list.length);

  function onKeyDown({ key }) {
    if (key === "ArrowRight") move(1);
    if (key === "ArrowLeft") move(-1);
  }
  function onTouchEnd({ changedTouches: [end] }) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const across = end.clientX - start.x;
    if (Math.abs(across) > 45 && Math.abs(across) > Math.abs(end.clientY - start.y) * 1.5) move(across < 0 ? 1 : -1);
  }

  const photo = index === null ? null : list[index];

  return (
    <dialog ref={dialog} className="viewer" aria-label="Photo viewer" data-lenis-prevent
      onClose={() => onChange(null)} onKeyDown={onKeyDown}
      onClick={({ target }) => { if (!target.closest("button, img, figcaption")) dialog.current.close(); }}
      onTouchStart={({ touches }) => { touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null; }}
      onTouchEnd={onTouchEnd}>
      {photo && (
        <>
          <figure>
            <img key={photo.name} src={photo.full} alt={photo.text}
              style={{ aspectRatio: photo.ratio, "--ratio": photo.ratio, backgroundImage: `url("${photo.small}")` }} />
            <figcaption aria-live="polite">
              <strong>{photo.text}</strong>
              <span>{groups.find(({ id }) => id === photo.group).label}, {index + 1} of {list.length}</span>
            </figcaption>
          </figure>
          <button type="button" className="viewer__close" onClick={() => dialog.current.close()} aria-label="Close"><X aria-hidden="true" /></button>
          <button type="button" className="viewer__prev" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="viewer__next" onClick={() => move(1)} aria-label="Next photo"><ChevronRight aria-hidden="true" /></button>
        </>
      )}
    </dialog>
  );
}
