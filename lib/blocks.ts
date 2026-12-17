// The gift parts ("blocks") a day can contain, and how their data is
// cleaned before saving. Safe to import on the server and in the browser.
//
// To add a new kind of gift part:
//   1. Add its type to the Block union and an entry to BLOCK_SCHEMAS below.
//   2. Create components/blocks/<Name>Block.tsx with a View and an Editor.
//   3. Register it in components/blocks/index.ts.
//   4. Add its name to blocks.<type> in every file in i18n/translations/.
// TypeScript will point at every place you missed.

export const LANGS = ["tr", "en", "sk"] as const;
export type Lang = (typeof LANGS)[number];

/** A text in all three languages. */
export type Translated = Record<Lang, string>;

export interface SongTrack {
  id: number;
  title: string;
  artist: string;
  album: string;
  cover: string;
  link: string;
}

export type TextBlock = { id: string; type: "text"; text: Translated };
export type PhotoBlock = { id: string; type: "photo"; path: string; caption: Translated };
export type VideoBlock = { id: string; type: "video"; path: string; caption: Translated };
export type SongBlock = { id: string; type: "song"; track: SongTrack | null };

export const COUPON_COLORS = ["red", "gold", "green", "plum", "rose"] as const;
export type CouponColor = (typeof COUPON_COLORS)[number];
export type CouponBlock = {
  id: string;
  type: "coupon";
  title: Translated;
  note: Translated;
  icon: string;
  color: CouponColor;
};

export type Block = TextBlock | PhotoBlock | VideoBlock | SongBlock | CouponBlock;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;
/** A block's own data, without id and type. */
type BlockData<T extends BlockType> = Omit<BlockOf<T>, "id" | "type">;

export interface DayData {
  blocks: Block[];
  /** Only when a gift is opened: ids of its coupons Ili already has. */
  collected?: string[];
}

const MAX_TEXT = 5000;

function cleanString(value: unknown, max = MAX_TEXT): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function cleanTranslated(value: unknown, max = MAX_TEXT): Translated {
  const v = (value ?? {}) as Partial<Record<Lang, unknown>>;
  return { tr: cleanString(v.tr, max), en: cleanString(v.en, max), sk: cleanString(v.sk, max) };
}

export function emptyTranslated(): Translated {
  return { tr: "", en: "", sk: "" };
}

/** Picks the text in `lang`, falling back to any language that has text. */
export function pickTranslated(value: Translated | undefined, lang: Lang): string {
  if (!value) return "";
  if (value[lang]?.trim()) return value[lang];
  for (const l of LANGS) if (value[l]?.trim()) return value[l];
  return "";
}

// Photos live under photos/<day>/... and videos under videos/<day>/... so
// the server can tell which day a file belongs to and refuse it while that
// day is still locked.
export function isMediaPathForDay(folder: "photos" | "videos", path: unknown, day: number): path is string {
  return typeof path === "string" && new RegExp("^" + folder + "/" + day + "/[\\w.-]+$").test(path);
}

/** Video types that can be uploaded, with their file endings. */
export const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
export const MAX_VIDEO_MB = 200;

// Incoming data is untrusted, so `clean` takes a loose record.
type Raw = Record<string, unknown>;

/** Keys of a block's data that hold a text in all three languages. */
type TranslatedKey<T extends BlockType> = {
  [K in keyof BlockData<T>]: BlockData<T>[K] extends Translated ? K : never;
}[keyof BlockData<T>];

interface BlockSchema<T extends BlockType> {
  create: () => BlockData<T>;
  /**
   * Its texts kept in all three languages. A required one must be written;
   * any one that is written must be there in every language (the admin
   * view translates missing ones when saving).
   */
  translated: { key: TranslatedKey<T>; required: boolean }[];
  clean: (raw: Raw, day: number) => BlockData<T>;
  isEmpty: (block: BlockOf<T>) => boolean;
}

