"use client";
/* eslint-disable @next/next/no-img-element -- admin previews also show local file previews, which next/image cannot optimize */

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  ImagePlus,
  LogOut,
  Package,
  Pencil,
  Sparkles,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import logoWhite from "@/assets/landing/whiff-logo-white.webp";
import type { ItemRow, PackRow, VibeRow } from "@/lib/bundle/collections";
import { AdminError, adminJson, uploadAdminImage } from "./adminApi";
import styles from "./admin.module.css";

export type BundleContent = { vibes: VibeRow[]; packs: PackRow[]; bestSellers: ItemRow[] };

type SectionId = "vibes" | "packs" | "best-sellers";
type Message = { tone: "ok" | "error"; text: string };

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

const SECTIONS: { id: SectionId; label: string; icon: LucideIcon; title: string; hint: string }[] =
  [
    {
      id: "vibes",
      label: "Vibes",
      icon: Sparkles,
      title: "Choose your vibe",
      hint: "Category tiles under the hero, each with a name and an icon, such as Cars, Anime or Pets.",
    },
    {
      id: "packs",
      label: "Packs",
      icon: Package,
      title: "Choose your pack",
      hint: 'Pack options such as "Buy 5", with the save percentage shown under each one.',
    },
    {
      id: "best-sellers",
      label: "Best sellers",
      icon: Star,
      title: "Our best sellers",
      hint: "Products shown under the packs, each with an image and a name.",
    },
  ];

export default function AdminConsole({ initial }: { initial: BundleContent }) {
  const router = useRouter();
  const [active, setActive] = useState<SectionId>("vibes");
  const vibes = useItems<ItemRow>("vibes", initial.vibes);
  const packs = useItems<PackRow>("packs", initial.packs);
  const bestSellers = useItems<ItemRow>("best-sellers", initial.bestSellers);
  const counts: Record<SectionId, number> = {
    vibes: vibes.items.length,
    packs: packs.items.length,
    "best-sellers": bestSellers.items.length,
  };
  const section = SECTIONS.find((item) => item.id === active) ?? SECTIONS[0];

  async function signOut() {
    await adminJson("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Image src={logoWhite} alt="Whiff" className={styles.brandLogo} sizes="96px" />
          <span className={styles.brandTag}>Admin</span>
        </div>

        <p className={styles.navHeading}>Bundle page</p>
        <nav className={styles.nav} aria-label="Admin sections">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`${styles.navItem} ${active === id ? styles.navItemActive : ""}`}
              aria-current={active === id ? "page" : undefined}
              onClick={() => setActive(id)}
            >
              <Icon aria-hidden="true" className={styles.navIcon} />
              <span className={styles.navLabel}>{label}</span>
              <span className={styles.navCount}>{counts[id]}</span>
            </button>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/bundle" target="_blank" rel="noreferrer" className={styles.navItem}>
            <ExternalLink aria-hidden="true" className={styles.navIcon} />
            <span className={styles.navLabel}>View bundle page</span>
          </Link>
          <button type="button" className={styles.navItem} onClick={signOut}>
            <LogOut aria-hidden="true" className={styles.navIcon} />
            <span className={styles.navLabel}>Sign out</span>
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.mainHeader}>
          <p className={styles.eyebrow}>Bundle page</p>
          <h1 className={styles.mainTitle}>{section.title}</h1>
          <p className={styles.mainHint}>{section.hint}</p>
        </header>

        {active === "vibes" ? (
          <ImageListSection key="vibes" collection="vibes" noun="vibe" store={vibes} />
        ) : null}
        {active === "packs" ? <PackSection store={packs} /> : null}
        {active === "best-sellers" ? (
          <ImageListSection
            key="best-sellers"
            collection="best-sellers"
            noun="best seller"
            store={bestSellers}
          />
        ) : null}
      </main>
    </div>
  );
}

/* ----- State helpers ----- */

type Store<T> = { items: T[]; reload: () => Promise<void> };

function useItems<T>(collection: SectionId, initial: T[]): Store<T> {
  const [items, setItems] = useState(initial);

  async function reload() {
    const data = await adminJson<{ items: T[] }>(`/api/admin/${collection}`);
    setItems(data.items);
  }

  return { items, reload };
}

