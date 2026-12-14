"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BLOCK_TYPES, filledBlocks, newBlock, type Block, type BlockType, type DayData } from "@/lib/blocks";
import { DAY_COUNT } from "@/lib/config";
import { isUnlocked, unlockedCount, unlockTime } from "@/lib/time";
import { useLanguage } from "@/i18n/LanguageContext";
import { BLOCK_COMPONENTS, BlockEditor } from "./blocks";
import ConfirmDialog, { type ConfirmRequest } from "./ConfirmDialog";
import GiftDialog from "./GiftDialog";
import LanguageSwitcher from "./LanguageSwitcher";

const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);

type SaveState = "idle" | "saving" | "saved" | "error";

export default function AdminPanel({ serverNow }: { serverNow: number }) {
  const { t, formatDate } = useLanguage();
  const [saved, setSaved] = useState<Record<number, DayData> | null>(null); // as stored
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState(() => Math.min(DAY_COUNT, Math.max(1, unlockedCount(serverNow))));
  const [draft, setDraft] = useState<DayData | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [preview, setPreview] = useState(false);
  // Gifts Ili has already opened, and the one being closed right now.
  const [opened, setOpened] = useState<number[]>([]);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState(false);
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

  const save = async () => {
    setSaveState("saving");
    try {
      const res = await fetch("/api/admin/days/" + selected, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) throw new Error();
      const stored = (await res.json()) as DayData;
      setSaved((s) => ({ ...s, [selected]: stored }));
      setDraft(structuredClone(stored));
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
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
      <header className="topbar">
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
          return (
            <button
              key={day}
              type="button"
              className={
                "admin-day" +
                (day === selected ? " active" : "") +
                (count ? " filled" : "") +
                (open ? " is-open" : "") +
                (opened.includes(day) ? " opened" : "")
              }
              onClick={() => selectDay(day)}
              title={open ? t("admin.open") : t("admin.unlocksOn", { date: formatDate(unlockTime(day)) })}
            >
              <span className="admin-day-num">{day}</span>
              <span className="admin-day-meta">
                {open ? "🔓" : "🔒"} {count ? t("admin.filled", { n: count }) : t("admin.emptyDay")}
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
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setPreview(true)}>
              👁 {t("admin.preview")}
            </button>
          </div>

          {draft.blocks.length === 0 && <p className="hint admin-empty">{t("admin.noBlocks")}</p>}

          {draft.blocks.map((block, index) => {
            const { icon } = BLOCK_COMPONENTS[block.type];
            return (
              <article className="block-card" key={block.id}>
                <header className="block-card-head">
                  <span className="block-card-title">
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
              {saveState === "saving"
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
              disabled={saveState === "saving" || !dirty}
            >
              {t("admin.save")}
            </button>
          </div>
        </section>
      )}

      {preview && draft && (
        <GiftDialog day={selected} status="ready" data={draft} onClose={() => setPreview(false)} />
      )}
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

