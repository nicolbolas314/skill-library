import { useEffect, useState } from "react";
import { isSlug, slugify } from "@/lib/skills/parse";
import { useLibrary } from "@/lib/skills/store";
import { Button, Field, fieldClass, Overlay } from "./ui";

export function ComposeDialog({ onClose }: { onClose: () => void }) {
  const addSkills = useLibrary((state) => state.addSkills);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const suggested = slugify(title);
  const asciiSuggestion = suggested.startsWith("skill-") ? "" : suggested;
  const resolved = (slugTouched ? slug : slug || asciiSuggestion).trim();
  const ready = Boolean(title.trim() && description.trim() && body.trim() && isSlug(resolved));

  return (
    <Overlay title="手写一个技能" onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!ready) return;
          addSkills([
            {
              slug: resolved,
              title: title.trim(),
              description: description.trim(),
              body: body.trim(),
              tags: tags
                .split(/[,，]/)
                .map((tag) => tag.trim())
                .filter(Boolean),
              updatedAt: new Date().toISOString(),
              dirty: true,
              source: "written",
            },
          ]);
          onClose();
        }}
      >
        <Field label="名称">
          <input
            autoFocus
            value={title}
            onChange={(event) => {
              const next = event.target.value;
              setTitle(next);
              if (!slugTouched) {
                const guess = slugify(next);
                setSlug(guess.startsWith("skill-") ? "" : guess);
              }
            }}
            className={fieldClass}
            placeholder="例如：发布检查"
          />
        </Field>
        <Field
          label="调用名"
          hint={title.trim() && !asciiSuggestion && !slug ? "中文名称需要一个英文调用名" : "小写英文，给文件路径用"}
        >
          <input
            value={slugTouched ? slug : slug || asciiSuggestion}
            spellCheck={false}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.trim().toLowerCase());
            }}
            className={fieldClass}
            placeholder="release-check"
          />
        </Field>
        <Field label="何时使用" hint="AI 靠这句话决定要不要调用">
          <textarea
            value={description}
            rows={3}
            onChange={(event) => setDescription(event.target.value)}
            className={`${fieldClass} resize-y leading-relaxed`}
            placeholder="当用户要求在上线前检查清单、风险和回滚方案时使用。"
          />
        </Field>
        <Field label="标签" hint="可选，用逗号分开">
          <input value={tags} onChange={(event) => setTags(event.target.value)} className={fieldClass} />
        </Field>
        <Field label="指令">
          <textarea
            value={body}
            rows={7}
            onChange={(event) => setBody(event.target.value)}
            className={`${fieldClass} resize-y leading-relaxed`}
            placeholder="一步一步写清 AI 应该怎么做、不该做什么。"
          />
        </Field>
        <Button variant="primary" type="submit" disabled={!ready} className="mt-1">
          放进库里
        </Button>
      </form>
    </Overlay>
  );
}
