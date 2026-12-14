// The gift parts ("blocks") a day can contain, and how their data is
// cleaned before saving. Safe to import on the server and in the browser.
//
// To add a new kind of gift part:
//   1. Add an entry to BLOCK_SCHEMAS below (how to create + clean its data).
//   2. Create components/blocks/<Name>Block.jsx with a View and an Editor.
//   3. Register it in components/blocks/index.js.
//   4. Add its name to blocks.<type> in every file in i18n/translations/.
// Nothing else needs to change: the admin "Add" buttons, saving, the gift
// popup and the preview all pick it up automatically.

export const LANGS = ["tr", "en", "sk"];

const MAX_TEXT = 5000;

function cleanString(value, max = MAX_TEXT) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

/** A text in all three languages: { tr, en, sk }. */
export function cleanTranslated(value, max = MAX_TEXT) {
  const out = {};
  for (const l of LANGS) out[l] = cleanString(value?.[l], max);
  return out;
}

export function emptyTranslated() {
  return { tr: "", en: "", sk: "" };
}

/** Picks the text in `lang`, falling back to any language that has text. */
export function pickTranslated(value, lang) {
  if (!value) return "";
  if (value[lang]?.trim()) return value[lang];
  for (const l of LANGS) if (value[l]?.trim()) return value[l];
  return "";
}

// Photos live under photos/<day>/... so the server can tell which day a
// photo belongs to and refuse it while that day is still locked.
export function isPhotoPathForDay(path, day) {
  return typeof path === "string" && new RegExp("^photos/" + day + "/[\\w.-]+$").test(path);
}

export const BLOCK_SCHEMAS = {
  text: {
    create: () => ({ text: emptyTranslated() }),
    clean: (b) => ({ text: cleanTranslated(b.text) }),
    isEmpty: (b) => LANGS.every((l) => !b.text?.[l]?.trim()),
  },
  photo: {
    create: () => ({ path: "", caption: emptyTranslated() }),
    clean: (b, day) => ({
      path: isPhotoPathForDay(b.path, day) ? b.path : "",
      caption: cleanTranslated(b.caption, 500),
    }),
    isEmpty: (b) => !b.path,
  },
  song: {
    create: () => ({ track: null }),
    clean: (b) => {
      const t = b.track;
      if (!t || !Number.isInteger(t.id)) return { track: null };
      return {
        track: {
          id: t.id,
          title: cleanString(t.title, 200),
          artist: cleanString(t.artist, 200),
          album: cleanString(t.album, 200),
          cover: /^https:\/\/[\w.-]*dzcdn\.net\//.test(t.cover || "") ? t.cover : "",
          link: /^https:\/\/www\.deezer\.com\//.test(t.link || "") ? t.link : "",
        },
      };
    },
    isEmpty: (b) => !b.track,
  },
};

export const BLOCK_TYPES = Object.keys(BLOCK_SCHEMAS);

const MAX_BLOCKS = 12;

export function newBlock(type) {
  return { id: randomId(), type, ...BLOCK_SCHEMAS[type].create() };
}

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

/** Validates a whole day sent from the admin view. Unknown parts are dropped. */
export function cleanDay(raw, day) {
  const blocks = Array.isArray(raw?.blocks) ? raw.blocks : [];
  const cleaned = [];
  for (const b of blocks.slice(0, MAX_BLOCKS)) {
    const schema = BLOCK_SCHEMAS[b?.type];
    if (!schema) continue;
    const id = typeof b.id === "string" && /^[\w-]{1,20}$/.test(b.id) ? b.id : randomId();
    cleaned.push({ id, type: b.type, ...schema.clean(b, day) });
  }
  return { blocks: cleaned };
}

/** Parts that actually have something in them (used for the gift popup). */
export function filledBlocks(dayData) {
  return (dayData?.blocks || []).filter((b) => {
    const schema = BLOCK_SCHEMAS[b.type];
    return schema && !schema.isEmpty(b);
  });
}

/** Every photo path a day refers to. */
export function photoPaths(dayData) {
  return (dayData?.blocks || []).filter((b) => b.type === "photo" && b.path).map((b) => b.path);
}
