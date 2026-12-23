import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { justify, photos } from "../components/gallery";
import PhotoViewer from "../components/PhotoViewer";
import { BackArrow } from "../components/PageBack";
import "./Gallery.css";

export default function Gallery() {
  const wall = useRef(null);
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(null); // position in `photos` of the photo being viewed

  const { boxes, height } = useMemo(() => {
    const gap = width < 600 ? 8 : 14;
    const target = Math.max(155, Math.min(width * .27, 290));
    return width ? justify(photos, width, target, gap) : { boxes: [], height: 0 };
  }, [width]);

  useLayoutEffect(() => {
    const measure = () => setWidth(wall.current.clientWidth);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(wall.current);
    return () => resize.disconnect();
  }, []);

  // Each photo opens up as it scrolls into view, and closes again once it is out of sight below,
  // so it opens afresh on the next way down.
  useEffect(() => {
    const watch = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) target.dataset.seen = "";
    }), { rootMargin: "0px 0px -8% 0px" });
    const close = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, boundingClientRect, target }) => {
      if (!isIntersecting && boundingClientRect.top > 0) delete target.dataset.seen;
    }));
    wall.current.querySelectorAll("li").forEach(tile => {
      watch.observe(tile);
      close.observe(tile);
    });
    return () => {
      watch.disconnect();
      close.disconnect();
    };
  }, [boxes]);

  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="gallery__inner">
        <div className="gallery__head">
          <BackArrow />
          <h1 id="gallery-title">Gallery</h1>
        </div>

        <ul ref={wall} className="gallery__wall" style={{ height }}>
          {boxes.map(({ x, y, w, h, column }, index) => {
            const { name, small, text } = photos[index];
            return (
              <li key={name} style={{ width: w, height: h, transform: `translate(${x}px, ${y}px)`, "--column": column }}>
                <button type="button" onClick={() => setOpen(index)} aria-label={`View photo: ${text}`}>
                  <img src={small} alt="" loading="lazy" decoding="async" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <PhotoViewer list={photos} index={open} onChange={setOpen} />
    </section>
  );
}
