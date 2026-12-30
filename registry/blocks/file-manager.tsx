"use client";

import {
  ChevronRightIcon,
  DownloadIcon,
  FileCodeIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderIcon,
  LayoutGridIcon,
  ListIcon,
  SearchIcon,
  Share2Icon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { type ComponentProps, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBytes } from "@/components/ui/file-upload";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ManagedFile = {
  id: string;
  name: string;
  size: number;
  file?: File;
  folder?: string;
  kind?: "folder" | "pdf" | "image" | "sheet" | "code" | "doc";
  modified?: string;
  owner?: string;
  version?: string;
  dimensions?: string;
};

export type FileManagerProps = Omit<
  ComponentProps<"section">,
  "heading" | "accept" | "onFiles" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  accept?: string;
  onFiles?: (files: File[]) => void;
  value?: ManagedFile[];
  defaultValue?: ManagedFile[];
  onValueChange?: (next: ManagedFile[]) => void;
};

const defaultFiles: ManagedFile[] = [
  { id: "dir-elev", name: "Elevations", size: 0, folder: "root", kind: "folder", modified: "Today, 09:40", owner: "Mina Sato" },
  { id: "dir-permits", name: "City permits", size: 0, folder: "root", kind: "folder", modified: "Yesterday", owner: "Callum Reid" },
  { id: "dir-photos", name: "Site photos", size: 0, folder: "root", kind: "folder", modified: "May 10", owner: "Nora Hayes" },
  { id: "f1", name: "Oakview-Library-Schematic-v4.pdf", size: 6840000, folder: "root", kind: "pdf", modified: "Today, 10:12", owner: "Mina Sato", version: "v4", dimensions: "38 pages" },
  { id: "f2", name: "North-Facade-Daylight-Study.png", size: 2420000, folder: "root", kind: "image", modified: "Today, 08:55", owner: "Ravi Patel", version: "v2", dimensions: "3840 × 2160" },
  { id: "f3", name: "Timber-Schedule-Q2.csv", size: 148000, folder: "root", kind: "sheet", modified: "Yesterday", owner: "Callum Reid", version: "v3", dimensions: "412 rows" },
  { id: "f4", name: "Acoustic-Baffle-Spec.md", size: 42000, folder: "root", kind: "doc", modified: "May 11", owner: "Nora Hayes", version: "v1", dimensions: "2,180 words" },
  { id: "f5", name: "BIM-Export-Config.json", size: 18400, folder: "root", kind: "code", modified: "May 9", owner: "Ravi Patel", version: "v2", dimensions: "UTF-8 JSON" },
  { id: "f6", name: "West-Elevation-Section-A.pdf", size: 4920000, folder: "Elevations", kind: "pdf", modified: "Today, 09:40", owner: "Mina Sato", version: "v3", dimensions: "14 pages" },
  { id: "f7", name: "Roof-Truss-Detail-04.png", size: 1890000, folder: "Elevations", kind: "image", modified: "Yesterday", owner: "Callum Reid", version: "v1", dimensions: "2400 × 1600" },
  { id: "f8", name: "Zoning-Variance-Filing.pdf", size: 1320000, folder: "City permits", kind: "pdf", modified: "Yesterday", owner: "Callum Reid", version: "v2", dimensions: "11 pages" },
  { id: "f9", name: "Lot-Survey-Corner-01.jpg", size: 3150000, folder: "Site photos", kind: "image", modified: "May 10", owner: "Nora Hayes", version: "v1", dimensions: "4032 × 3024" },
];

function inferKind(name: string): ManagedFile["kind"] {
  if (/\.pdf$/i.test(name)) return "pdf";
  if (/\.(png|jpe?g|webp|svg)$/i.test(name)) return "image";
  if (/\.(csv|xlsx?)$/i.test(name)) return "sheet";
  if (/\.(json|ts|tsx|js|yml)$/i.test(name)) return "code";
  return "doc";
}

