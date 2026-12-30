import { Copy, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { inlineSkill } from "@/lib/skills/format";
import { isSlug } from "@/lib/skills/parse";
import { useLibrary } from "@/lib/skills/store";
import { Button, cx, fieldClass } from "./ui";

export function Inspector({ mobile = false }: { mobile?: boolean }) {
  const skills = useLibrary((state) => state.skills);
  const selectedSlug = useLibrary((state) => state.selectedSlug);
  const updateSkill = useLibrary((state) => state.updateSkill);
  const removeSkill = useLibrary((state) => state.removeSkill);
  const select = useLibrary((state) => state.select);
  const skill = skills.find((item) => item.slug === selectedSlug) ?? null;
  const [slugDraft, setSlugDraft] = useState("");
  const [tagsDraft, setTagsDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setSlugDraft(skill?.slug ?? "");
    setTagsDraft(skill?.tags.join("，") ?? "");
    setConfirming(false);
    setCopied(false);
  }, [skill?.slug]);

  if (!skill) {
    if (mobile) return null;
    return (
      <section className="rounded-card border border-line bg-surface px-4 py-5">
        <h2 className="font-serif text-lg text-ink">技能正文</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          选中一张卡片可以改触发条件和指令。AI 靠「何时使用」决定要不要调用它。
        </p>
      </section>
    );
  }

  const slugInvalid = slugDraft.trim() !== "" && slugDraft !== skill.slug && !isSlug(slugDraft);

  return (
    <section
      className={cx(
        "flex flex-col gap-3 rounded-card border border-line bg-surface p-4",
        mobile && "fixed inset-0 z-30 overflow-auto rounded-none border-0 bg-paper p-4",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-cinnabar">SKILL.md</p>
          <h2 className="font-serif text-xl text-ink">{skill.title}</h2>
        </div>
        {mobile ? (
          <button type="button" className="grid size-11 place-items-center text-ink" onClick={() => select(null)} aria-label="关闭">
            <X className="size-5" />
          </button>
        ) : null}
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">名称</span>
        <input
          value={skill.title}
          onChange={(event) => updateSkill(skill.slug, { title: event.target.value })}
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-baseline justify-between">
          <span className="font-medium">调用名</span>
          <span className="text-xs text-muted">skills/{slugDraft || skill.slug}/SKILL.md</span>
        </span>
        <input
          value={slugDraft}
          spellCheck={false}
          onChange={(event) => setSlugDraft(event.target.value.trim().toLowerCase())}
          onBlur={() => {
            if (isSlug(slugDraft) && slugDraft !== skill.slug) updateSkill(skill.slug, { slug: slugDraft });
            else setSlugDraft(skill.slug);
          }}
          className={cx(fieldClass, slugInvalid && "border-cinnabar")}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">何时使用</span>
        <textarea
          value={skill.description}
          rows={3}
          onChange={(event) => updateSkill(skill.slug, { description: event.target.value })}
          className={cx(fieldClass, "resize-y leading-relaxed")}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">标签</span>
        <input
          value={tagsDraft}
          onChange={(event) => {
            const next = event.target.value;
            setTagsDraft(next);
            updateSkill(skill.slug, {
              tags: next
                .split(/[,，]/)
                .map((tag) => tag.trim())
                .filter(Boolean),
            });
          }}
          placeholder="用逗号分开"
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">指令</span>
        <textarea
          value={skill.body}
          rows={10}
          onChange={(event) => updateSkill(skill.slug, { body: event.target.value })}
          className={cx(fieldClass, "min-h-52 resize-y leading-relaxed")}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            void navigator.clipboard.writeText(inlineSkill(skill)).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            });
          }}
        >
          <Copy className="size-4" aria-hidden />
          {copied ? "已复制" : "复制这个技能"}
        </Button>
        {confirming ? (
          <Button variant="danger" onClick={() => removeSkill(skill.slug)}>
            确认删除
          </Button>
        ) : (
          <Button variant="danger" onClick={() => setConfirming(true)}>
            <Trash2 className="size-4" aria-hidden />
            删除
          </Button>
        )}
      </div>
    </section>
  );
}
