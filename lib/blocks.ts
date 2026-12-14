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
export type SongBlock = { id: string; type: "song"; track: SongTrack | null };

export type Block = TextBlock | PhotoBlock | SongBlock;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;
/** A block's own data, without id and type. */
type BlockData<T extends BlockType> = Omit<BlockOf<T>, "id" | "type">;

export interface DayData {
  blocks: Block[];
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

// Photos live under photos/<day>/... so the server can tell which day a
// photo belongs to and refuse it while that day is still locked.
export function isPhotoPathForDay(path: unknown, day: number): path is string {
  return typeof path === "string" && new RegExp("^photos/" + day + "/[\\w.-]+$").test(path);
}

// Incoming data is untrusted, so `clean` takes a loose record.
type Raw = Record<string, unknown>;

interface BlockSchema<T extends BlockType> {
  create: () => BlockData<T>;
  clean: (raw: Raw, day: number) => BlockData<T>;
  isEmpty: (block: BlockOf<T>) => boolean;
}

export const BLOCK_SCHEMAS: { [T in BlockType]: BlockSchema<T> } = {
  text: {
    create: () => ({ text: emptyTranslated() }),
    clean: (b) => ({ text: cleanTranslated(b.text) }),
    isEmpty: (b) => LANGS.every((l) => !b.text[l]?.trim()),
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

/** Every photo path a day refers to. */
export function photoPaths(dayData: DayData | undefined | null): string[] {
  return (dayData?.blocks ?? [])
    .filter((b): b is PhotoBlock => b.type === "photo" && Boolean(b.path))
    .map((b) => b.path);
}
