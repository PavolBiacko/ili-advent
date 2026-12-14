// Fills {placeholders} in a translated string, e.g.
// interpolate("Day {n}", { n: 7 }) -> "Day 7"
export function interpolate(str, vars = {}) {
  return String(str).replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match));
}
