import { FolderOpen, PenLine, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isSkillFile, parseImport, readDroppedFiles } from "@/lib/skills/parse";
import { useLibrary } from "@/lib/skills/store";
import { Button, cx } from "./ui";

export function DropWell({ onCompose }: { onCompose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hot, setHot] = useState(false);
  const [note, setNote] = useState("");
  const [noteTone, setNoteTone] = useState<"ok" | "error">("ok");
  const addSkills = useLibrary((state) => state.addSkills);
  const ingestRef = useRef<(files: File[]) => Promise<void>>(async () => {});

  async function ingest(fileList: File[]) {
    const accepted = fileList.filter(isSkillFile);
    if (accepted.length === 0) {
      setNoteTone("error");
      setNote("只认识 Markdown、文本和 JSON。");
      return;
    }
    const skills = [];
    const skipped: string[] = [];
    for (const file of accepted) {
      const text = await file.text();
      try {
        const parsed = parseImport(file.webkitRelativePath || file.name, text);
        if (parsed.length === 0) skipped.push(file.name);
        skills.push(...parsed);
      } catch (error) {
        skipped.push(error instanceof Error ? error.message : file.name);
      }
    }
    if (skills.length === 0) {
      setNoteTone("error");
      setNote(skipped[0] ?? "没有读出技能。");
      return;
    }
    addSkills(skills);
    const extra = skipped.length ? `，${skipped.length} 个没读出来` : "";
    setNoteTone("ok");
    setNote(`已放入 ${skills.length} 个技能${extra}。点「同步」写到 GitHub。`);
  }

  ingestRef.current = ingest;

  useEffect(() => {
    let timer = 0;
    const over = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      setHot(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHot(false), 180);
    };
    const drop = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      setHot(false);
      void readDroppedFiles(event.dataTransfer).then((files) => ingestRef.current(files));
    };
    const paste = (event: ClipboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
      }
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (!text.trim()) return;
      event.preventDefault();
      void ingestRef.current([new File([text], "pasted.md", { type: "text/markdown" })]);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section
      className={cx(
        "rounded-card border border-dashed bg-surface px-4 py-4 transition",
        hot ? "border-cinnabar bg-cinnabar/5" : "border-line",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper text-cinnabar">
          <Upload className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="font-serif text-lg leading-tight text-ink">把技能拖到这里</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            拖到页面任何地方都可以。支持 SKILL.md、Markdown、JSON 和技能文件夹，也可以直接粘贴正文。
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => inputRef.current?.click()}>
          <FolderOpen className="size-4" aria-hidden />
          选择文件
        </Button>
        <Button onClick={onCompose}>
          <PenLine className="size-4" aria-hidden />
          手写一个
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept=".md,.markdown,.txt,.json,text/markdown,text/plain,application/json"
        multiple
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          void ingest(files);
        }}
      />
      {note ? (
        <p className={cx("mt-3 text-sm", noteTone === "ok" ? "text-pine" : "text-cinnabar")}>{note}</p>
      ) : null}
    </section>
  );
}