/** Runs a save and reports the result. Returns false when it failed. */
function useAction(reload: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function run(action: () => Promise<void>, success?: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await reload();
      if (success) setMessage({ tone: "ok", text: success });
      return true;
    } catch (caught) {
      setMessage({
        tone: "error",
        text: caught instanceof AdminError ? caught.message : "Something went wrong. Try again.",
      });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, message, run };
}

/** Holds the chosen file and a preview URL, revoking the previous preview when replaced. */
function useImageFile() {
  const [file, setFileState] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function setFile(next: File | null) {
    setFileState(next);
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return next ? URL.createObjectURL(next) : null;
    });
  }

  return { file, previewUrl, setFile };
}

/* ----- Shared pieces ----- */

function StatusLine({ message }: { message: Message | null }) {
  if (!message) return <p className={styles.status} aria-live="polite" />;
  return (
    <p
      className={`${styles.status} ${message.tone === "error" ? styles.error : styles.ok}`}
      role={message.tone === "error" ? "alert" : "status"}
    >
      {message.text}
    </p>
  );
}

function ImageDrop({
  label,
  file,
  previewUrl,
  currentUrl,
  onChange,
  required,
  compact,
}: {
  label: string;
  file: File | null;
  previewUrl: string | null;
  currentUrl?: string;
  onChange: (file: File | null) => void;
  required?: boolean;
  compact?: boolean;
}) {
  const shown = previewUrl ?? currentUrl ?? null;
  return (
    <label className={`${styles.drop} ${compact ? styles.dropCompact : ""}`}>
      <span className={styles.dropPreview}>
        {shown ? (
          <img src={shown} alt="" />
        ) : (
          <ImagePlus aria-hidden="true" className={styles.dropIcon} />
        )}
      </span>
      <span className={styles.dropText}>
        <span className={styles.dropTitle}>{label}</span>
        <span className={styles.dropHint}>{file ? file.name : "JPG, PNG or WebP, up to 5 MB"}</span>
      </span>
      <input
        type="file"
        accept={IMAGE_ACCEPT}
        required={required}
        className={styles.fileInput}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </label>
  );
}

function OrderField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className={styles.fieldSmall}>
      <span className={styles.fieldLabel}>Order</span>
      <input
        type="number"
        min={0}
        max={9999}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/* ----- Vibes and best sellers: image + name + order ----- */

