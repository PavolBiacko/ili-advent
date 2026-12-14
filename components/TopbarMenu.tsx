"use client";
// The top bar's buttons. From tablet width down (under 768px) they fold
// into a burger menu; on wider screens they sit in a row as before.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageContext";

export default function TopbarMenu({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on a tap outside the menu or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={"topbar-menu" + (open ? " open" : "")} ref={ref}>
      <button
        type="button"
        className="burger"
        aria-label={t("calendar.menu")}
        aria-expanded={open}
        aria-controls="topbar-menu-items"
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>
      {/* Choosing an item also closes the menu. */}
      <div className="topbar-actions" id="topbar-menu-items" onClick={() => setOpen(false)}>
        {children}
      </div>
    </div>
  );
}
