import type { Skill, SkillSource } from "./types";

export function slugify(input: string): string {
  const ascii = input
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (ascii.length >= 2) return ascii.slice(0, 48);
  let hash = 2166136261;
  for (const ch of input.trim() || "skill") {
    hash ^= ch.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return `skill-${(hash >>> 0).toString(36)}`;
}

export function uniqueSlug(existing: Iterable<string>, base: string): string {
  const taken = new Set(existing);
  const root = slugify(base);
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export function isSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 48;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed
      .slice(1, -1)
      .replace(/\\n/g, " ")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }
  return trimmed;
}

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const text = raw.replace(/^\uFEFF/, "");
  if (!text.startsWith("---")) return { data: {}, body: text.trim() };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { data: {}, body: text.trim() };
  const yaml = text.slice(3, end).trim();
  const body = text.slice(end + 4).replace(/^\r?\n/, "");
  const data: Record<string, string | string[]> = {};
  for (const line of yaml.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    const value = match[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((item) => unquote(item))
        .filter(Boolean);
    } else if (value) {
      data[key] = unquote(value);
    }
  }
  return { data, body: body.trim() };
}

function asString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.join(", ");
  return value ?? "";
}

function asTags(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.map((tag) => tag.trim()).filter(Boolean);
  if (!value) return [];
  return value
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function splitTitle(markdown: string, fallback: string): { title: string; body: string } {
  const lines = markdown.replace(/^\n+/, "").split(/\r?\n/);
  const match = lines[0]?.match(/^#\s+(.+?)\s*$/);
  if (!match) return { title: fallback, body: markdown.trim() };
  let index = 1;
  while (lines[index] === "") index += 1;
  return { title: match[1].trim(), body: lines.slice(index).join("\n").trim() };
}

function hintFromPath(path: string): string {
  const parts = path.split(/[/\\]/).filter(Boolean);
  const file = parts.at(-1) ?? "skill.md";
  if (/^skill\.md$/i.test(file) && parts.length >= 2) return parts.at(-2) ?? file;
  return file.replace(/\.(md|markdown|txt|json)$/i, "");
}

function makeSkill(
  fields: {
    slugHint: string;
    title?: string;
    description?: string;
    body?: string;
    tags?: string[];
  },
  source: SkillSource,
): Skill {
  const title = (fields.title || fields.slugHint || "未命名技能").trim();
  const slugSource = isSlug(fields.slugHint) ? fields.slugHint : title;
  const description = (fields.description || fields.body || "尚未写明何时使用。")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 800);
  return {
    slug: slugify(slugSource),
    title,
    description,
    body: (fields.body || "").trim(),
    tags: fields.tags ?? [],
    updatedAt: new Date().toISOString(),
    dirty: true,
    source,
  };
}

function skillFromMarkdown(path: string, text: string, source: SkillSource): Skill {
  const { data, body } = parseFrontmatter(text);
  const hint = asString(data.name) || hintFromPath(path);
  const titled = splitTitle(body, hint);
  const title = titled.title || hint;
  return makeSkill(
    {
      slugHint: isSlug(hint) ? hint : slugify(title),
      title,
      description: asString(data.description),
      body: titled.body,
      tags: asTags(data.tags),
    },
    source,
  );
}

function skillFromRecord(
  record: Record<string, unknown>,
  source: SkillSource,
  fallbackHint: string,
): Skill | null {
  const title = stringField(record, ["title", "名称"]) || stringField(record, ["name"]);
  const slugHint =
    stringField(record, ["slug", "id"]) || stringField(record, ["name"]) || fallbackHint;
  const description = stringField(record, ["description", "when", "何时使用"]);
  const body = stringField(record, ["body", "instructions", "content", "prompt", "指令"]);
  if (!title && !body && !description) return null;
  const tagsValue = record.tags ?? record.标签;
  const tags = Array.isArray(tagsValue)
    ? tagsValue.map((tag) => String(tag).trim()).filter(Boolean)
    : asTags(typeof tagsValue === "string" ? tagsValue : undefined);
  return makeSkill(
    {
      slugHint,
      title: title || undefined,
      description: description || undefined,
      body: body || undefined,
      tags,
    },
    source,
  );
}

function stringField(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

export function parseImport(filename: string, text: string, source: SkillSource = "drop"): Skill[] {
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed) return [];
  if (filename.toLowerCase().endsWith(".json") || trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const records = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object" && Array.isArray((parsed as { skills?: unknown }).skills)
          ? (parsed as { skills: unknown[] }).skills
          : [parsed];
      return records.flatMap((item, index) => {
        if (!item || typeof item !== "object") return [];
        const skill = skillFromRecord(item as Record<string, unknown>, source, `${hintFromPath(filename)}-${index + 1}`);
        return skill ? [skill] : [];
      });
    } catch {
      if (filename.toLowerCase().endsWith(".json")) {
        throw new Error(`${filename} 不是有效的 JSON`);
      }
    }
  }
  return [skillFromMarkdown(filename, trimmed, source)];
}

export async function readDroppedFiles(dataTransfer: DataTransfer): Promise<File[]> {
  const items = [...dataTransfer.items];
  const entries = items
    .filter((item) => item.kind === "file")
    .map((item) => item.webkitGetAsEntry?.() ?? null)
    .filter((entry): entry is FileSystemEntry => Boolean(entry));
  if (entries.length === 0) return [...dataTransfer.files];
  const files: File[] = [];
  await Promise.all(entries.map((entry) => collectEntry(entry, files)));
  return files.length > 0 ? files : [...dataTransfer.files];
}

function collectEntry(entry: FileSystemEntry, files: File[]): Promise<void> {
  if (entry.isFile) {
    return new Promise((resolve) => {
      (entry as FileSystemFileEntry).file((file) => {
        files.push(file);
        resolve();
      }, () => resolve());
    });
  }
  if (!entry.isDirectory) return Promise.resolve();
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  return new Promise((resolve) => {
    const nested: FileSystemEntry[] = [];
    const readBatch = () => {
      reader.readEntries((batch) => {
        if (batch.length === 0) {
          void Promise.all(nested.map((child) => collectEntry(child, files))).then(() => resolve());
          return;
        }
        nested.push(...batch);
        readBatch();
      }, () => resolve());
    };
    readBatch();
  });
}

export function isSkillFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".md") ||
    name.endsWith(".markdown") ||
    name.endsWith(".txt") ||
    name.endsWith(".json")
  );
}
