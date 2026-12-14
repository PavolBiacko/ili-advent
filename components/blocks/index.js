// Registry of gift parts: how each one looks in the gift popup (View)
// and in the admin view (Editor). See lib/blocks.js for how to add one.
import { PhotoEditor, PhotoView } from "./PhotoBlock.jsx";
import { SongEditor, SongView } from "./SongBlock.jsx";
import { TextEditor, TextView } from "./TextBlock.jsx";

export const BLOCK_COMPONENTS = {
  text: { icon: "💌", View: TextView, Editor: TextEditor },
  photo: { icon: "📷", View: PhotoView, Editor: PhotoEditor },
  song: { icon: "🎵", View: SongView, Editor: SongEditor },
};