function FileKindIcon({ kind }: { kind?: ManagedFile["kind"] }) {
  if (kind === "folder") return <FolderIcon className="size-4 text-brand" aria-hidden />;
  if (kind === "image") return <FileImageIcon className="size-4 text-success" aria-hidden />;
  if (kind === "sheet") return <FileSpreadsheetIcon className="size-4 text-warning" aria-hidden />;
  if (kind === "code") return <FileCodeIcon className="size-4 text-muted-foreground" aria-hidden />;
  return <FileTextIcon className="size-4 text-muted-foreground" aria-hidden />;
}

function FilePreviewArtwork({ file }: { file: ManagedFile }) {
  return (
    <svg viewBox="0 0 240 132" className="h-32 w-full rounded-xl border border-border bg-tray" aria-hidden>
      {file.kind === "image" ? (
        <>
          <rect x="18" y="16" width="204" height="100" rx="8" fill="var(--card)" stroke="var(--border)" />
          <path d="M26 98 L82 54 L126 84 L164 62 L214 98 Z" fill="var(--brand)" opacity="0.18" />
          <circle cx="176" cy="40" r="10" fill="var(--chart-3)" opacity="0.45" />
          <path d="M26 98 L82 54 L126 84 L164 62 L214 98" fill="none" stroke="var(--brand)" strokeWidth="2" />
        </>
      ) : file.kind === "sheet" ? (
        <>
          <rect x="18" y="16" width="204" height="100" rx="8" fill="var(--card)" stroke="var(--border)" />
          {[36, 56, 76, 96].map((y) => (
            <line key={y} x1="18" y1={y} x2="222" y2={y} stroke="var(--border)" />
          ))}
          {[86, 152].map((x) => (
            <line key={x} x1={x} y1="16" x2={x} y2="116" stroke="var(--border)" />
          ))}
          <rect x="24" y="22" width="54" height="8" rx="3" fill="var(--brand)" opacity="0.28" />
          <rect x="94" y="42" width="44" height="7" rx="3" fill="var(--muted-foreground)" opacity="0.3" />
          <rect x="160" y="62" width="48" height="7" rx="3" fill="var(--muted-foreground)" opacity="0.3" />
        </>
      ) : (
        <>
          <rect x="52" y="12" width="136" height="108" rx="8" fill="var(--card)" stroke="var(--border)" />
          <rect x="68" y="28" width="62" height="7" rx="3" fill="var(--foreground)" opacity="0.35" />
          <rect x="68" y="44" width="104" height="5" rx="2.5" fill="var(--muted-foreground)" opacity="0.28" />
          <rect x="68" y="56" width="92" height="5" rx="2.5" fill="var(--muted-foreground)" opacity="0.24" />
          <rect x="68" y="68" width="98" height="5" rx="2.5" fill="var(--muted-foreground)" opacity="0.24" />
          <rect x="68" y="84" width="76" height="20" rx="4" fill="var(--brand)" opacity="0.14" />
        </>
      )}
    </svg>
  );
}