export const BLOCK_SCHEMAS: { [T in BlockType]: BlockSchema<T> } = {
  text: {
    create: () => ({ text: emptyTranslated() }),
    translated: [{ key: "text", required: true }],
    clean: (b) => ({ text: cleanTranslated(b.text) }),
    isEmpty: (b) => LANGS.every((l) => !b.text[l]?.trim()),
  },
  photo: {
    create: () => ({ path: "", caption: emptyTranslated() }),
    translated: [{ key: "caption", required: false }],
    clean: (b, day) => ({
      path: isMediaPathForDay("photos", b.path, day) ? b.path : "",
      caption: cleanTranslated(b.caption, 500),
    }),
    isEmpty: (b) => !b.path,
  },
  video: {
    create: () => ({ path: "", caption: emptyTranslated() }),
    translated: [{ key: "caption", required: false }],
    clean: (b, day) => ({
      path: isMediaPathForDay("videos", b.path, day) ? b.path : "",
      caption: cleanTranslated(b.caption, 500),
    }),
    isEmpty: (b) => !b.path,
  },
  song: {
    create: () => ({ track: null }),
    translated: [],
    clean: (b) => {
      const t = b.track as Partial<Record<keyof SongTrack, unknown>> | null | undefined;
      if (!t || !Number.isInteger(t.id)) return { track: null };
      const cover = cleanString(t.cover, 500);
      const link = cleanString(t.link, 500);
      return {
        track: {
          id: t.id as number,
          title: cleanString(t.title, 200),
          artist: cleanString(t.artist, 200),
          album: cleanString(t.album, 200),
          cover: /^https:\/\/[\w.-]*dzcdn\.net\//.test(cover) ? cover : "",
          link: /^https:\/\/www\.deezer\.com\//.test(link) ? link : "",
        },
      };
    },
    isEmpty: (b) => !b.track,
  },
  coupon: {
    create: () => ({ title: emptyTranslated(), note: emptyTranslated(), icon: "🎁", color: "red" }),
    translated: [
      { key: "title", required: true },
      { key: "note", required: false },
    ],
    clean: (b) => ({
      title: cleanTranslated(b.title, 120),
      note: cleanTranslated(b.note, 300),
      icon: cleanString(b.icon, 12).trim() || "🎁",
      color: COUPON_COLORS.find((c) => c === b.color) ?? "red",
    }),
    isEmpty: (b) => LANGS.every((l) => !b.title[l]?.trim()),
  },
};

export const BLOCK_TYPES = Object.keys(BLOCK_SCHEMAS) as BlockType[];

const MAX_BLOCKS = 12;

function isBlockType(type: unknown): type is BlockType {
  return typeof type === "string" && type in BLOCK_SCHEMAS;
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function newBlock<T extends BlockType>(type: T): BlockOf<T> {
  const schema = BLOCK_SCHEMAS[type] as BlockSchema<T>;
  return { id: randomId(), type, ...schema.create() } as BlockOf<T>;
}

/** Validates a whole day sent from the admin view. Unknown parts are dropped. */
export function cleanDay(raw: unknown, day: number): DayData {
  const input = (raw ?? {}) as { blocks?: unknown };
  const blocks = Array.isArray(input.blocks) ? (input.blocks as Raw[]) : [];
  const cleaned: Block[] = [];
  for (const b of blocks.slice(0, MAX_BLOCKS)) {
    if (!b || !isBlockType(b.type)) continue;
    const type = b.type;
    const schema = BLOCK_SCHEMAS[type] as BlockSchema<typeof type>;
    const id = typeof b.id === "string" && /^[\w-]{1,20}$/.test(b.id) ? b.id : randomId();
    cleaned.push({ id, type, ...schema.clean(b, day) } as Block);
  }
  return { blocks: cleaned };
}

function isBlockEmpty(block: Block): boolean {
  const schema = BLOCK_SCHEMAS[block.type] as BlockSchema<typeof block.type>;
  return schema.isEmpty(block as never);
}

/** Parts that actually have something in them (used for the gift popup). */
export function filledBlocks(dayData: DayData | undefined | null): Block[] {
  return (dayData?.blocks ?? []).filter((b) => isBlockType(b.type) && !isBlockEmpty(b));
}

/** Every photo and video file a day refers to. */
export function mediaPaths(dayData: DayData | undefined | null): string[] {
  return (dayData?.blocks ?? [])
    .filter((b): b is PhotoBlock | VideoBlock => (b.type === "photo" || b.type === "video") && Boolean(b.path))
    .map((b) => b.path);
}

// ---------- texts in three languages ----------

export interface TranslatedField {
  key: string;
  required: boolean;
  value: Translated;
}

/** The three-language texts of a block, with their current values. */
export function translatedFields(block: Block): TranslatedField[] {
  const schema = BLOCK_SCHEMAS[block.type] as BlockSchema<typeof block.type>;
  return schema.translated.map(({ key, required }) => ({
    key: key as string,
    required,
    value: (block as unknown as Record<string, Translated>)[key as string] ?? emptyTranslated(),
  }));
}

/** Returns the block with one of its three-language texts replaced. */
export function withTranslated<B extends Block>(block: B, key: string, value: Translated): B {
  return { ...block, [key]: value };
}

/** Languages that still have no text. */
export function missingLangs(value: Translated | undefined): Lang[] {
  return LANGS.filter((l) => !value?.[l]?.trim());
}

/**
 * What is wrong with a three-language text: "empty" when it's required but
 * not written at all, "partial" when some languages are missing.
 */
export function fieldProblem(value: Translated | undefined, required: boolean): "empty" | "partial" | null {
  const missing = missingLangs(value).length;
  if (missing === 0) return null;
  if (missing === LANGS.length) return required ? "empty" : null;
  return "partial";
}

/** True when every text of the day is complete and ready to save. */
export function dayIsComplete(dayData: DayData): boolean {
  return dayData.blocks.every((b) => translatedFields(b).every((f) => !fieldProblem(f.value, f.required)));
}