function ImageListSection({
  collection,
  noun,
  store,
}: {
  collection: "vibes" | "best-sellers";
  noun: string;
  store: Store<ItemRow>;
}) {
  const { items, reload } = store;
  const { busy, message, run } = useAction(reload);
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState(String(items.length + 1));
  const { file, previewUrl, setFile } = useImageFile();
  const [formKey, setFormKey] = useState(0);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    const saved = await run(async () => {
      const imageUrl = await uploadAdminImage(file);
      await adminJson(`/api/admin/${collection}`, {
        method: "POST",
        body: { name, imageUrl, sortOrder },
      });
    }, `Added "${name.trim()}".`);
    if (saved) {
      setName("");
      setSortOrder(String(items.length + 2));
      setFile(null);
      setFormKey((key) => key + 1);
    }
  }

  return (
    <>
      <section className={styles.panel} aria-labelledby={`${collection}-add`}>
        <h2 id={`${collection}-add`} className={styles.panelTitle}>
          Add a {noun}
        </h2>
        <form key={formKey} className={styles.addForm} onSubmit={add}>
          <ImageDrop
            label="Upload image"
            file={file}
            previewUrl={previewUrl}
            onChange={setFile}
            required
          />
          <div className={styles.addFields}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Name</span>
              <input
                value={name}
                maxLength={60}
                placeholder={collection === "vibes" ? "Cars" : "Mustang"}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            <OrderField value={sortOrder} onChange={setSortOrder} />
            <button
              className={styles.primary}
              type="submit"
              disabled={busy || !file || !name.trim()}
            >
              {busy ? "Saving..." : `Add ${noun}`}
            </button>
          </div>
        </form>
        <StatusLine message={message} />
      </section>

      <section className={styles.panel} aria-labelledby={`${collection}-list`}>
        <div className={styles.panelHead}>
          <h2 id={`${collection}-list`} className={styles.panelTitle}>
            On the page
          </h2>
          <span className={styles.panelMeta}>
            {items.length} {items.length === 1 ? noun : `${noun}s`} · lower order shows first
          </span>
        </div>
        {items.length === 0 ? (
          <p className={styles.empty}>Nothing here yet. Add your first {noun} above.</p>
        ) : (
          <ul className={styles.cardGrid}>
            {items.map((item) => (
              <ImageItemCard
                key={item.id}
                item={item}
                busy={busy}
                onSave={(values, newFile) =>
                  run(async () => {
                    const imageUrl = newFile ? await uploadAdminImage(newFile) : undefined;
                    await adminJson(`/api/admin/${collection}/${item.id}`, {
                      method: "PATCH",
                      body: { ...values, ...(imageUrl ? { imageUrl } : {}) },
                    });
                  }, `Saved "${values.name.trim()}".`)
                }
                onDelete={() =>
                  run(async () => {
                    await adminJson(`/api/admin/${collection}/${item.id}`, { method: "DELETE" });
                  }, `Deleted "${item.name}".`)
                }
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function ImageItemCard({
  item,
  busy,
  onSave,
  onDelete,
}: {
  item: ItemRow;
  busy: boolean;
  onSave: (values: { name: string; sortOrder: number }, file: File | null) => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [sortOrder, setSortOrder] = useState(String(item.sortOrder));
  const { file, previewUrl, setFile } = useImageFile();

  function cancel() {
    setName(item.name);
    setSortOrder(String(item.sortOrder));
    setFile(null);
    setEditing(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await onSave({ name, sortOrder: Number(sortOrder) }, file);
    if (saved) {
      setFile(null);
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <li className={`${styles.card} ${styles.cardEditing}`}>
        <form className={styles.cardForm} onSubmit={save}>
          <ImageDrop
            label="Replace image"
            file={file}
            previewUrl={previewUrl}
            currentUrl={item.imageUrl}
            onChange={setFile}
            compact
          />
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Name</span>
            <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required />
          </label>
          <OrderField value={sortOrder} onChange={setSortOrder} />
          <div className={styles.cardActions}>
            <button className={styles.primary} type="submit" disabled={busy || !name.trim()}>
              Save
            </button>
            <button type="button" className={styles.secondary} onClick={cancel}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={styles.card}>
      <div className={styles.cardImage}>
        <img src={item.imageUrl} alt="" />
        <span className={styles.orderChip}>#{item.sortOrder}</span>
      </div>
      <div className={styles.cardBody}>
        <span className={styles.cardName}>{item.name}</span>
        <div className={styles.iconActions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Edit ${item.name}`}
            title="Edit"
            onClick={() => setEditing(true)}
          >
            <Pencil aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconDanger}`}
            aria-label={`Delete ${item.name}`}
            title="Delete"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Delete "${item.name}"?`)) void onDelete();
            }}
          >
            <Trash2 aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}

/* ----- Packs: name + save percentage + order ----- */

function PackSection({ store }: { store: Store<PackRow> }) {
  const { items, reload } = store;
  const { busy, message, run } = useAction(reload);
  const [name, setName] = useState("");
  const [savePercent, setSavePercent] = useState("0");
  const [sortOrder, setSortOrder] = useState(String(items.length + 1));
  const [formKey, setFormKey] = useState(0);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await run(async () => {
      await adminJson("/api/admin/packs", {
        method: "POST",
        body: { name, savePercent: Number(savePercent), sortOrder: Number(sortOrder) },
      });
    }, `Added "${name.trim()}".`);
    if (saved) {
      setName("");
      setSavePercent("0");
      setSortOrder(String(items.length + 2));
      setFormKey((key) => key + 1);
    }
  }

  return (
    <>
      {items.length > 0 ? (
        <section className={styles.panel} aria-labelledby="packs-preview">
          <div className={styles.panelHead}>
            <h2 id="packs-preview" className={styles.panelTitle}>
              Preview
            </h2>
            <span className={styles.panelMeta}>How the selector looks on the bundle page</span>
          </div>
          <div className={styles.packPreview} aria-hidden="true">
            {items.map((pack, index) => (
              <span
                key={pack.id}
                className={`${styles.packPill} ${index === 0 ? styles.packPillActive : ""}`}
              >
                <strong>{pack.name}</strong>
                <span>Save {pack.savePercent}%</span>
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <section className={styles.panel} aria-labelledby="packs-add">
        <h2 id="packs-add" className={styles.panelTitle}>
          Add a pack
        </h2>
        <form key={formKey} className={styles.packForm} onSubmit={add}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Name</span>
            <input
              value={name}
              maxLength={40}
              placeholder="Buy 5"
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <label className={styles.fieldSmall}>
            <span className={styles.fieldLabel}>Save %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={savePercent}
              onChange={(event) => setSavePercent(event.target.value)}
              required
            />
          </label>
          <OrderField value={sortOrder} onChange={setSortOrder} />
          <button className={styles.primary} type="submit" disabled={busy || !name.trim()}>
            {busy ? "Saving..." : "Add pack"}
          </button>
        </form>
        <StatusLine message={message} />
      </section>

      <section className={styles.panel} aria-labelledby="packs-list">
        <div className={styles.panelHead}>
          <h2 id="packs-list" className={styles.panelTitle}>
            On the page
          </h2>
          <span className={styles.panelMeta}>
            {items.length} {items.length === 1 ? "pack" : "packs"} · the first one is selected by
            default
          </span>
        </div>
        {items.length === 0 ? (
          <p className={styles.empty}>No packs yet. Add your first pack above.</p>
        ) : (
          <ul className={styles.rows}>
            {items.map((pack) => (
              <PackRowItem
                key={pack.id}
                pack={pack}
                busy={busy}
                onSave={(values) =>
                  run(async () => {
                    await adminJson(`/api/admin/packs/${pack.id}`, {
                      method: "PATCH",
                      body: values,
                    });
                  }, `Saved "${values.name.trim()}".`)
                }
                onDelete={() =>
                  run(async () => {
                    await adminJson(`/api/admin/packs/${pack.id}`, { method: "DELETE" });
                  }, `Deleted "${pack.name}".`)
                }
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function PackRowItem({
  pack,
  busy,
  onSave,
  onDelete,
}: {
  pack: PackRow;
  busy: boolean;
  onSave: (values: { name: string; savePercent: number; sortOrder: number }) => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(pack.name);
  const [savePercent, setSavePercent] = useState(String(pack.savePercent));
  const [sortOrder, setSortOrder] = useState(String(pack.sortOrder));

  function cancel() {
    setName(pack.name);
    setSavePercent(String(pack.savePercent));
    setSortOrder(String(pack.sortOrder));
    setEditing(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await onSave({
      name,
      savePercent: Number(savePercent),
      sortOrder: Number(sortOrder),
    });
    if (saved) setEditing(false);
  }

  if (editing) {
    return (
      <li className={`${styles.row} ${styles.rowEditing}`}>
        <form className={styles.packForm} onSubmit={save}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Name</span>
            <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className={styles.fieldSmall}>
            <span className={styles.fieldLabel}>Save %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={savePercent}
              onChange={(e) => setSavePercent(e.target.value)}
              required
            />
          </label>
          <OrderField value={sortOrder} onChange={setSortOrder} />
          <div className={styles.cardActions}>
            <button className={styles.primary} type="submit" disabled={busy || !name.trim()}>
              Save
            </button>
            <button type="button" className={styles.secondary} onClick={cancel}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <span className={styles.orderBadge}>#{pack.sortOrder}</span>
      <span className={styles.rowName}>{pack.name}</span>
      <span className={styles.saveBadge}>Save {pack.savePercent}%</span>
      <div className={styles.iconActions}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={`Edit ${pack.name}`}
          title="Edit"
          onClick={() => setEditing(true)}
        >
          <Pencil aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.iconDanger}`}
          aria-label={`Delete ${pack.name}`}
          title="Delete"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Delete "${pack.name}"?`)) void onDelete();
          }}
        >
          <Trash2 aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
