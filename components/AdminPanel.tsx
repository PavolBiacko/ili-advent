"use client";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import {
  BLOCK_TYPES,
  dayIsComplete,
  filledBlocks,
  newBlock,
  type Block,
  type BlockType,
  type DayData,
} from "@/lib/blocks";
import { DAY_COUNT } from "@/lib/config";
import { isUnlocked, unlockedCount, unlockTime } from "@/lib/time";
import { useLanguage } from "@/i18n/LanguageContext";
import { BLOCK_COMPONENTS, BlockEditor } from "./blocks";
import { ShowProblemsContext } from "./blocks/problems";
import { fillMissingTranslations } from "./blocks/translate";
import ConfirmDialog, { type ConfirmRequest } from "./ConfirmDialog";
import GiftDialog from "./GiftDialog";
import LanguageSwitcher from "./LanguageSwitcher";

const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);

type SaveState = "idle" | "translating" | "saving" | "saved" | "error" | "translateError" | "incomplete";

export default function AdminPanel({ serverNow }: { serverNow: number }) {
  const { lang, t, formatDate } = useLanguage();
  const [saved, setSaved] = useState<Record<number, DayData> | null>(null); // as stored
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState(() => Math.min(DAY_COUNT, Math.max(1, unlockedCount(serverNow))));
  const [draft, setDraft] = useState<DayData | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  // After a save attempt, missing texts and translations get highlighted.
  const [showProblems, setShowProblems] = useState(false);
  const [preview, setPreview] = useState(false);
  // Gifts Ili has already opened, and the one being closed right now.
  const [opened, setOpened] = useState<number[]>([]);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState(false);
  // Gifts locked by hand, and whether a lock change is on its way.
  const [locked, setLocked] = useState<number[]>([]);
  const [locking, setLocking] = useState(false);
  // The "are you sure?" popup, when one is showing.
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  useEffect(() => {
    fetch("/api/admin/days", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((days: Record<number, DayData>) => {
        setSaved(days);
        setDraft(structuredClone(days[selected] || { blocks: [] }));
      })
      .catch(() => setLoadError(true));
    fetch("/api/admin/opened", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((days: number[]) => setOpened(days))
      .catch(() => setLoadError(true));
    fetch("/api/admin/locked", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((days: number[]) => setLocked(days))
      .catch(() => setLoadError(true));
    // Load once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = saved && draft && JSON.stringify(saved[selected]) !== JSON.stringify(draft);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const selectDay = (day: number) => {
    if (day === selected || !saved) return;
    if (dirty) {
      setConfirm({
        title: t("admin.leaveTitle"),
        message: t("admin.leaveConfirm"),
        confirmLabel: t("admin.leave"),
        danger: true,
        onConfirm: () => goToDay(day),
      });
      return;
    }
    goToDay(day);
  };

  const goToDay = (day: number) => {
    if (!saved) return;
    setSelected(day);
    setCloseError(false);
    setDraft(structuredClone(saved[day] || { blocks: [] }));
    setSaveState("idle");
    setShowProblems(false);
  };

  // Every edit of the open day goes through here.
  const editDraft = (fn: (d: DayData) => DayData) => {
    setDraft((d) => (d ? fn(d) : d));
    setSaveState("idle");
  };

  const updateBlock = (index: number, block: Block) => {
    editDraft((d) => ({ ...d, blocks: d.blocks.map((b, i) => (i === index ? block : b)) }));
  };

  const addBlock = (type: BlockType) => {
    editDraft((d) => ({ ...d, blocks: [...d.blocks, newBlock(type)] }));
  };

  const removeBlock = (index: number) => {
    editDraft((d) => ({ ...d, blocks: d.blocks.filter((_, i) => i !== index) }));
  };

  const askRemoveBlock = (index: number, type: BlockType) => {
    setConfirm({
      title: t("admin.removeTitle"),
      message: t("admin.removeConfirm", { part: t("blocks." + type) }),
      confirmLabel: t("admin.remove"),
      danger: true,
      onConfirm: () => removeBlock(index),
    });
  };

  const moveBlock = (index: number, dir: number) => {
    editDraft((d) => {
      const blocks = [...d.blocks];
      const target = index + dir;
      if (target < 0 || target >= blocks.length) return d;
      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
      return { ...d, blocks };
    });
  };

  // Drag a part by its title bar to move it. The order changes live while
  // dragging: the part goes where the pointer is among the other parts.
  // Pointer events, so it works with a mouse and with a finger. The move/up
  // listeners sit on the window: React moves the card in the page while
  // reordering, which would make the card itself lose the pointer.
  const listRef = useRef<HTMLDivElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const startDrag = (e: PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDragId(id);
  };

  const onDragMove = useEffectEvent((clientY: number) => {
    if (!dragId || !listRef.current) return;
    // Where the pointer is among the other parts, as they are on screen.
    let to = 0;
    for (const card of listRef.current.querySelectorAll<HTMLElement>(":scope > .block-card")) {
      if (card.dataset.id === dragId) continue;
      const r = card.getBoundingClientRect();
      if (clientY > r.top + r.height / 2) to++;
    }
    editDraft((d) => {
      const from = d.blocks.findIndex((b) => b.id === dragId);
      if (from === -1 || from === to) return d;
      const blocks = [...d.blocks];
      const [moved] = blocks.splice(from, 1);
      blocks.splice(to, 0, moved);
      return { ...d, blocks };
    });
    // Scroll the page when dragging near the top or bottom edge.
    const edge = 90;
    if (clientY < edge) window.scrollBy(0, -14);
    else if (clientY > window.innerHeight - edge) window.scrollBy(0, 14);
  });

  useEffect(() => {
    if (!dragId) return;
    const move = (e: globalThis.PointerEvent) => onDragMove(e.clientY);
    const end = () => setDragId(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [dragId]);

  // Makes a gift look unopened again on Ili's calendar.
  const closeForIli = async () => {
    setClosing(true);
    setCloseError(false);
    try {
      const res = await fetch("/api/admin/opened?day=" + selected, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setOpened((await res.json()) as number[]);
    } catch {
      setCloseError(true);
    } finally {
      setClosing(false);
    }
  };

  // Translates whatever was left in only one language, checks that every
  // text is complete, and only then saves.
  const save = async () => {
    if (!draft) return;
    setSaveState("translating");
    let ready: DayData;
    try {
      ready = await fillMissingTranslations(draft, lang);
    } catch {
      setSaveState("translateError");
      return;
    }
    setDraft(ready);
    if (!dayIsComplete(ready)) {
      setShowProblems(true);
      setSaveState("incomplete");
      return;
    }
    setSaveState("saving");
    try {
      const res = await fetch("/api/admin/days/" + selected, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ready),
      });
      if (!res.ok) throw new Error();
      const stored = (await res.json()) as DayData;
      setSaved((s) => ({ ...s, [selected]: stored }));
      setDraft(structuredClone(stored));
      setSaveState("saved");
      setShowProblems(false);
    } catch {
      setSaveState("error");
    }
  };

  // Locks or unlocks a gift by hand, whatever its date says.
  const toggleLock = async (day: number, lock: boolean) => {
    setLocking(true);
    setCloseError(false);
    try {
      const res = await fetch("/api/admin/locked?day=" + day, { method: lock ? "PUT" : "DELETE" });
      if (!res.ok) throw new Error();
      setLocked((await res.json()) as number[]);
    } catch {
      setCloseError(true);
    } finally {
      setLocking(false);
    }
  };

  const askToggleLock = () => {
    const lock = !locked.includes(selected);
    const day = selected;
    setConfirm({
      title: t(lock ? "admin.lockTitle" : "admin.unlockTitle"),
      message: t(lock ? "admin.lockConfirm" : "admin.unlockConfirm", { n: day }),
      confirmLabel: t(lock ? "admin.lockGift" : "admin.unlockGift"),
      danger: lock,
      onConfirm: () => toggleLock(day, lock),
    });
  };

  const askSave = () => {
    setConfirm({
      title: t("admin.saveTitle"),
      message: isUnlocked(selected, serverNow)
        ? t("admin.saveConfirmOpen", { n: selected })
        : t("admin.saveConfirm", { n: selected }),
      confirmLabel: t("admin.save"),
      onConfirm: save,
    });
  };

  return (
    <main className="admin-page">
      {/* Stays at the top while scrolling, like the save bar at the bottom. */}
      <header className="topbar topbar-floating">
        <LanguageSwitcher />
        <div className="topbar-actions">
          <Link className="btn btn-small btn-ghost" href="/">
            ← {t("admin.backToCalendar")}
          </Link>
        </div>
      </header>

      <h1 className="script-title page-title">{t("admin.title")}</h1>
      <p className="admin-sub">{t("admin.subtitle")}</p>

      {loadError && <p className="form-error">{t("admin.loadError")}</p>}

      <nav className="admin-days" aria-label="Days">
        {DAYS.map((day) => {
          const count = saved ? filledBlocks(saved[day]).length : 0;
          const open = isUnlocked(day, serverNow);
          const byHand = locked.includes(day);
          const today = day === unlockedCount(serverNow);
          return (
            <button
              key={day}
              type="button"
              className={
                "admin-day" +
                (day === selected ? " active" : "") +
                (count ? " filled" : "") +
                (open ? " is-open" : "") +
                (opened.includes(day) ? " opened" : "") +
                (byHand ? " locked-by-hand" : "") +
                (today ? " today" : "")
              }
              onClick={() => selectDay(day)}
              title={
                byHand
                  ? t("admin.lockedByAdmin")
                  : open
                    ? t("admin.open")
                    : t("admin.unlocksOn", { date: formatDate(unlockTime(day)) })
              }
            >
              <span className="admin-day-num">{day}</span>
              <span className="admin-day-meta">
                {byHand ? "⛔" : open ? "🔓" : "🔒"} {count ? t("admin.filled", { n: count }) : t("admin.emptyDay")}
              </span>
              {opened.includes(day) && (
                <span className="admin-day-opened" title={t("admin.openedByIli")}>
                  ❤
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {draft && (
        <section className="admin-editor">
          <div className="admin-editor-head">
            <div>
              <h2>{t("admin.dayLabel", { n: selected })}</h2>
              <p className="hint">
                {isUnlocked(selected, serverNow)
                  ? "🔓 " + t("admin.open")
                  : "🔒 " + t("admin.unlocksOn", { date: formatDate(unlockTime(selected)) })}
              </p>
              {locked.includes(selected) && <p className="hint locked-hint">⛔ {t("admin.lockedByAdminHint")}</p>}
              {opened.includes(selected) && (
                <p className="opened-row">
                  <span>❤ {t("admin.openedByIli")}</span>
                  <button type="button" className="btn btn-small btn-ghost" onClick={closeForIli} disabled={closing}>
                    {closing ? t("admin.closing") : "🎁 " + t("admin.closeForIli")}
                  </button>
                </p>
              )}
              {closeError && <p className="form-error">{t("admin.saveError")}</p>}
            </div>
            <div className="admin-editor-tools">
              <button type="button" className="btn btn-small btn-ghost" onClick={askToggleLock} disabled={locking}>
                {locked.includes(selected) ? "🔓 " + t("admin.unlockGift") : "🔒 " + t("admin.lockGift")}
              </button>
              <button type="button" className="btn btn-small btn-ghost" onClick={() => setPreview(true)}>
                👁 {t("admin.preview")}
              </button>
            </div>
          </div>

          {draft.blocks.length === 0 && <p className="hint admin-empty">{t("admin.noBlocks")}</p>}

          <ShowProblemsContext value={showProblems}>
            <div className={"block-list" + (dragId ? " is-dragging" : "")} ref={listRef}>
              {draft.blocks.map((block, index) => {
                const { icon } = BLOCK_COMPONENTS[block.type];
                return (
                  <article
                    className={"block-card" + (dragId === block.id ? " dragging" : "")}
                    key={block.id}
                    data-id={block.id}
                  >
                    <header className="block-card-head">
                      <span
                        className="block-card-title drag-handle"
                        title={t("admin.dragToMove")}
                        onPointerDown={(e) => startDrag(e, block.id)}
                      >
                        <span className="drag-grip" aria-hidden="true">
                          ⠿
                        </span>
                        {icon} {t("blocks." + block.type)}
                      </span>
                      <span className="block-card-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          aria-label={t("admin.moveUp")}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === draft.blocks.length - 1}
                          aria-label={t("admin.moveDown")}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() => askRemoveBlock(index, block.type)}
                          aria-label={t("admin.remove")}
                        >
                          🗑
                        </button>
                      </span>
                    </header>
                    <BlockEditor block={block} day={selected} onChange={(b) => updateBlock(index, b)} />
                  </article>
                );
              })}
            </div>
          </ShowProblemsContext>

          <div className="add-row">
            <span className="add-label">{t("admin.add")}:</span>
            {BLOCK_TYPES.map((type) => (
              <button key={type} type="button" className="btn btn-small" onClick={() => addBlock(type)}>
                {BLOCK_COMPONENTS[type].icon} {t("blocks." + type)}
              </button>
            ))}
          </div>

          <div className="save-bar">
            <span className={"save-status save-" + saveState}>
              {saveState === "translating"
                ? t("admin.translating")
                : saveState === "translateError"
                  ? t("admin.translateError")
                  : saveState === "incomplete"
                    ? t("admin.incomplete")
                    : saveState === "saving"
                      ? t("admin.saving")
                      : saveState === "saved"
                        ? t("admin.saved")
                        : saveState === "error"
                          ? t("admin.saveError")
                          : dirty
                            ? t("admin.unsaved")
                            : ""}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={askSave}
              disabled={saveState === "saving" || saveState === "translating" || !dirty}
            >
              {t("admin.save")}
            </button>
          </div>
        </section>
      )}

      {preview && draft && <GiftDialog day={selected} status="ready" data={draft} onClose={() => setPreview(false)} />}
      {confirm && (
        <ConfirmDialog
          {...confirm}
          onConfirm={() => {
            setConfirm(null);
            confirm.onConfirm();
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </main>
  );
}
