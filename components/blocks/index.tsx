// Registry of gift parts: how each one looks in the gift popup (View)
// and in the admin view (Editor). See lib/blocks.ts for how to add one.
import type { ComponentType } from "react";
import type { Block, BlockOf, BlockType } from "@/lib/blocks";
import { CouponEditor, CouponView } from "./CouponBlock";
import { PhotoEditor, PhotoView } from "./PhotoBlock";
import { SongEditor, SongView } from "./SongBlock";
import { TextEditor, TextView } from "./TextBlock";
import { VideoEditor, VideoView } from "./VideoBlock";

export interface ViewProps<T extends BlockType> {
  block: BlockOf<T>;
}

export interface EditorProps<T extends BlockType> {
  block: BlockOf<T>;
  day: number;
  onChange: (block: BlockOf<T>) => void;
}

interface BlockComponents<T extends BlockType> {
  icon: string;
  View: ComponentType<ViewProps<T>>;
  Editor: ComponentType<EditorProps<T>>;
}

// TypeScript makes sure every block type has an entry here.
export const BLOCK_COMPONENTS: { [T in BlockType]: BlockComponents<T> } = {
  text: { icon: "💌", View: TextView, Editor: TextEditor },
  photo: { icon: "📷", View: PhotoView, Editor: PhotoEditor },
  video: { icon: "🎬", View: VideoView, Editor: VideoEditor },
  song: { icon: "🎵", View: SongView, Editor: SongEditor },
  coupon: { icon: "🎟️", View: CouponView, Editor: CouponEditor },
};

/** Shows any block in the gift popup. */
export function BlockView({ block }: { block: Block }) {
  const View = BLOCK_COMPONENTS[block.type].View as ComponentType<{ block: Block }>;
  return <View block={block} />;
}

/** Shows the admin editor for any block. */
export function BlockEditor(props: { block: Block; day: number; onChange: (block: Block) => void }) {
  const Editor = BLOCK_COMPONENTS[props.block.type].Editor as ComponentType<typeof props>;
  return <Editor {...props} />;
}
