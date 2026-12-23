// The gallery's photos, in display order: file name, shape (width ÷ height) and description.
// To add one, put name.webp and name-small.webp (about 560px tall) in assets/images/gallery and list it here.
const files = import.meta.glob("../assets/images/gallery/*.webp", { eager: true, import: "default", query: "?url" });
const url = name => files[`../assets/images/gallery/${name}.webp`];

const work = [
  ["classroom-session", 1.333, "Students listening to a session in their classroom"],
  ["school-hall", 2.003, "Children seated in a school hall during a visit"],
  ["campus-group", 1.5, "Students and staff gathered in a college hall"],
  ["classroom-visit", 1.329, "School children together in their classroom"],
  ["classroom-tall", .81, "Students at their desks in a classroom"],
  ["college-group", 1.969, "A large group of college students in a hall"],
  ["team", 1.333, "A group photo at an indoor gathering"],
  ["school-courtyard", 1.333, "A school building and its courtyard"],
  ["ai-campus", .737, "An AI Enabled Campus banner"],
];
const news = [
  ["news-suddi", 1.495, "AI Card announcement in Suddi Bidugade"],
  ["news-city", 1.035, "City Hilights: AI Card to brighten the future of students"],
  ["news-praja", 1.183, "AI Card article in Praja Pragati"],
];
const goals = [
  ["books", .667, "School books and pencils for children"],
  ["happy-students", 1.5, "Cheerful students with their school bags"],
  ["family-laptop", 1.558, "A girl learning on a laptop with her family"],
  ["classmates", 1.5, "Smiling classmates outside their school"],
  ["girls-tablet", 1.558, "Two girls learning on a tablet under a tree"],
  ["campus-banner", 1.5, "Students holding an AI Enabled Campus banner"],
];
// Taken out of the gallery, but still used as illustrations on other pages (Education, Scholarship).
const elsewhere = [
  ["coding", 1, "A coding class"],
  ["science-club", 1, "Children exploring science in a library"],
  ["scholarship-desk", 1, "Students asking about scholarships"],
  ["scholarship-fair", 1, "A scholarship information fair"],
];

export const groups = [
  { id: "all", label: "All" },
  { id: "work", label: "In schools and colleges" },
  { id: "news", label: "In the news" },
  { id: "goals", label: "What we’re working towards" },
];

const entry = group => ([name, ratio, text]) => ({ name, ratio, text, group, full: url(name), small: url(`${name}-small`) });
export const photos = Object.entries({ work, news, goals }).flatMap(([group, list]) => list.map(entry(group)));
export const illustrations = elsewhere.map(entry("elsewhere"));

// The two rows on the home page: real photos and press only.
const pick = names => names.map(name => photos.find(photo => photo.name === name));
export const homeRows = [
  pick(["school-hall", "classroom-tall", "campus-group", "news-city", "classroom-visit", "ai-campus"]),
  pick(["college-group", "school-courtyard", "news-suddi", "team", "classroom-session", "news-praja"]),
];

// Breaks the photos into rows that all end on the same edge, keeping every photo's own shape and
// choosing the breaks that leave each row closest to the wanted height.
export function justify(list, width, target, gap) {
  const best = [{ cost: 0 }];
  for (let end = 1; end <= list.length; end += 1) {
    best[end] = { cost: Infinity };
    let shape = 0;
    for (let start = end - 1; start >= 0; start -= 1) {
      shape += list[start].ratio;
      const natural = (width - gap * (end - start - 1)) / shape;
      // A filter with very few photos would blow them up, so such a row stays at a sensible height.
      const height = Math.min(natural, target * 1.7);
      const cost = best[start].cost + (natural / target - 1) ** 2 + (natural > height ? 2 : 0);
      if (cost < best[end].cost) best[end] = { cost, start, height };
      if (natural < target * .4) break;
    }
  }
  const rows = [];
  for (let end = list.length; end > 0; end = best[end].start) rows.unshift([best[end].start, end, best[end].height]);

  const boxes = [];
  let y = 0;
  rows.forEach(([start, end, height]) => {
    let x = 0;
    for (let i = start; i < end; i += 1) {
      const w = list[i].ratio * height;
      boxes.push({ x, y, w, h: height, column: i - start });
      x += w + gap;
    }
    y += height + gap;
  });
  return { boxes, height: Math.max(y - gap, 0) };
}