export function FileManager({
  heading = "Fieldstone Drive",
  accept = ".pdf,image/*,.csv,.json,.md",
  onFiles,
  value,
  defaultValue = defaultFiles,
  onValueChange,
  className,
  ...rest
}: FileManagerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [folder, setFolder] = useState("root");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [selected, setSelected] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>(defaultValue.find((f) => f.kind !== "folder")?.id ?? defaultValue[0]?.id ?? "");
  const [notice, setNotice] = useState("");
  const uploadRef = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return current.filter((item) => {
      if (q) return item.name.toLowerCase().includes(q) || (item.owner ?? "").toLowerCase().includes(q);
      return (item.folder ?? "root") === folder;
    });
  }, [current, folder, query]);

  const activeFile = current.find((f) => f.id === activeId && f.kind !== "folder") ?? visible.find((f) => f.kind !== "folder") ?? null;

  function addUploaded(files: FileList | null) {
    if (!files || !files.length) return;
    const arr = Array.from(files);
    onFiles?.(arr);
    const added: ManagedFile[] = arr.map((f, i) => ({
      id: `up-${seq.current++}-${i}`,
      name: f.name,
      size: f.size,
      file: f,
      folder,
      kind: inferKind(f.name),
      modified: "Just now",
      owner: "You",
      version: "v1",
    }));
    change([...added, ...current]);
    setActiveId(added[0]!.id);
    setNotice(`Uploaded ${added.length} ${added.length === 1 ? "file" : "files"}.`);
  }

  function removeIds(ids: string[]) {
    change(current.filter((f) => !ids.includes(f.id)));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    setNotice(`Removed ${ids.length} ${ids.length === 1 ? "item" : "items"}.`);
  }

  return (
    <section
      data-slot="file-manager"
      className={cn("grid min-h-dvh w-full bg-background text-sm [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1fr)_19rem]", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      {/* Main file workspace */}
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
            <button
              type="button"
              onClick={() => setFolder("root")}
              className="font-medium text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {heading}
            </button>
            {folder !== "root" ? (
              <>
                <ChevronRightIcon className="size-3.5 text-muted-foreground rtl:-scale-x-100" aria-hidden />
                <span className="truncate font-medium text-muted-foreground">{folder}</span>
              </>
            ) : null}
          </div>

          <div className="ms-auto flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <InputGroup leading={<SearchIcon />} className="min-w-40 flex-1 sm:w-56">
              <Input type="search" aria-label="Search files" placeholder="Search files" value={query} onValueChange={setQuery} />
            </InputGroup>
            <SegmentedControl
              size="sm"
              aria-label="File layout"
              value={view}
              onValueChange={(next) => setView(next as "list" | "grid")}
              options={[
                { value: "list", label: <span className="inline-flex items-center gap-1"><ListIcon className="size-3.5" aria-hidden /> List</span> },
                { value: "grid", label: <span className="inline-flex items-center gap-1"><LayoutGridIcon className="size-3.5" aria-hidden /> Grid</span> },
              ]}
            />
            <input
              ref={uploadRef}
              type="file"
              multiple
              accept={accept}
              className="sr-only"
              aria-label="Upload files"
              onChange={(event) => {
                addUploaded(event.target.files);
                event.target.value = "";
              }}
            />
            <Button size="sm" onClick={() => uploadRef.current?.click()}>
              <UploadIcon /> Upload
            </Button>
          </div>
        </header>

        {/* Selection bar */}
        {selected.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-brand/6 px-4 py-2 sm:px-6">
            <span className="text-xs font-medium tabular-nums">{selected.length} selected</span>
            <Button variant="outline" size="xs" onClick={() => setNotice(`Downloaded ${selected.length} items.`)}>
              <DownloadIcon /> Download
            </Button>
            <Button variant="destructive-soft" size="xs" onClick={() => removeIds(selected)}>
              <Trash2Icon /> Delete
            </Button>
            <Button variant="ghost" size="xs" className="ms-auto" onClick={() => setSelected([])}>
              Clear
            </Button>
          </div>
        ) : null}

        {/* File listing */}
        <div className="flex-1 p-4 sm:p-6">
          {visible.length === 0 ? (
            <EmptyState
              className="py-16"
              icon={<FolderIcon />}
              title={query ? `No files match “${query}”` : "This folder is empty"}
              description={query ? "Try another filename or clear search." : "Upload documents, drawings or images to get started."}
            />
          ) : view === "list" ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-tray/60 px-3.5 py-2 text-xs font-medium text-muted-foreground sm:grid-cols-[2rem_minmax(0,1fr)_6.5rem_6rem]">
                <Checkbox
                  aria-label="Select all items"
                  checked={visible.length > 0 && visible.every((f) => selected.includes(f.id))}
                  indeterminate={visible.some((f) => selected.includes(f.id)) && !visible.every((f) => selected.includes(f.id))}
                  onCheckedChange={(on) => setSelected(on ? visible.map((f) => f.id) : [])}
                />
                <span>Name</span>
                <span className="hidden sm:inline">Modified</span>
                <span className="text-end">Size</span>
              </div>
              <ul className="divide-y divide-border">
                {visible.map((item) => {
                  const isFolder = item.kind === "folder";
                  const isSelected = selected.includes(item.id);
                  const isActive = activeFile?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-2.5 transition-colors sm:grid-cols-[2rem_minmax(0,1fr)_6.5rem_6rem]",
                        isActive ? "bg-brand/6" : "hover:bg-accent/50",
                      )}
                    >
                      <Checkbox
                        aria-label={`Select ${item.name}`}
                        checked={isSelected}
                        onCheckedChange={(on) =>
                          setSelected((prev) => (on ? [...prev, item.id] : prev.filter((id) => id !== item.id)))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => (isFolder ? setFolder(item.name) : setActiveId(item.id))}
                        className="flex min-w-0 items-center gap-2.5 text-start outline-none focus-visible:underline"
                      >
                        <FileKindIcon kind={item.kind} />
                        <span className="truncate font-medium">{item.name}</span>
                        {item.version ? <Badge size="sm" tone="outline" className="hidden sm:inline-flex">{item.version}</Badge> : null}
                      </button>
                      <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">{item.modified ?? "—"}</span>
                      <span className="text-end text-xs text-muted-foreground tabular-nums">
                        {isFolder
                          ? (() => {
                              const count = current.filter((f) => f.folder === item.name).length;
                              return `${count} ${count === 1 ? "item" : "items"}`;
                            })()
                          : formatBytes(item.size)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {visible.map((item) => {
                const isFolder = item.kind === "folder";
                const isActive = activeFile?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => (isFolder ? setFolder(item.name) : setActiveId(item.id))}
                    className={cn(
                      "flex flex-col gap-2.5 rounded-2xl border bg-card p-3.5 text-start shadow-xs transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      isActive ? "border-brand bg-brand/5" : "border-border hover:border-foreground/20",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-xl bg-tray">
                        <FileKindIcon kind={item.kind} />
                      </span>
                      {item.version ? <Badge size="sm" tone="outline">{item.version}</Badge> : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium">{item.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {isFolder ? `${current.filter((f) => f.folder === item.name).length} items` : formatBytes(item.size)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Details rail */}
      <aside aria-label="File details" className="border-t border-border bg-sidebar p-4 sm:p-5 lg:border-s lg:border-t-0">
        {activeFile ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-medium text-muted-foreground">Details</h2>
              {activeFile.version ? <Badge size="sm" tone="brand">{activeFile.version}</Badge> : null}
            </div>
            <FilePreviewArtwork file={activeFile} />
            <div>
              <p className="font-medium break-words">{activeFile.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatBytes(activeFile.size)} {activeFile.dimensions ? `· ${activeFile.dimensions}` : ""}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" onClick={() => setNotice(`Downloaded ${activeFile.name}.`)}>
                <DownloadIcon /> Download
              </Button>
              <Button variant="outline" size="sm" onClick={() => setNotice(`Copied share link for ${activeFile.name}.`)}>
                <Share2Icon /> Share
              </Button>
            </div>
            <dl className="grid grid-cols-[5.5rem_1fr] gap-y-2.5 border-t border-border pt-3.5 text-xs">
              <dt className="text-muted-foreground">Location</dt>
              <dd className="text-end font-medium">{activeFile.folder === "root" ? heading : activeFile.folder}</dd>
              <dt className="text-muted-foreground">Modified</dt>
              <dd className="text-end font-medium tabular-nums">{activeFile.modified ?? "Today"}</dd>
              <dt className="text-muted-foreground">Owner</dt>
              <dd className="flex items-center justify-end gap-1.5 font-medium">
                <Avatar name={activeFile.owner ?? "Team"} size="xs" />
                {activeFile.owner ?? "Team"}
              </dd>
            </dl>
            <div className="border-t border-border pt-3.5">
              <Button variant="destructive-soft" size="sm" className="w-full" onClick={() => removeIds([activeFile.id])}>
                <Trash2Icon /> Delete file
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState className="py-12" icon={<FileTextIcon />} title="No file selected" description="Choose a file to inspect metadata and versions." />
        )}
      </aside>
    </section>
  );
}
